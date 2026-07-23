import { MigrationInterface, QueryRunner } from "typeorm";

export class AddGemstones1721100000000 implements MigrationInterface {
  name = "AddGemstones1721100000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TYPE "weight_unit_enum" AS ENUM ('CT','GRAM')
    `);

    await queryRunner.query(`
      CREATE TABLE "gemstones" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "gemstone_code" character varying NOT NULL,
        "owner_id" uuid NOT NULL,

        "stone_reference_number" character varying NOT NULL,
        "image_file_name" character varying,
        "weight" numeric(10,2) NOT NULL,
        "weight_unit" "weight_unit_enum" NOT NULL DEFAULT 'CT',
        "shape" character varying NOT NULL,
        "height" numeric(10,2),
        "length" numeric(10,2),
        "width" numeric(10,2),
        "colour" character varying NOT NULL,
        "gem_species" character varying NOT NULL,
        "transparency" character varying,
        "name_of_mine" character varying,
        "location_of_mine" character varying,
        "mining_organization" character varying,
        "treatment" character varying,
        "description" text,

        "lab_report_file_name" character varying,
        "lab_report_id" character varying,
        "lab_gem_species" character varying,
        "lab_surface_condition" character varying,
        "lab_colours" character varying,
        "lab_condition" character varying,
        "lab_treatment_identified" character varying,
        "lab_comments" text,
        "lab_origin_country" character varying,
        "lab_microscopic_description" text,

        "csr_file_name" character varying,
        "partner_organization" character varying,
        "story" text,
        "organization_information" text,
        "organization_url" character varying,
        "other_url" character varying,
        "certification" character varying,

        "tracer_used" boolean NOT NULL DEFAULT false,
        "tracer_type" character varying,
        "tracer_reference_number" character varying,
        "mining_period" character varying,

        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),

        CONSTRAINT "UQ_gemstones_code" UNIQUE ("gemstone_code"),
        CONSTRAINT "PK_gemstones" PRIMARY KEY ("id"),
        CONSTRAINT "FK_gemstones_owner" FOREIGN KEY ("owner_id") REFERENCES "participants"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "gemstones"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "weight_unit_enum"`);
  }
}
