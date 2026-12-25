import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector){
    super()
  }
  canActivate(context: ExecutionContext){
    // check if route is public or private
    const isPublic = this.reflector.getAllAndOverride(
      'isPublic',
      [context.getHandler(), context.getClass()]
    );

    // if route is public
    if (isPublic) return true;
    
    return super.canActivate(context);
  }
}