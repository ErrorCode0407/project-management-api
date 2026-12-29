import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { TaskPriority } from "../enums/task-priority.enum.js";
import { TaskStatus } from "../enums/task-status.enum.js";
import { ProjectEntity, type ProjectEntity as ProjectEntityType } from "../../projects/entities/project.entity.js";
import { UserEntity, type UserEntity as UserEntityType } from "../../users/entities/user.entity.js";

@Entity('tasks')
export class TaskEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    type: 'varchar',
    length: 150,
    nullable: false,
  })
  title: string;

  @Column({
    type: 'text',
    nullable: true,
  })
  description: string | null;

  @Column({
    type: "enum",
    enum: TaskStatus,
    default: TaskStatus.TODO
  })
  status: TaskStatus;

  @Column({
    type: "enum",
    enum: TaskPriority,
    default: TaskPriority.MEDIUM
  })
  priority: TaskPriority;

  @ManyToOne(() => ProjectEntity, (project) => project.tasks, {onDelete: 'CASCADE'})
  @JoinColumn({ name: 'project_id' })
  project: ProjectEntityType;

  @ManyToOne(() => UserEntity, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assigned_to' })
  assigned_to: UserEntityType | null;

  @ManyToOne(() => UserEntity, { onDelete: 'RESTRICT' , nullable: false})
  @JoinColumn({ name: 'created_by' })
  created_by: UserEntityType;

  @CreateDateColumn({
    type: 'timestamptz'
  })
  created_at: Date;

  @UpdateDateColumn({
    type: 'timestamptz'
  })
  updated_at: Date;

  @Column({
    type: 'timestamptz',
    nullable: true
  })
  due_date: Date | null;
}