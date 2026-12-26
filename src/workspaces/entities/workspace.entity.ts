import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { WorkspaceMemberEntity, type WorkspaceMemberEntity as WorkspaceMemberEntityType } from "./workspace-member.entity.js";

@Entity('workspaces')
export class WorkspaceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  name: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => WorkspaceMemberEntity, (workspaceMember) => workspaceMember.workspace)
  members: WorkspaceMemberEntityType[];
}