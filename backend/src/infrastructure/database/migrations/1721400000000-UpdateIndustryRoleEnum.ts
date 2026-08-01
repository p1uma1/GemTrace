import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateIndustryRoleEnum1721400000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const roles = ["GEM_LAB", "JEWELLER", "TREATER", "WATCHMAKER"];
    for (const role of roles) {
      await queryRunner.query(`ALTER TYPE "industry_role_enum" ADD VALUE IF NOT EXISTS '${role}'`);
    }
  }

  public async down(_queryRunner: QueryRunner): Promise<void> {
    // Enum values cannot be removed in PostgreSQL without dropping/recreating the type
  }
}
