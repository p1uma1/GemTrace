import { MigrationInterface, QueryRunner } from "typeorm";

export class AddMarketplaceListingToGemstone1722600000000
  implements MigrationInterface
{
  name = "AddMarketplaceListingToGemstone1722600000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "is_listed" boolean NOT NULL DEFAULT false`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "price_amount" numeric(12,2)`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "price_currency" character varying DEFAULT 'USD'`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" ADD COLUMN IF NOT EXISTS "listed_at" TIMESTAMP`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "listed_at"`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "price_currency"`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "price_amount"`
    );
    await queryRunner.query(
      `ALTER TABLE "gemstones" DROP COLUMN IF EXISTS "is_listed"`
    );
  }
}
