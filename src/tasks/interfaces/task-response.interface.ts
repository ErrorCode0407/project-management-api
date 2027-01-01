import { TaskStatus } from "../enums/task-status.enum.js";
import { TaskPriority } from "../enums/task-priority.enum.js";

export interface TaskResponse {
  message?: string;
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  created_by: {
    id: string;
    username: string;
  };
  assigned_to: {
    id: string;
    username: string;
    email: string;
  } | null;
  due_date: Date | null;
  created_at: Date;
  updated_at:Date;
  project?: {
    id: string;
    name: string;
    created_by: string;
  };
  
}