import { Body, Controller, Post, Req } from '@nestjs/common';
import { WorkspacesService } from './workspaces.service.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { CreateWorkspaceDto } from './dto/create-workspace.dto.js';

@Controller('workspaces')
export class WorkspacesController {
  constructor (private readonly workspacesService: WorkspacesService){};
  
  @Post()
  createWorkspace(
    @Req() req: AuthenticatedRequest,
    @Body() createWorkspaceDto: CreateWorkspaceDto
  ){
    return this.workspacesService.createWorkspace(req.user , createWorkspaceDto);
  };
}
