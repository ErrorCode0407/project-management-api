import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TaskEntity } from './entities/task.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity])
  ]
})
export class TasksModule {}
