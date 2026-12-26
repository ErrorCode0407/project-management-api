import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique, UpdateDateColumn } from "typeorm";
import { UserEntity, type UserEntity as UserEntityType } from "../../users/entities/user.entity.js";
import { WorkspaceRole } from "../enums/workspace-role.enum.js";
import { WorkspaceEntity, type WorkspaceEntity as WorkspaceEntityType } from "./workspace.entity.js";

@Unique(['workspace', 'user'])
@Entity('workspace_members')
export class WorkspaceMemberEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WorkspaceEntity, (workspace) => workspace.members, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'workspace_id' })
  workspace: WorkspaceEntityType;

  @ManyToOne(() => UserEntity, (user) => user.workspace_members, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'user_id' })
  user: UserEntityType;

  @Column({
    type: "enum",
    enum: WorkspaceRole,
    default: WorkspaceRole.VIEWER
  })
  role: WorkspaceRole;

  @CreateDateColumn()
  joined_at: Date;
}