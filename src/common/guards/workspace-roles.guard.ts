import { CanActivate, ExecutionContext, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { WorkspacesService } from '../../workspaces/workspaces.service.js';
import { WorkspaceRole } from '../../workspaces/enums/workspace-role.enum.js';
import { WORKSPACE_ROLES_KEY } from '../decorators/workspace-roles.decorator.js';

@Injectable()
export class WorkspaceRolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly workspacesService: WorkspacesService,
  ) { };

  async canActivate(context: ExecutionContext) {
    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[]>(
      WORKSPACE_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles) return true;

    const request = context.switchToHttp().getRequest();
    const userId = request.user.sub;
    const workspaceId = request.params.workspaceId;

    const workspace = await this.workspacesService.findWorkspaceById(workspaceId);

    const requesterMembership = await this.workspacesService.findMembership(workspace.id, userId);

    if (!requesterMembership) {
      throw new ForbiddenException('You are not a member of this workspace.');
    }

    if (!requiredRoles.includes(requesterMembership.role)) {
      throw new ForbiddenException('You do not have permission.');
    }

    return true;
  }
}