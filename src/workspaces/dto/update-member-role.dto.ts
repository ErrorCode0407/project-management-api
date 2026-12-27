import { IsIn, IsNotEmpty } from 'class-validator';
import { WorkspaceRole } from '../enums/workspace-role.enum.js';

export class UpdateMemberRoleDto {
  @IsIn([
    WorkspaceRole.ADMIN,
    WorkspaceRole.MEMBER,
    WorkspaceRole.VIEWER,
  ])
  @IsNotEmpty()
  role: WorkspaceRole;
}