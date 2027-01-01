import { IsDateString, IsEnum, IsNotEmpty, IsOptional, IsString, IsUUID, MaxLength, MinLength } from "class-validator";
import { TaskStatus } from "../enums/task-status.enum.js";
import { TaskPriority } from "../enums/task-priority.enum.js";

export class CreateTaskDto{
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(150)
  title: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MinLength(5)
  description: string | null;
  
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @IsOptional()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @IsOptional()
  @IsUUID()
  assigned_to: string | null;

  @IsOptional()
  @IsDateString()
  due_date: string | null;
}