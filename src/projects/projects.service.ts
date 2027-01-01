import { Injectable, NotFoundException } from '@nestjs/common';
import type { JwtPayload } from '../auth/interfaces/jwt-payload.interface.js';
import { InjectRepository } from '@nestjs/typeorm';
import { ProjectEntity, type ProjectEntity as ProjectEntityType } from './entities/project.entity.js';
import type { Repository } from 'typeorm';
import type { CreateProjectDto } from './dto/create-project.dto.js';
import type { CreateProjectResponse } from './interfaces/create-project-response.interface.js';
import { UsersService } from '../users/users.service.js';
import { WorkspacesService } from '../workspaces/workspaces.service.js';
import type { ShowProjectResponse } from './interfaces/show-project-response.interface.js';
import type { UpdateProjectDto } from './dto/update-project.dto.js';

@Injectable()
export class ProjectsService {
  constructor (
    @InjectRepository(ProjectEntity)
    private projectRepository: Repository<ProjectEntityType>,

    private readonly usersService: UsersService,
    private readonly workspacesService: WorkspacesService
  ){};

  async createProject(
    userPayload: JwtPayload,
    workspaceId: string,
    createProjectDto: CreateProjectDto
  ): Promise<CreateProjectResponse> {
    const requester = await this.usersService.findByUserId(userPayload.sub);
    const workspace = await this.workspacesService.findWorkspaceById(workspaceId);

    const newProject = this.projectRepository.create({
      name: createProjectDto.name,
      description: createProjectDto.description,
      workspace,
      created_by: requester
    });

    const savedProject = await this.projectRepository.save(newProject);

    return {
      message: "your project has been created successfully",
      project: {
        id: savedProject.id,
        name: savedProject.name,
        description: savedProject.description,
        created_by: requester.username
      },
      workspace: {
        id: workspace.id,
        name: workspace.name
      }
    }
  };
  
  async getAllProjects(workspaceId: string): Promise<ShowProjectResponse[]> {
    const project = await this.findAllProjectsByWorkspaceId(workspaceId);

    const transformData: ShowProjectResponse[] = project.map(project => ({
      id: project.id,
      name: project.name,
      description: project.description,
      created_by: project.created_by.username,
      created_at: project.created_at,
      updated_at: project.updated_at
    }));

    return transformData;

  }

  async getOneProject(workspaceId: string, projectId: string): Promise<ShowProjectResponse> {
    const project = await this.findProjectById(workspaceId, projectId);

    return {
      id: project.id,
      name: project.name,
      description: project.description,
      created_by: project.created_by.username,
      created_at: project.created_at,
      updated_at: project.updated_at
    };
  };

  async updateProject(
    workspaceId: string,
    projectId: string,
    updateProjectDto: UpdateProjectDto
  ): Promise<ShowProjectResponse> {
    const project = await this.findProjectById(workspaceId, projectId);

    project.name = updateProjectDto.name ?? project.name;
    if (updateProjectDto.description !== undefined) project.description = updateProjectDto.description;

    const updatedProject = await this.projectRepository.save(project);

    return {
      message: "project has been updated successfully",
      id: updatedProject.id,
      name: updatedProject.name,
      description: updatedProject.description,
      created_by: updatedProject.created_by.username,
      created_at: updatedProject.created_at,
      updated_at: updatedProject.updated_at,
    };
  }

  async deleteProject(workspaceId: string, projectId: string){
    const project = await this.findProjectById(workspaceId, projectId);

    await this.projectRepository.remove(project);

    return {
      message: 'Project was deleted successfully.'
    };
  };

  async findProjectById(workspaceId: string, projectId: string) {
    const project = await this.projectRepository.findOne({
      where: {
        id: projectId,
        workspace: {id: workspaceId}
      },
      relations: {
        created_by: true
      }
    });

    if (!project) 
      throw new NotFoundException('project by given id was not found in this workspace');

    return project;
  };

  async findAllProjectsByWorkspaceId (workspaceId: string){
    return this.projectRepository.find({
      where: {
        workspace: {id: workspaceId}
      },
      relations: {
        created_by: true
      },
      order: {
        created_at: 'DESC'
      }
    });
  };
}
