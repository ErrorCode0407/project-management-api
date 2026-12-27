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

  async createWorkspace(userPayload: JwtPayload, createWorkspaceDto: CreateWorkspaceDto): Promise<CreateWorkspaceResponse> {
    // check authenticated user exist in db or not (with jwt)
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // start transaction
    const newWorkspace = await this.entityManager.transaction(async (entityManager) => {

      // create new workspace
      const workspace = entityManager.create(WorkspaceEntity, {
        name: createWorkspaceDto.name,
      });

      // save the workspace
      await entityManager.save(workspace);

      // create new workspaceMember with owner and workspace
      const workspaceMember = entityManager.create(WorkspaceMemberEntity, {
        workspace,
        user,
        role: WorkspaceRole.OWNER,
      });
      
      // save the workspaceMember
      await entityManager.save(workspaceMember);

      return workspace;
    });

    return {
      message: "Your workspace has been successfully created.",
      workspace: {
        id: newWorkspace.id,
        name: newWorkspace.name,
        created_at: newWorkspace.created_at
      }
    };
  }

  async findById(workspaceId: string) {
    return await this.workspaceRepository.findOneBy({ id: workspaceId });
  };

  async findWorkspaceManager(workspaceId: string, userId: string) {
    return await this.workspaceMemberRepository.findOneBy({
      workspace: { id: workspaceId },
      role: In([WorkspaceRole.OWNER, WorkspaceRole.ADMIN]),
      user: { id: userId }
    });
  };

  async findMembership(workspaceId: string, userId: string) {
    return await this.workspaceMemberRepository.findOneBy({
      workspace: { id: workspaceId },
      user: { id: userId },
    });
  }

  async addMember(userPayload: JwtPayload, workspaceId: string, addMemberDto: AddMemberDto): Promise<AddMemberResponse> {
    // check authenticated user or requester exist in db or not (with jwt)
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // check if workspace id is valid or not
    const workspace = await this.findById(workspaceId);
    if (!workspace) throw new NotFoundException('workspace by given id was not found.');

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, user.id);
    if (!requesterMembership) throw new ForbiddenException('You do not have permission to add members.');

    // find the person whom the requester intends to add
    const member = await this.usersService.findByEmail(addMemberDto.email);
    if (!member) throw new NotFoundException('member by given email was not found.');

    // if the user is already a member 
    const checkMembership = await this.findMembership(workspace.id, member.id);
    if (checkMembership) throw new ConflictException('User is already a member of this workspace.');

    // if requester want add another owner
    if (addMemberDto.role === WorkspaceRole.OWNER){
      throw new ForbiddenException('A workspace cannot have two owners.');
    }

    // if admin want add another admin
    if (addMemberDto.role === WorkspaceRole.ADMIN && requesterMembership.role === WorkspaceRole.ADMIN) {
      throw new ForbiddenException('Admins cannot assign the ADMIN role to other members.');
    };

    // create new member
    const newMember = this.workspaceMemberRepository.create({
      user: member,
      role: addMemberDto.role,
      workspace
    });

    // save it
    await this.workspaceMemberRepository.save(newMember);

    return {
      message: "Member added successfully",
      member: {
        id: member.id,
        username: member.username,
        email: member.email
      }
    };
  }

  async removeMember(userPayload: JwtPayload, workspaceId: string, memberId: string):Promise<string>{
    // check authenticated user or requester exist in db or not (with jwt)
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // check if workspace id is valid or not
    const workspace = await this.findById(workspaceId);
    if (!workspace) throw new NotFoundException('workspace by given id was not found.');

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, user.id);
    if (!requesterMembership) throw new ForbiddenException('You do not have permission to remove members.');

    // find the person whom the requester intends to remove
    const member = await this.usersService.findById(memberId);
    if (!member) throw new NotFoundException('member by given id was not found.');

    // if user wants delete him self
    if (user.id === member.id) throw new ForbiddenException('You cannot remove yourself using this endpoint.');

    // check if member still exist in this workspace 
    const checkMembership = await this.findMembership(workspace.id, member.id);
    if (!checkMembership) throw new NotFoundException('user was not found in this workspace.');

    // check whether the member is not the owner
    if (checkMembership.role === WorkspaceRole.OWNER) {
      throw new ForbiddenException('You do not have permission to remove the workspace owner.');
    }

    // if requester role is admin
    if(requesterMembership.role === WorkspaceRole.ADMIN && checkMembership.role === WorkspaceRole.ADMIN){
      throw new ForbiddenException('admins do not have permission to remove another admin.');
    }
    
    const result = await this.workspaceMemberRepository.delete({
      user: {id: member.id},
      workspace: {id: workspace.id},
    });

    if (!result.affected) throw new NotFoundException('user by given id was not found');

    return 'Member successfully removed from workspace.';
  }

  async updateMemberRole(
    userPayload: JwtPayload,
    workspaceId: string,
    memberId: string,
    updateMEmberRoleDto: UpdateMemberRoleDto
  ){
    // check authenticated user or requester exist in db or not (with jwt)
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // check if workspace id is valid or not
    const workspace = await this.findById(workspaceId);
    if (!workspace) throw new NotFoundException('workspace by given id was not found.');

    // check if requester is owner or admin of this workspace
    const requesterMembership = await this.findWorkspaceManager(workspace.id, user.id);
    if (!requesterMembership) throw new ForbiddenException('You do not have permission to chacnge members role.');

    // find the person whom the requester intends to change his role
    const member = await this.usersService.findById(memberId);
    if (!member) throw new NotFoundException('member by given id was not found.');

    // if user wants to change his role
    if (user.id === member.id) throw new ForbiddenException('You cannot change your role.');

    // check if member still exist in this workspace 
    const checkMembership = await this.findMembership(workspace.id, member.id);
    if (!checkMembership) throw new NotFoundException('user was not found in this workspace.');

    // if the member role is already the same
    if (checkMembership.role === updateMEmberRoleDto.role){
      throw new BadRequestException('this user already have the same role.')
    }

    //  if requester role is admin and want change somone role to admin
    if(requesterMembership.role === WorkspaceRole.ADMIN && checkMembership.role === WorkspaceRole.ADMIN){
      throw new ForbiddenException('Admins do not have permission to change another admin role.');
    }

    // update role and save it
    checkMembership.role = updateMEmberRoleDto.role;
    await this.workspaceMemberRepository.save(checkMembership);


    return 'member role has been changed successfully.'
  }

}
