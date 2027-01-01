import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TaskEntity, type TaskEntity as TaskEntityType } from './entities/task.entity.js';
import type { Repository } from 'typeorm';
import { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import type { CreateTaskDto } from './dto/create-task.dto.js';
import { ProjectsService } from '../projects/projects.service.js';
import { UsersService } from '../users/users.service.js';
import { WorkspacesService } from '../workspaces/workspaces.service.js';
import type { TaskResponse } from './interfaces/task-response.interface.js';
import type { UserEntity } from '../users/entities/user.entity.js';
import type { UpdateTaskDto } from './dto/update-task.dto.js';
import { WorkspaceRole } from '../workspaces/enums/workspace-role.enum.js';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly taskRepository: Repository<TaskEntityType>,

    private readonly workspacesService: WorkspacesService,
    private readonly projectsService: ProjectsService,
    private readonly usersService: UsersService
  ) { }

  async createTask(
    userPayload: JwtPayload,
    workspaceId: string,
    projectId: string,
    createTaskDto: CreateTaskDto,
  ): Promise<TaskResponse> {
    const requester = await this.usersService.findByUserId(userPayload.sub);
    const project = await this.projectsService.findProjectById(workspaceId, projectId);

    const { assigned_to } = createTaskDto;

    const assignedUser = assigned_to ? await this.checkAssignedUser(assigned_to, workspaceId) : null;

    const newTask = this.taskRepository.create({
      title: createTaskDto.title,
      description: createTaskDto.description,
      status: createTaskDto.status,
      priority: createTaskDto.priority,
      assigned_to: assignedUser,
      due_date: createTaskDto.due_date,
      project,
      created_by: requester
    })

    const savedTask = await this.taskRepository.save(newTask);

    return {
      id: savedTask.id,
      title: savedTask.title,
      description: savedTask.description,
      status: savedTask.status,
      priority: savedTask.priority,
      created_by: {
        id: savedTask.created_by.id,
        username: savedTask.created_by.username
      },
      assigned_to: savedTask.assigned_to ? {
        id: savedTask.assigned_to.id,
        username: savedTask.assigned_to.username,
        email: savedTask.assigned_to.email
      } : null,
      due_date: savedTask.due_date,
      created_at: savedTask.created_at,
      updated_at: savedTask.updated_at,
      project: {
        id: savedTask.project.id,
        name: savedTask.project.name,
        created_by: savedTask.project.created_by.username
      },
    };
  }

  async getAllTasks(
    workspaceId: string,
    projectId: string
  ): Promise<TaskResponse[]> {
    const project = await this.projectsService.findProjectById(workspaceId, projectId);
    const tasks = await this.findAllTasks(workspaceId, projectId);

    const transformData: TaskResponse[] = tasks.map(task => ({
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      created_by: {
        id: task.created_by.id,
        username: task.created_by.username
      },
      assigned_to: task.assigned_to ? {
        id: task.assigned_to.id,
        username: task.assigned_to.username,
        email: task.assigned_to.email
      } : null,
      due_date: task.due_date,
      created_at: task.created_at,
      updated_at: task.updated_at,
    }));

    return transformData;
  }

  async getOneTask(
    workspaceId: string,
    projectId: string,
    taskId: string,
  ): Promise<TaskResponse> {
    const task = await this.findTaskById(workspaceId, projectId, taskId);

    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      created_by: {
        id: task.created_by.id,
        username: task.created_by.username
      },
      assigned_to: task.assigned_to ? {
        id: task.assigned_to.id,
        username: task.assigned_to.username,
        email: task.assigned_to.email
      } : null,
      due_date: task.due_date,
      created_at: task.created_at,
      updated_at: task.updated_at,
    };
  }

  async updateTask(
    userPayload: JwtPayload,
    workspaceId: string,
    projectId: string,
    taskId: string,
    updateTaskDto: UpdateTaskDto
  ): Promise<TaskResponse> {
    const requester = await this.usersService.findByUserId(userPayload.sub);
    
    const requesterMembership = await this.workspacesService.findMembership(workspaceId, requester.id);
    if (!requesterMembership) throw new ForbiddenException('you are not member of this workspace.');

    const task = await this.findTaskById(workspaceId, projectId, taskId);

    const {assigned_to , due_date} = updateTaskDto;

    if (
      requesterMembership.role === WorkspaceRole.OWNER ||
      requesterMembership.role === WorkspaceRole.ADMIN ||
      requester.id === task.created_by.id
    ) {
      task.title = updateTaskDto.title ?? task.title;
      if (updateTaskDto.description !== undefined) task.description = updateTaskDto.description;
      task.status = updateTaskDto.status ?? task.status;
      task.priority = updateTaskDto.priority ?? task.priority;
      if (assigned_to !== undefined) task.assigned_to = assigned_to === null ? null : await this.checkAssignedUser(assigned_to, workspaceId);
      if (due_date !== undefined) task.due_date = due_date === null ? null : new Date(due_date);
    }
    else if (requester.id === task.assigned_to?.id) {
      if (
        updateTaskDto.title ||
        updateTaskDto.description ||
        updateTaskDto.assigned_to ||
        updateTaskDto.priority ||
        updateTaskDto.due_date
      ) throw new BadRequestException('assigned member can only change the task status.');
      task.status = updateTaskDto.status ?? task.status;
    }
    else {
      throw new ForbiddenException('You do not have permission.');
    };

    const updatedTask = await this.taskRepository.save(task);
    return {
      message: "task was updated successfully",
      id: updatedTask.id,
      title: updatedTask.title,
      description: updatedTask.description,
      status: updatedTask.status,
      priority: updatedTask.priority,
      created_by: {
        id: updatedTask.created_by.id,
        username: updatedTask.created_by.username
      },
      assigned_to: updatedTask.assigned_to ? {
        id: updatedTask.assigned_to.id,
        username: updatedTask.assigned_to.username,
        email: updatedTask.assigned_to.email
      } : null,
      due_date: updatedTask.due_date,
      created_at: updatedTask.created_at,
      updated_at: updatedTask.updated_at,
    };
  }


  // helper
  async checkAssignedUser(assignedUserId: string, workspaceId: string): Promise<UserEntity> {
    const assignedUser = await this.usersService.findByUserId(assignedUserId);
    const findMembership = await this.workspacesService.findMembership(workspaceId, assignedUser.id);
    if (!findMembership) throw new BadRequestException('user was not found in this workspace.');
    return assignedUser;
  }

  async findAllTasks(workspaceId: string, projectId: string): Promise<TaskEntityType[]> {
    return this.taskRepository.find({
      where: {
        project: {
          id: projectId,
          workspace: {
            id: workspaceId
          }
        }
      },
      relations: {
        assigned_to: true,
        created_by: true
      },
      order: {
        created_at: 'DESC'
      }
    })
  }

  async findTaskById(workspaceId: string, projectId: string, taskId: string): Promise<TaskEntityType> {
    const task = await this.taskRepository.findOne({
      where: {
        id: taskId,
        project: {
          id: projectId,
          workspace: {
            id: workspaceId
          }
        }
      },
      relations: {
        created_by: true,
        assigned_to: true
      }
    });

    if (!task) throw new NotFoundException('task by given id was not found.');
    return task;
  }
}
