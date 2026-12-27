import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import type { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { UsersService } from '../users/users.service.js';
import { EntityManager, In, type Repository } from 'typeorm';
import { WorkspaceEntity, type WorkspaceEntity as WorkspaceEntityType } from './entities/workspace.entity.js';
import { WorkspaceMemberEntity, type WorkspaceMemberEntity as WorkspaceMemberEntityType } from './entities/workspace-member.entity.js';
import { WorkspaceRole } from './enums/workspace-role.enum.js';
import type { CreateWorkspaceResponse } from './interfaces/create-workspace-response.interface.js';
import type { AddMemberDto } from './dto/add-member.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import type { AddMemberResponse } from './interfaces/add-member-response.interface.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(WorkspaceEntity)
    private readonly workspaceRepository: Repository<WorkspaceEntityType>,

    @InjectRepository(WorkspaceMemberEntity)
    private readonly workspaceMemberRepository: Repository<WorkspaceMemberEntityType>,

    private readonly usersService: UsersService,
    private readonly entityManager: EntityManager
  ) { };

  async createWorkspace(
    userPayload: JwtPayload,
    createWorkspaceDto: CreateWorkspaceDto
  ): Promise<CreateWorkspaceResponse> {

    // check authenticated user exist in db or not (with jwt)
    const requester = await this.usersService.findByUserId(userPayload.sub);

    // start transaction
    const newWorkspace = await this.entityManager.transaction(async (entityManager) => {
      // create new workspace and save the workspace
      const workspace = entityManager.create(WorkspaceEntity, {
        name: createWorkspaceDto.name,
      });
      await entityManager.save(workspace);

      // create new workspaceMember with owner and workspace then save the workspaceMember
      const workspaceMember = entityManager.create(WorkspaceMemberEntity, {
        workspace,
        user: requester,
        role: WorkspaceRole.OWNER,
      });
      await entityManager.save(workspaceMember);

      return workspace;
    });
    // end transaction

    return {
      message: "Your workspace has been successfully created.",
      workspace: {
        id: newWorkspace.id,
        name: newWorkspace.name,
        created_at: newWorkspace.created_at
      }
    };
  }

  async addMember(
    userPayload: JwtPayload,
    workspaceId: string,
    addMemberDto: AddMemberDto
  ): Promise<AddMemberResponse> {

    // check authenticated user or requester exist in db or not (with jwt)
    const requester = await this.usersService.findByUserId(userPayload.sub);

    // check if workspace id is valid or not
    const workspace = await this.findWorkspaceById(workspaceId);

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, requester.id);

    // find the person whom the requester intends to add
    const targetUser = await this.usersService.findByEmail(addMemberDto.email);
    if (!targetUser) throw new NotFoundException('member by given email was not found.');

    // if the user is already a member 
    const targetUserMembership = await this.findMembership(workspace.id, targetUser.id);
    if (targetUserMembership) throw new ConflictException('User is already a member of this workspace.');

    // if admin want add another admin
    if (addMemberDto.role === WorkspaceRole.ADMIN && requesterMembership.role === WorkspaceRole.ADMIN) {
      throw new ForbiddenException('Admins cannot assign the ADMIN role to other members.');
    };

    // create new member
    const newMember = this.workspaceMemberRepository.create({
      user: targetUser,
      role: addMemberDto.role,
      workspace
    });

    // save it
    await this.workspaceMemberRepository.save(newMember);

    return {
      message: "Member added successfully",
      member: {
        id: targetUser.id,
        username: targetUser.username,
        email: targetUser.email
      }
    };

  }


  async updateMemberRole(
    userPayload: JwtPayload,
    workspaceId: string,
    targetUserId: string,
    updateMemberRoleDto: UpdateMemberRoleDto
  ){
    // check authenticated user or requester exist in db or not (with jwt)
    const requester = await this.usersService.findByUserId(userPayload.sub);

    // check if workspace id is valid or not
    const workspace = await this.findWorkspaceById(workspaceId);

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, requester.id);

    // find the person whom the requester intends to change his role
    const targetUser = await this.usersService.findByUserId(targetUserId);

    // if user wants to change his role
    if (requester.id === targetUser.id) throw new ForbiddenException('You cannot change your role.');

    // check if member still exist in this workspace 
    const targetUserMembership = await this.findMembership(workspace.id, targetUser.id);
    if (!targetUserMembership) throw new NotFoundException('user was not found in this workspace.');

    // if the member role is already the same
    if (targetUserMembership.role === updateMemberRoleDto.role){
      throw new BadRequestException('this user already have the same role.')
    }

    // if requester role is admin
    if (requesterMembership.role === WorkspaceRole.ADMIN){
      // if admin want add another admin
      if (updateMemberRoleDto.role === WorkspaceRole.ADMIN) 
        throw new ForbiddenException('Admins do not have permission to add another admin.');
      // if admin want change targetUser role to admin
      if (targetUserMembership.role === WorkspaceRole.ADMIN)
        throw new ForbiddenException('Admins do not have permission to change another admin role.');
    }

    // update role and save it
    targetUserMembership.role = updateMemberRoleDto.role;
    const updatedTargetUser = await this.workspaceMemberRepository.save(targetUserMembership);


    return {
      message: 'member role has been changed successfully.',
      member: {
        id: targetUser.id,
        username: targetUser.username,
        email: targetUser.email,
        role: updatedTargetUser.role
      }
    }
  }


  async removeMember(
    userPayload: JwtPayload,
    workspaceId: string,
    targetUserId: string
  ): Promise<string> {

    // check authenticated user or requester exist in db or not (with jwt)
    const requester = await this.usersService.findByUserId(userPayload.sub);

    // check if workspace id is valid or not
    const workspace = await this.findWorkspaceById(workspaceId);

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, requester.id);

    // find the person whom the requester intends to remove
    const targetUser = await this.usersService.findByUserId(targetUserId);

    // if user wants delete him self
    if (requester.id === targetUser.id) throw new ForbiddenException('You cannot remove yourself using this endpoint.');

    // check if member still exist in this workspace 
    const targetUserMembership = await this.findMembership(workspace.id, targetUser.id);
    if (!targetUserMembership) throw new NotFoundException('user was not found in this workspace.');

    // check whether the member is not the owner
    if (targetUserMembership.role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('You do not have permission to remove the workspace owner.');
    }

    // if requester role is admin
    if(requesterMembership.role === WorkspaceRole.ADMIN && targetUserMembership.role === WorkspaceRole.ADMIN){
      throw new ForbiddenException('admins do not have permission to remove another admin.');
    }
    
    const result = await this.workspaceMemberRepository.delete({
      user: {id: targetUser.id},
      workspace: {id: workspace.id},
    });

    if (!result.affected) throw new NotFoundException('user by given id was not found');

    return 'Member successfully removed from workspace.';
  }

  async leaveWorkspace(
    userPayload: JwtPayload,
    workspaceId: string,
  ){
    // check authenticated user or requester exist in db or not (with jwt)
    const requester = await this.usersService.findByUserId(userPayload.sub);

    // check if workspace id is valid or not
    const workspace = await this.findWorkspaceById(workspaceId);

    // check if member still exist in this workspace 
    const requesterMembership = await this.findMembership(workspace.id, requester.id);
    if (!requesterMembership) throw new NotFoundException('you are not member of this workspace.');

    if (requesterMembership.role === WorkspaceRole.OWNER)
      throw new ForbiddenException('owner cannot leave the workspace.');

    const result = await this.workspaceMemberRepository.delete({
      user: {id: requester.id},
      workspace: {id: workspace.id},
    });

    if (!result.affected) throw new NotFoundException('Membership was not found.');

    return 'You have successfully left the workspace.';
  }

  async findWorkspaceById(workspaceId: string) {
    const workspace = await this.workspaceRepository.findOneBy({ id: workspaceId });
    if (!workspace) throw new NotFoundException('workspace by given id was not found.');
    return workspace;
  };

  async findWorkspaceManager(workspaceId: string, userId: string) {
    const workspaceManager = await this.workspaceMemberRepository.findOneBy({
      workspace: { id: workspaceId },
      role: In([WorkspaceRole.OWNER, WorkspaceRole.ADMIN]),
      user: { id: userId }
    });
    if (!workspaceManager) throw new ForbiddenException('You do not have permission to perform this action in this workspace.');
    return workspaceManager;
  };

  async findMembership(workspaceId: string, userId: string) {
    return await this.workspaceMemberRepository.findOneBy({
      workspace: { id: workspaceId },
      user: { id: userId },
    });
  }

}
