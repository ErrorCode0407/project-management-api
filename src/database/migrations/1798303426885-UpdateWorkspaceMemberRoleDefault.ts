import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateWorkspaceMemberRoleDefault1798303426885 implements MigrationInterface {
    name = 'UpdateWorkspaceMemberRoleDefault1798303426885'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_workspace_one_owner"`);
        await queryRunner.query(`ALTER TABLE "workspace_members" ALTER COLUMN "role" SET DEFAULT 'MEMBER'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "workspace_members" ALTER COLUMN "role" SET DEFAULT 'VIEWER'`);
        await queryRunner.query(`CREATE UNIQUE INDEX "IDX_workspace_one_owner" ON "workspace_members" USING btree ("workspace_id") WHERE (role = 'OWNER'::workspace_members_role_enum)`);
    }

}
