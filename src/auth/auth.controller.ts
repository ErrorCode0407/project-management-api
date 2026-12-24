import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { RegisterDto } from './dto/register.dto.js';
import { UserResponse } from '../users/interfaces/user-response.js';
import { LoginDto } from './dto/login.dto.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService){}

  @Post('signup')
  signup (@Body() registerDto: RegisterDto):Promise<UserResponse>{
    return this.authService.signup(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login (@Body() loginDto: LoginDto){
    return this.authService.login(loginDto);
  }
}
