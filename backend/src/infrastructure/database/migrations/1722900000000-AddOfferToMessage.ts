import { MigrationInterface, QueryRunner } from "typeorm";

export class AddOfferToMessage1722900000000 implements MigrationInterface {
  name = "AddOfferToMessage1722900000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "offer_amount" numeric(12,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "offer_currency" character varying DEFAULT 'USD'`
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD COLUMN IF NOT EXISTS "offer_status" character varying DEFAULT 'NONE'`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN IF EXISTS "offer_status"`);
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN IF EXISTS "offer_currency"`);
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN IF EXISTS "offer_amount"`);
  }
}
