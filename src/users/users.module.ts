import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from './entities/user.entity.js';

@Module({
  providers: [UsersService],
  imports: [
    TypeOrmModule.forFeature([UserEntity])
  ],
  exports: [UsersService]
})
export class UsersModule {}
