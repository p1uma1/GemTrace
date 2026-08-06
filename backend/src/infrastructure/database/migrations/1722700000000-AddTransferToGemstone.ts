import { MigrationInterface, QueryRunner } from "typeorm";

export class AddTransferToGemstone1722700000000 implements MigrationInterface {
  name = "AddTransferToGemstone1722700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "pending_transfer_email" character varying`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "transfer_status" character varying DEFAULT 'NONE'`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "transfer_status"`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "pending_transfer_email"`
    );
  }
}
