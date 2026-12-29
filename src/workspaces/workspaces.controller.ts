import { Body, Controller, Delete, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto.js';
import { WorkspaceRoles } from '../common/decorators/workspace-roles.decorator.js';
import { WorkspaceRole } from './enums/workspace-role.enum.js';
import { WorkspaceRolesGuard } from '../common/guards/workspace-roles.guard.js';

@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) { };

  @Post()
  createWorkspace(
    @Req() req: AuthenticatedRequest,
    @Body() createWorkspaceDto: CreateWorkspaceDto
  ) {
    return this.workspacesService.createWorkspace(req.user, createWorkspaceDto);
  };

  @UseGuards(WorkspaceRolesGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Post(':workspaceId/members')
  addMember(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Req() req: AuthenticatedRequest,
    @Body() addMemberDto: AddMemberDto
  ) {
    return this.workspacesService.addMember(req.user, workspaceId, addMemberDto);
  };

  @UseGuards(WorkspaceRolesGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Patch(':workspaceId/members/:targetUserId/role')
  updateMemberRole(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Body() updateMemberRole: UpdateMemberRoleDto,
    @Req() req: AuthenticatedRequest,
  ){
    return this.workspacesService.updateMemberRole(req.user, workspaceId, targetUserId, updateMemberRole);
  };

  @UseGuards(WorkspaceRolesGuard)
  @Delete(':workspaceId/members/me')
  leaveWorkspace(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Req() req: AuthenticatedRequest,
  ){
    return this.workspacesService.leaveWorkspace(req.user , workspaceId);
  };

  @UseGuards(WorkspaceRolesGuard)
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':workspaceId/members/:targetUserId')
  removeMember(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('targetUserId', ParseUUIDPipe) targetUserId: string,
    @Req() req: AuthenticatedRequest,
  ){
    return this.workspacesService.removeMember(req.user, workspaceId, targetUserId);
  };
}
