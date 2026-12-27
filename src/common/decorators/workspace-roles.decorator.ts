import { SetMetadata } from '@nestjs/common';
import { WorkspaceRole } from '../../workspaces/enums/workspace-role.enum.js';

export const WORKSPACE_ROLES_KEY = 'workspace_roles';

export const WorkspaceRoles = (...roles: WorkspaceRole[]) => {
  return SetMetadata(WORKSPACE_ROLES_KEY, roles);
};