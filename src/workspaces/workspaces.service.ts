import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import type { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { UsersService } from '../users/users.service.js';
import { EntityManager } from 'typeorm';
import { WorkspaceEntity } from './entities/workspace.entity.js';
import { WorkspaceMemberEntity } from './entities/workspace-member.entity.js';
import { WorkspaceRole } from './enums/workspace-role.enum.js';
import type { CreateWorkspaceResponse } from './interfaces/create-workspace-response.interface.js';

@Injectable()
export class WorkspacesService {
  constructor (
    private readonly usersService: UsersService,
    private readonly entityManager: EntityManager
  ){};

  async createWorkspace(userPayload: JwtPayload, createWorkspaceDto: CreateWorkspaceDto):Promise<CreateWorkspaceResponse>{
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('Login information is invalid. The email or password is incorrect.');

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
}
