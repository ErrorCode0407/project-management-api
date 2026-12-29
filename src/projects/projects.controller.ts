import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { WorkspaceRolesGuard } from '../common/guards/workspace-roles.guard.js';
import { WorkspaceRoles } from '../common/decorators/workspace-roles.decorator.js';
import { WorkspaceRole } from '../workspaces/enums/workspace-role.enum.js';
import { ProjectsService } from './projects.service.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { CreateProjectDto } from './dto/create-project.dto.js';
import { UpdateProjectDto } from './dto/update-project.dto.js';

@Controller('workspaces/:workspaceId/projects')
@UseGuards(WorkspaceRolesGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService){}
  
  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Post()
  createProject(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Body() createProjectDto: CreateProjectDto,
    @Req() req: AuthenticatedRequest,
  ){
    return this.projectsService.createProject(req.user, workspaceId, createProjectDto);
  };

  @Get()
  getAllProjects(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
  ){
    return this.projectsService.getAllProjects(workspaceId);
  };

  @Get(':projectId')
  getOneProject(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ){
    return this.projectsService.getOneProject(workspaceId, projectId);
  };

  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Patch(':projectId')
  updateProject(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() updateProjectDto: UpdateProjectDto
  ){
    return this.projectsService.updateProject(workspaceId, projectId, updateProjectDto);
  };

  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':projectId')
  deleteProject(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ){
    return this.projectsService.deleteProject(workspaceId, projectId);
  };

}
