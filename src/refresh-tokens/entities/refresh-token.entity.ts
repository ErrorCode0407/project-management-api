import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { UserEntity, type UserEntity as UserEntityType } from "../../users/entities/user.entity.js";

@Entity('refresh_tokens')
export class RefreshTokenEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => UserEntity, (user) => user.refresh_tokens, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'user_id' })
  user: UserEntityType;

  @Column({
    type: 'varchar',
    length: 255
  })
  token_hash: string;

  @CreateDateColumn()
  created_at: Date;

  @Column({
    type: 'timestamptz',
    nullable: true
  })
  revoked_at: Date | null;

  @Column({
    type: 'timestamptz'
  })
  expires_at: Date;
}