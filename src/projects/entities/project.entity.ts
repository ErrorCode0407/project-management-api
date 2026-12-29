import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { WorkspaceEntity, type WorkspaceEntity as WorkspaceEntityType } from "../../workspaces/entities/workspace.entity.js";
import { UserEntity, type UserEntity as UserEntityType  } from "../../users/entities/user.entity.js";
import { TaskEntity,type TaskEntity as TaskEntityType } from "../../tasks/entities/task.entity.js";

@Entity('projects')
export class ProjectEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 100,
    nullable: false,
  })
  name: string;

  @Column({
    type: 'varchar',
    nullable: true,
    length: 254
  })
  description: string | null;

  @ManyToOne(() => WorkspaceEntity, (workspace) => workspace.projects, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'workspace_id' })
  workspace: WorkspaceEntityType;

  @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT', nullable: false })
  @JoinColumn({ name: 'created_by' })
  created_by: UserEntityType;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => TaskEntity, (task) => task.project)
  tasks: TaskEntityType[];
}