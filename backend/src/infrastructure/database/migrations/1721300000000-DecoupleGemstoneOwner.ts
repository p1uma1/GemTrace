import { MigrationInterface, QueryRunner } from "typeorm";

export class DecoupleGemstoneOwner1721300000000 implements MigrationInterface {
  name = "DecoupleGemstoneOwner1721300000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "gemstones" DROP CONSTRAINT IF EXISTS "FK_gemstones_owner"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "gemstones"
      ADD CONSTRAINT "FK_gemstones_owner" FOREIGN KEY ("owner_id") REFERENCES "participants"("id") ON DELETE CASCADE
    `);
  }
}