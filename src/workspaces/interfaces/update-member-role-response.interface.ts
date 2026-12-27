import { WorkspaceRole } from "../enums/workspace-role.enum.js";

export interface UpdateMemberRoleResponse {
  message: string;
  member: {
    id: string;
    username: string;
    email: string;
    role: WorkspaceRole;
  }
}