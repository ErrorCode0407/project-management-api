import { Module } from '@nestjs/common';
import { ProjectsController } from './projects.controller.js';
import { ProjectsService } from './projects.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectEntity } from './entities/project.entity.js';
import { WorkspacesModule } from '../workspaces/workspaces.module.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  controllers: [ProjectsController],
  providers: [ProjectsService],
  imports: [
    TypeOrmModule.forFeature([
      ProjectEntity
    ]),
    WorkspacesModule,
    UsersModule
  ],
  exports: [ProjectsService]
})
export class ProjectsModule {}
