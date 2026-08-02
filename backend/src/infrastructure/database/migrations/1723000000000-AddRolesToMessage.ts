import { MigrationInterface, QueryRunner } from "typeorm";

export class AddRolesToMessage1723000000000 implements MigrationInterface {
  name = "AddRolesToMessage1723000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "sender_role" character varying`
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "receiver_role" character varying`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN IF EXISTS "receiver_role"`);
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN IF EXISTS "sender_role"`);
  }
}
