import 'dotenv/config'
import { DataSource } from "typeorm";
import { UserEntity } from '../users/entities/user.entity.js';
import { CreateUsers1798117318189 } from './migrations/1798117318189-CreateUsers.js';
import { UpdateUsersColumns1798117647222 } from './migrations/1798117647222-UpdateUsersColumns.js';
import { RefreshTokenEntity } from '../refresh-tokens/entities/refresh-token.entity.js';
import { CreateRefreshTokensTable1798204303874 } from './migrations/1798204303874-CreateRefreshTokensTable.js';


export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  entities: [UserEntity, RefreshTokenEntity],
  migrations: [
    CreateUsers1798117318189,
    UpdateUsersColumns1798117647222,
    CreateRefreshTokensTable1798204303874
  ]
});