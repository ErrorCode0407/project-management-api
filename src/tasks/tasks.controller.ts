import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { WorkspaceRolesGuard } from '../common/guards/workspace-roles.guard.js';
import { WorkspaceRoles } from '../common/decorators/workspace-roles.decorator.js';
import { WorkspaceRole } from '../workspaces/enums/workspace-role.enum.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import type { AuthenticatedRequest } from '../auth/interfaces/authenticated-request.interface.js';
import { UpdateTaskDto } from './dto/update-task.dto.js';

@Controller('workspaces/:workspaceId/projects/:projectId/tasks')
@UseGuards(WorkspaceRolesGuard)
export class TasksController {
  constructor (private readonly taskService: TasksService){}

  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Post()
  createTask(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Body() createTaskDto: CreateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.taskService.createTask(req.user, workspaceId, projectId, createTaskDto);
  }

  @Get()
  getAllTasks(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
  ) {
    return this.taskService.getAllTasks(workspaceId, projectId);
  }

  @Get(':taskId')
  getOneTask(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
  ) {
    return this.taskService.getOneTask(workspaceId, projectId, taskId);
  }

  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN, WorkspaceRole.MEMBER)
  @Patch(':taskId')
  updateTask(
    @Param('workspaceId', ParseUUIDPipe) workspaceId: string,
    @Param('projectId', ParseUUIDPipe) projectId: string,
    @Param('taskId', ParseUUIDPipe) taskId: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @Req() req: AuthenticatedRequest,
  ) {
    return this.taskService.updateTask(req.user, workspaceId, projectId, taskId, updateTaskDto);
  }

  @WorkspaceRoles(WorkspaceRole.OWNER, WorkspaceRole.ADMIN)
  @Delete(':taskId')
  deleteTask() {
    return 'delete task';
  }
}
