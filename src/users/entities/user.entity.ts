import { Column, CreateDateColumn, DeleteDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { RefreshTokenEntity, type RefreshTokenEntity as RefreshTokenEntityType } from "../../refresh-tokens/entities/refresh-token.entity.js";
import { WorkspaceMemberEntity, type WorkspaceMemberEntity as WorkspaceMemberEntityType } from "../../workspaces/entities/workspace-member.entity.js";

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 40,
    unique: true,
    nullable: false,
  })
  username: string;

  @Column({
    type: 'varchar',
    unique: true,
    nullable: false,
    length: 254
  })
  email: string;

  @Column({
    type: 'varchar',
    nullable: false,
    select: false,
    length: 255
  })
  password_hash: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => RefreshTokenEntity, (refreshToken) => refreshToken.user)
  refresh_tokens: RefreshTokenEntityType[];

  @OneToMany(() => WorkspaceMemberEntity, (workspaceMember) => workspaceMember.user)
  workspace_members: WorkspaceMemberEntityType[];

  @DeleteDateColumn({
    type: 'timestamptz',
    nullable: true
  })
  deleted_at: Date | null;
}