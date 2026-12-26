import { ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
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

@Injectable()
export class WorkspacesService {
  constructor(
    @InjectRepository(WorkspaceEntity)
    private readonly workspaceRepository: Repository<WorkspaceEntityType>,

    @InjectRepository(WorkspaceMemberEntity)
    private readonly workspaceMemberEntity: Repository<WorkspaceMemberEntityType>,

    private readonly usersService: UsersService,
    private readonly entityManager: EntityManager
  ) { };

  async createWorkspace(userPayload: JwtPayload, createWorkspaceDto: CreateWorkspaceDto): Promise<CreateWorkspaceResponse> {
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    const newWorkspace = await this.entityManager.transaction(async (entityManager) => {

      const workspace = entityManager.create(WorkspaceEntity, {
        name: createWorkspaceDto.name,
      });
      await entityManager.save(workspace);

      const workspaceMember = entityManager.create(WorkspaceMemberEntity, {
        workspace,
        user,
        role: WorkspaceRole.OWNER,
      });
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
    return await this.workspaceMemberEntity.findOneBy({
      workspace: { id: workspaceId },
      role: In([WorkspaceRole.OWNER, WorkspaceRole.ADMIN]),
      user: { id: userId }
    });
  };

  async findMembership(workspaceId: string, userId: string) {
    return await this.workspaceMemberEntity.findOneBy({
      workspace: { id: workspaceId },
      user: { id: userId },
    });
  }

  async addMember(userPayload: JwtPayload, workspaceId: string, addMemberDto: AddMemberDto): Promise<AddMemberResponse> {
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    const workspace = await this.findById(workspaceId);
    if (!workspace) throw new NotFoundException('workspace by given id was not found.');

    const requesterMembership = await this.findWorkspaceManager(workspace.id, user.id);
    if (!requesterMembership) throw new ForbiddenException('You do not have permission to add members.');;

    const member = await this.usersService.findByEmail(addMemberDto.email);
    if (!member) throw new NotFoundException('member by given email was not found.');

    const checkMembership = await this.findMembership(workspace.id, member.id);
    if (checkMembership) throw new ConflictException('User is already a member of this workspace.');

    if (addMemberDto.role === WorkspaceRole.ADMIN && requesterMembership.role === WorkspaceRole.ADMIN) {
      throw new ForbiddenException('Admins cannot assign the ADMIN role to other members.');
    };

    const newMember = this.workspaceMemberEntity.create({
      user: member,
      role: addMemberDto.role,
      workspace
    });

    await this.workspaceMemberEntity.save(newMember);

    return {
      message: "Member added successfully",
      member: {
        id: member.id,
        username: member.username,
        email: member.email
      }
    };
  }


}
