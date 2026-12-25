import { Body, Controller, HttpCode, HttpStatus, Post, Req } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { UserResponse } from '../users/interfaces/user-response.interface.js';
import { LoginDto } from './dto/login.dto.js';
import { PublicRoute } from './decorators/public-route.decorator.js';
import type { Request } from 'express';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService){}

  @Post('signup')
  @PublicRoute()
  signup (@Body() registerDto: RegisterDto):Promise<UserResponse>{
    return this.authService.signup(registerDto);
  }

  @Post('login')
  @PublicRoute()
  @HttpCode(HttpStatus.OK)
  login (@Body() loginDto: LoginDto){
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  @PublicRoute()
  @HttpCode(HttpStatus.OK)
  refresh (@Body() refreshTokenDto: RefreshTokenDto){
    return this.authService.refresh(refreshTokenDto);
  }
}
