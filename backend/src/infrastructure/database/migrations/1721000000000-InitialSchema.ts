import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1721000000000 implements MigrationInterface {
  name = "InitialSchema1721000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enums
    await queryRunner.query(`
      CREATE TYPE "account_status_enum" AS ENUM (
        'EMAIL_VERIFICATION_PENDING','PROFILE_INCOMPLETE','REVIEW_PENDING',
        'MORE_INFORMATION_REQUIRED','APPROVED','REJECTED','SUSPENDED','REVOKED'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "account_type_enum" AS ENUM ('INDIVIDUAL','ORGANIZATION')
    `);
    await queryRunner.query(`
      CREATE TYPE "role_request_status_enum" AS ENUM ('REQUESTED','APPROVED','REJECTED','REVOKED')
    `);
    await queryRunner.query(`
      CREATE TYPE "industry_role_enum" AS ENUM (
        'MINER','TRADER','TRANSPORTER','CUTTER','LAB','AUDITOR','MANUFACTURER','RETAILER'
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "blockchain_type_enum" AS ENUM ('ETHEREUM','CARDANO','APTOS')
    `);
    await queryRunner.query(`
      CREATE TYPE "verification_status_enum" AS ENUM ('UNVERIFIED','VERIFIED','REJECTED')
    `);
    await queryRunner.query(`
      CREATE TYPE "organization_status_enum" AS ENUM ('ACTIVE','SUSPENDED','INACTIVE')
    `);
    await queryRunner.query(`
      CREATE TYPE "membership_status_enum" AS ENUM ('ACTIVE','INACTIVE')
    `);
    await queryRunner.query(`
      CREATE TYPE "document_type_enum" AS ENUM ('IDENTITY','ORGANIZATION_REGISTRATION','OTHER')
    `);

    // Participants
    await queryRunner.query(`
      CREATE TABLE "participants" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "keycloak_user_id" character varying NOT NULL,
        "participant_code" character varying NOT NULL,
        "account_type" "account_type_enum" NOT NULL,
        "first_name" character varying NOT NULL,
        "last_name" character varying NOT NULL,
        "email" character varying NOT NULL,
        "phone" character varying,
        "country" character varying,
        "account_status" "account_status_enum" NOT NULL DEFAULT 'EMAIL_VERIFICATION_PENDING',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_participants_keycloak_user_id" UNIQUE ("keycloak_user_id"),
        CONSTRAINT "UQ_participants_participant_code" UNIQUE ("participant_code"),
        CONSTRAINT "UQ_participants_email" UNIQUE ("email"),
        CONSTRAINT "PK_participants" PRIMARY KEY ("id")
      )
    `);

    // Organizations
    await queryRunner.query(`
      CREATE TABLE "organizations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "organization_code" character varying NOT NULL,
        "name" character varying NOT NULL,
        "registration_number" character varying,
        "country" character varying,
        "organization_type" character varying,
        "verification_status" "verification_status_enum" NOT NULL DEFAULT 'UNVERIFIED',
        "status" "organization_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_organizations_code" UNIQUE ("organization_code"),
        CONSTRAINT "UQ_organizations_reg_number" UNIQUE ("registration_number"),
        CONSTRAINT "PK_organizations" PRIMARY KEY ("id")
      )
    `);

    // Organization members
    await queryRunner.query(`
      CREATE TABLE "organization_members" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "organization_id" uuid NOT NULL,
        "participant_id" uuid NOT NULL,
        "membership_role" character varying,
        "status" "membership_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "joined_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_organization_members" PRIMARY KEY ("id"),
        CONSTRAINT "FK_org_members_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_org_members_participant" FOREIGN KEY ("participant_id") REFERENCES "participants"("id") ON DELETE CASCADE
      )
    `);

    // Role requests
    await queryRunner.query(`
      CREATE TABLE "participant_role_requests" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "participant_id" uuid NOT NULL,
        "organization_id" uuid,
        "requested_role" "industry_role_enum" NOT NULL,
        "status" "role_request_status_enum" NOT NULL DEFAULT 'REQUESTED',
        "requested_at" TIMESTAMP NOT NULL DEFAULT now(),
        "reviewed_at" TIMESTAMP,
        "reviewed_by" character varying,
        "review_comment" text,
        CONSTRAINT "PK_role_requests" PRIMARY KEY ("id"),
        CONSTRAINT "FK_role_requests_participant" FOREIGN KEY ("participant_id") REFERENCES "participants"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_role_requests_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE SET NULL
      )
    `);

    // Evidence documents
    await queryRunner.query(`
      CREATE TABLE "evidence_documents" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "owner_type" character varying NOT NULL,
        "owner_id" uuid NOT NULL,
        "document_type" "document_type_enum" NOT NULL,
        "original_file_name" character varying NOT NULL,
        "storage_key" character varying NOT NULL,
        "file_hash" character varying,
        "verification_status" "verification_status_enum" NOT NULL DEFAULT 'UNVERIFIED',
        "uploaded_by" uuid NOT NULL,
        "uploaded_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_evidence_documents" PRIMARY KEY ("id")
      )
    `);

    // Blockchain identities (placeholder)
    await queryRunner.query(`
      CREATE TABLE "blockchain_identities" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "participant_id" uuid,
        "organization_id" uuid,
        "blockchain_type" "blockchain_type_enum" NOT NULL,
        "wallet_address" character varying,
        "status" character varying NOT NULL DEFAULT 'PENDING',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_blockchain_identities" PRIMARY KEY ("id"),
        CONSTRAINT "FK_blockchain_participant" FOREIGN KEY ("participant_id") REFERENCES "participants"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_blockchain_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )
    `);

    // Enable uuid-ossp extension
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "blockchain_identities"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "evidence_documents"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "participant_role_requests"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "organization_members"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "organizations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "participants"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "document_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "membership_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "organization_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "verification_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "blockchain_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "industry_role_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "role_request_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "account_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "account_status_enum"`);
  }
}
