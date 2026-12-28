import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { WorkspaceMemberEntity, type WorkspaceMemberEntity as WorkspaceMemberEntityType } from "./workspace-member.entity.js";
import { ProjectEntity, type ProjectEntity as ProjectEntityType } from "../../projects/entities/project.entity.js";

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

  @OneToMany(() => ProjectEntity, (project) => project.workspace)
  projects: ProjectEntityType[];
}