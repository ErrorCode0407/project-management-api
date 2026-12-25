import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import type { RegisterDto } from './dto/register.dto.js';
import { UsersService } from '../users/users.service.js';
import type { CreateUser } from '../users/interfaces/create-user.interface.js';
import { PasswordService } from './password.service.js';
import type { UserResponse } from '../users/interfaces/user-response.interface.js';
import type { LoginDto } from './dto/login.dto.js';
import { JwtService } from '@nestjs/jwt';
import type jwtConfigType from './config/jwt.config.js';
import type { ConfigType } from '@nestjs/config';
import jwtConfig from './config/jwt.config.js';
import type { LoginResponse } from './interfaces/login-response.interface.js';
import { RefreshTokensService } from '../refresh-tokens/refresh-tokens.service.js';
import type { RefreshTokenDto } from './dto/refresh-token.dto.js';
import type { RefreshTokenEntity } from '../refresh-tokens/entities/refresh-token.entity.js';
import type { RefreshResponse } from './interfaces/refresh-response.interface.js';
import type { JwtPayload } from './interfaces/jwt-payload.interface.js';

@Injectable()
export class AuthService {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfigType>,
    private readonly usersService: UsersService,
    private readonly passwordService: PasswordService,
    private readonly jwtService: JwtService,
    private readonly refreshTokensService: RefreshTokensService,
  ) { };

  async signup(registerDto: RegisterDto): Promise<UserResponse> {
    // get data from register dto and validate it for duplicate fields.
    const dupUsername = await this.usersService.findByUsername(registerDto.username);
    if (dupUsername) throw new ConflictException("This username already exists on this site.");

    const dupEmail = await this.usersService.findByEmail(registerDto.email);
    if (dupEmail) throw new ConflictException("This email already exists on this site.");

    // hash the password
    const password_hash = await this.passwordService.hashPassword(registerDto.password);

    const user: CreateUser = {
      username: registerDto.username,
      email: registerDto.email,
      password_hash
    }

    return this.usersService.createUser(user)
  }

  async login(loginDto: LoginDto): Promise<LoginResponse> {
    // find user by given email
    const user = await this.usersService.findByEmailWithPassword(loginDto.email);
    if (!user) throw new UnauthorizedException('Login information is invalid. The email or password is incorrect.');

    // compare password
    const isPasswordValid = await this.passwordService.comparePassword(loginDto.password, user.password_hash);
    if (!isPasswordValid) throw new UnauthorizedException('Login information is invalid. The email or password is incorrect.');

    //generate access_token
    const access_token = await this.generateAccessToken(user.id)

    //generate refresh_token
    const refresh_token = await this.generateRefreshToken(user.id)

    // hash the refresh token
    const token_hash = await this.passwordService.hashPassword(refresh_token)

    // create refresh token for expire date
    const expires_at = new Date(
      Date.now() + Number(this.jwtConfiguration.refresh_token_expires_in) * 1000
    );
    // save refresh token into db
    await this.refreshTokensService.createRefreshToken(user, token_hash, expires_at)

    return {
      message: "You have successfully logged in",
      user: {
        id: user.id,
        username: user.username,
        email: user.email
      },
      token: {
        access_token,
        refresh_token
      }
    };
  }


  async refresh(refreshTokenDto: RefreshTokenDto):Promise<RefreshResponse> {
    // verify token
    const { sub } = await this.jwtService.verifyAsync(refreshTokenDto.refresh_token, {
      secret: this.jwtConfiguration.refresh_token_secret,
      issuer: this.jwtConfiguration.issuer,
      audience: this.jwtConfiguration.audience
    }).catch(() => {
      throw new UnauthorizedException('you cannot access this route.');
    });

    // find the user with jwt
    const user = await this.usersService.findById(sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // find user active sessions
    const activeSessions = await this.refreshTokensService.findActiveSessions(user.id);

    // get active session
    let matchedSession: RefreshTokenEntity | undefined;
    for (const session of activeSessions) {
      const isMatch = await this.passwordService.comparePassword(
        refreshTokenDto.refresh_token,
        session.token_hash,
      );

      if (isMatch) {
        matchedSession = session;
        break;
      };
    };

    if (!matchedSession) throw new UnauthorizedException('you cannot access this route.');

    // create new refresh token and hashed it
    const new_refresh_token = await this.generateRefreshToken(user.id);
    const new_token_hash = await this.passwordService.hashPassword(new_refresh_token);
    
    // create new expire date for new refresh token 
    const new_expires_at = new Date(
      Date.now() + Number(this.jwtConfiguration.refresh_token_expires_in) * 1000
    );

    await this.refreshTokensService.rotateRefreshToken(
      user,
      matchedSession,
      new_token_hash,
      new_expires_at
    );

    const new_access_token = await this.generateAccessToken(user.id);

    return {
      message: "tokens refreshed successfully",
      token: {
        access_token: new_access_token,
        refresh_token: new_refresh_token
      }
    };

  }


  async generateAccessToken(userId: string){
    return await this.jwtService.signAsync({
      sub: userId
    }, {
      secret: this.jwtConfiguration.access_token_secret,
      expiresIn: Number(this.jwtConfiguration.access_token_expires_in),
      audience: this.jwtConfiguration.audience,
      issuer: this.jwtConfiguration.issuer
    });
  }

  async generateRefreshToken(userId: string){
    return await this.jwtService.signAsync({
      sub: userId
    }, {
      secret: this.jwtConfiguration.refresh_token_secret,
      expiresIn: Number(this.jwtConfiguration.refresh_token_expires_in),
      audience: this.jwtConfiguration.audience,
      issuer: this.jwtConfiguration.issuer
    });
  }

  async logout(userPayload:JwtPayload , refreshTokenDto: RefreshTokenDto){
    // verify token
    const { sub } = await this.jwtService.verifyAsync(refreshTokenDto.refresh_token, {
      secret: this.jwtConfiguration.refresh_token_secret,
      issuer: this.jwtConfiguration.issuer,
      audience: this.jwtConfiguration.audience
    }).catch(() => {
      throw new UnauthorizedException('you cannot access this route.');
    });

    if (userPayload.sub !== sub)  throw new UnauthorizedException('you cannot access this route.');

    // find the user with jwt
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');

    // find user active sessions
    const activeSessions = await this.refreshTokensService.findActiveSessions(user.id);
    if (!activeSessions) throw new UnauthorizedException('you cannot access this route.');

    // get active session
    let matchedSession: RefreshTokenEntity | undefined;
    for (const session of activeSessions) {
      const isMatch = await this.passwordService.comparePassword(
        refreshTokenDto.refresh_token,
        session.token_hash,
      );

      if (isMatch) {
        matchedSession = session;
        break;
      };
    };

    if (!matchedSession) throw new UnauthorizedException('you cannot access this route.');

    // revoke refresh token
    await this.refreshTokensService.revokeToken(matchedSession);

    return "Successfully logged out."
  }

  async logoutAllSessions(userPayload:JwtPayload){
    // find the user with jwt
    const user = await this.usersService.findById(userPayload.sub);
    if (!user) throw new UnauthorizedException('user not found.');
    
    // revoke all the active sessions
    await this.refreshTokensService.revokeAllSessions(user.id);
    
    return "Successfully logged out."
  }

}
