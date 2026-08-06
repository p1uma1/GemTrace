import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateMessageEntity1722800000000 implements MigrationInterface {
  name = "CreateMessageEntity1722800000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "gemstone_id" uuid,
        "sender_id" character varying NOT NULL,
        "sender_email" character varying,
        "sender_name" character varying,
        "receiver_id" character varying NOT NULL,
        "receiver_email" character varying,
        "content" text NOT NULL,
        "status" character varying NOT NULL DEFAULT 'UNREAD',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_messages_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "messages"
      ADD CONSTRAINT "FK_messages_gemstone_id"
      FOREIGN KEY ("gemstone_id") REFERENCES "gemstones"("id") ON DELETE SET NULL ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT IF EXISTS "FK_messages_gemstone_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "messages"`);
  }
}
