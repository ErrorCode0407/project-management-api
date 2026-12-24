import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { UsersModule } from '../users/users.module.js';
import { PasswordService } from './password.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService , PasswordService],
  imports: [UsersModule]
})
export class AuthModule {}
