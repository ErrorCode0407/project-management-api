import { Inject, Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type jwtConfigType from '../config/jwt.config.js';
import type { ConfigType } from '@nestjs/config';
import jwtConfig from '../config/jwt.config.js';
import type { JwtPayload } from '../interfaces/jwt-payload.interface.js';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfigType>
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: String(jwtConfiguration.access_token_secret),
      issuer: jwtConfiguration.issuer,
      audience: jwtConfiguration.audience
    });
  }

  validate(payload: JwtPayload):JwtPayload{
    return {
      sub: payload.sub
    };
  }
}