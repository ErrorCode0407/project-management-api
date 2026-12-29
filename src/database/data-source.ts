import 'dotenv/config'
import { DataSource } from "typeorm";
import { UserEntity } from '../users/entities/user.entity.js';
import { CreateUsers1798117318189 } from './migrations/1798117318189-CreateUsers.js';
import { UpdateUsersColumns1798117647222 } from './migrations/1798117647222-UpdateUsersColumns.js';
import { RefreshTokenEntity } from '../refresh-tokens/entities/refresh-token.entity.js';
import { CreateRefreshTokensTable1798204303874 } from './migrations/1798204303874-CreateRefreshTokensTable.js';
import { WorkspaceEntity } from '../workspaces/entities/workspace.entity.js';
import { WorkspaceMemberEntity } from '../workspaces/entities/workspace-member.entity.js';
import { CreateWorkspacesAndWorkspaceMembers1798286273488 } from './migrations/1798286273488-CreateWorkspacesAndWorkspaceMembers.js';
import { UpdateWorkspaceMemberRoleDefault1798303426885 } from './migrations/1798303426885-UpdateWorkspaceMemberRoleDefault.js';
import { RestoreWorkspaceOwnerIndex1798352881098 } from './migrations/1798352881098-RestoreWorkspaceOwnerIndex.js';
import { ProjectEntity } from '../projects/entities/project.entity.js';
import { CreateProjectsTable1798459131079 } from './migrations/1798459131079-CreateProjectsTable.js';
import { AddCreatedByToProjects1798487325655 } from './migrations/1798487325655-AddCreatedByToProjects.js';
import { TaskEntity } from '../tasks/entities/task.entity.js';
import { CreateTasksTable1798576617265 } from './migrations/1798576617265-CreateTasksTable.js';


export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  entities: [
    UserEntity,
    RefreshTokenEntity,
    WorkspaceEntity,
    WorkspaceMemberEntity,
    ProjectEntity,
    TaskEntity
  ],
  migrations: [
    CreateUsers1798117318189,
    UpdateUsersColumns1798117647222,
    CreateRefreshTokensTable1798204303874,
    CreateWorkspacesAndWorkspaceMembers1798286273488,
    UpdateWorkspaceMemberRoleDefault1798303426885,
    RestoreWorkspaceOwnerIndex1798352881098,
    CreateProjectsTable1798459131079,
    AddCreatedByToProjects1798487325655,
    CreateTasksTable1798576617265
  ]
});