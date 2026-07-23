import { MigrationInterface, QueryRunner } from "typeorm";

export class FixEvidenceDocuments1721200000000 implements MigrationInterface {
  name = "FixEvidenceDocuments1721200000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // The frontend's Step4Evidence form sends document types (NATIONAL_ID, PASSPORT,
    // BUSINESS_REGISTRATION, PROFESSIONAL_LICENSE, ROLE_EVIDENCE, ADDRESS_PROOF,
    // CERTIFICATION, OTHER) that don't match the original 3-value Postgres enum
    // (IDENTITY, ORGANIZATION_REGISTRATION, OTHER). Widen the column to free text
    // so it accepts whatever the form sends without another schema migration later.
    await queryRunner.query(`
      ALTER TABLE "evidence_documents"
      ALTER COLUMN "document_type" TYPE character varying
      USING "document_type"::text
    `);
    await queryRunner.query(`DROP TYPE IF EXISTS "document_type_enum"`);

    // The form also submits which industry role (Miner, Trader, etc.) each
    // document supports — there was previously no column to store it.
    await queryRunner.query(`
      ALTER TABLE "evidence_documents"
      ADD COLUMN "industry_role" character varying
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "evidence_documents" DROP COLUMN IF EXISTS "industry_role"`);

    await queryRunner.query(`
      CREATE TYPE "document_type_enum" AS ENUM ('IDENTITY','ORGANIZATION_REGISTRATION','OTHER')
    `);
    // Best-effort downgrade: anything outside the original 3 values collapses to OTHER
    await queryRunner.query(`
      ALTER TABLE "evidence_documents"
      ALTER COLUMN "document_type" TYPE "document_type_enum"
      USING (
        CASE WHEN "document_type" IN ('IDENTITY','ORGANIZATION_REGISTRATION','OTHER')
          THEN "document_type"::"document_type_enum"
          ELSE 'OTHER'::"document_type_enum"
        END
      )
    `);
  }
}
