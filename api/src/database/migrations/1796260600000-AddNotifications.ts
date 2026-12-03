import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Notificações do sino; o índice único parcial evita repetir lembretes de mensalidade. */

export class AddNotifications1796260600000 implements MigrationInterface {
  name = 'AddNotifications1796260600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."notification_type" AS ENUM('subscription_created', 'plan_changed_by_student', 'plan_cancelled_by_student', 'plan_changed_by_admin', 'status_changed', 'payment_registered', 'invoice_due_soon', 'invoice_late')`,
    );
    await queryRunner.query(
      `CREATE TABLE "notifications" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "recipient_id" uuid NOT NULL, "type" "public"."notification_type" NOT NULL, "title" character varying(120) NOT NULL, "body" character varying(300) NOT NULL, "link" character varying(200), "dedupe_key" character varying(80), "read_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "pk_notifications" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notifications_recipient_created" ON "notifications"  ("recipient_id", "created_at") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_notifications_recipient_key" ON "notifications"  ("recipient_id", "dedupe_key") WHERE "dedupe_key" IS NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "fk_notifications_recipient" FOREIGN KEY ("recipient_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "fk_notifications_recipient"`,
    );
    await queryRunner.query(`DROP INDEX "public"."uq_notifications_recipient_key"`);
    await queryRunner.query(`DROP INDEX "public"."idx_notifications_recipient_created"`);
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP TYPE "public"."notification_type"`);
  }
}
