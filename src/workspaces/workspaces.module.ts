import { Module } from '@nestjs/common';
import { WorkspacesController } from './workspaces.controller.js';
import { WorkspacesService } from './workspaces.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WorkspaceEntity } from './entities/workspace.entity.js';
import { WorkspaceMemberEntity } from './entities/workspace-member.entity.js';
import { UsersModule } from '../users/users.module.js';

@Module({
  controllers: [WorkspacesController],
  providers: [WorkspacesService],
  imports: [
    TypeOrmModule.forFeature([
      WorkspaceEntity,
      WorkspaceMemberEntity
    ]),
    UsersModule
  ],
  exports: [WorkspacesService]
})
export class WorkspacesModule {}
