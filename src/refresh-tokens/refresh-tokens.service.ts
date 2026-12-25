import { Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshTokenEntity, type RefreshTokenEntity as RefreshTokenEntityType } from './entities/refresh-token.entity.js';
import { IsNull, MoreThan, type Repository } from 'typeorm';
import type { UserEntity } from '../users/entities/user.entity.js';
import { EntityManager } from 'typeorm';

@Injectable()
export class RefreshTokensService {
  constructor(
    @InjectRepository(RefreshTokenEntity)
    private refreshTokenRepository: Repository<RefreshTokenEntityType>,

    private readonly entityManager: EntityManager
  ){};

  async createRefreshToken(user: UserEntity, token_hash: string, expires_at: Date){
    try {
      const create = this.refreshTokenRepository.create({
        user,
        token_hash,
        expires_at
      });
      return await this.refreshTokenRepository.save(create);
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('An unexpected error occurred.');
    };
  };
  
  async findActiveSessions(userId: string){
    return await this.refreshTokenRepository.find({
      where: {
        user: {id: userId},
        revoked_at: IsNull(),
        expires_at: MoreThan(new Date())
      }
    });
  };

  async rotateRefreshToken(
    user: UserEntity,
    oldSession: RefreshTokenEntityType,
    new_token_hash: string,
    new_expires_at: Date
  ){
    await this.entityManager.transaction(async (entityManager) => {
      // revoke old session
      const result = await entityManager.update(RefreshTokenEntity, {
        id: oldSession.id,
        revoked_at: IsNull(),
        expires_at: MoreThan(new Date())
      },{
        revoked_at: new Date()
      });
      if (result.affected !== 1) throw new UnauthorizedException();
      
      // save new seesion
      const new_refresh_token = entityManager.create(RefreshTokenEntity, {
        user,
        token_hash: new_token_hash,
        expires_at: new_expires_at
      });

      await entityManager.save(new_refresh_token);
    })
  }

  async revokeToken(activeSession: RefreshTokenEntityType){
    const result = await this.refreshTokenRepository.update({
      id: activeSession.id,
      revoked_at: IsNull(),
      expires_at: MoreThan(new Date())
    },{
      revoked_at: new Date()
    });
    if (result.affected !== 1) throw new UnauthorizedException();
  }

  async revokeAllSessions(userId: string):Promise<void>{
    await this.refreshTokenRepository.update({
      user: {id: userId},
      revoked_at: IsNull(),
      expires_at: MoreThan(new Date())
    },{
      revoked_at: new Date()
    });
  }
}
