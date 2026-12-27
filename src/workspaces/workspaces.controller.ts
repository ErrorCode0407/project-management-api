import { Body, Controller, Delete, Param, ParseUUIDPipe, Post, Req } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';
import { AddMemberDto } from './dto/add-member.dto.js';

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

  @Post(':workspaceId/members')
  addMember(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Req() req: AuthenticatedRequest,
    @Body() addMemberDto: AddMemberDto
  ) {
    return this.workspacesService.addMember(req.user, workspaceId, addMemberDto)
  }


  @Delete(':workspaceId/members/:memberId')
  removeMember(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Req() req: AuthenticatedRequest,
  ){
    return this.workspacesService.removeMember(req.user, workspaceId, memberId)
  }
}
