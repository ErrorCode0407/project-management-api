import { Module } from '@nestjs/common';
import { RefreshTokensService } from './refresh-tokens.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RefreshTokenEntity } from './entities/refresh-token.entity.js';

@Module({
  providers: [RefreshTokensService],
  imports: [
    TypeOrmModule.forFeature([RefreshTokenEntity])
  ],
  exports: [RefreshTokensService]
})
export class RefreshTokensModule {}
