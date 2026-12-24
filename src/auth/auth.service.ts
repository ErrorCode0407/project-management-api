import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import type { RegisterDto } from './dto/register.dto.js';
import { UsersService } from '../users/users.service.js';
import type { CreateUser } from '../users/interfaces/create-user.interface.js';
import { PasswordService } from './password.service.js';
import type { UserResponse } from '../users/interfaces/user-response.js';
import type { LoginDto } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor (
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService
  ){}

  async signup(registerDto: RegisterDto):Promise<UserResponse>{
    // get data from register dto and validate it for duplicate fields.
    const dupUsername = await this.usersService.findByUsername(registerDto.username);
    if (dupUsername) throw new ConflictException("This username already exists on this site.");
    
    const dupEmail = await this.usersService.findByEmail(registerDto.email);
    if (dupEmail) throw new ConflictException("This email already exists on this site.");

    // hash the password
    const password_hash = await this.passwordService.hashPassword(registerDto.password);

    const user:CreateUser = {
      username: registerDto.username,
      email: registerDto.email,
      password_hash
    }

    return this.usersService.createUser(user)
  }

  async login(loginDto: LoginDto):Promise<UserResponse>{
    // find user by given email
    const user = await this.usersService.findByEmailWithPassword(loginDto.email);
    if (!user) throw new UnauthorizedException('Login information is invalid. The email or password is incorrect.');

    // compare password
    const isPasswordValid = await this.passwordService.comparePassword(loginDto.password, user.password_hash);
    if (!isPasswordValid) throw new UnauthorizedException('Login information is invalid. The email or password is incorrect.');

    return {
      message: "You have successfully logged in",
      id: user.id,
      username: user.username,
      email: user.email
    };
  }


  

}
