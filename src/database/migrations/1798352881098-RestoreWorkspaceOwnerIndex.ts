import { MigrationInterface, QueryRunner } from "typeorm";

export class RestoreWorkspaceOwnerIndex1798352881098 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`CREATE UNIQUE INDEX "IDX_workspace_one_owner" ON "workspace_members" ("workspace_id") WHERE "role" = 'OWNER';`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
      await queryRunner.query(`DROP INDEX "IDX_workspace_one_owner";`);
    }

}
