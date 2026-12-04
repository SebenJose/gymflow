import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Matrícula encerrada pela troca de plano que criou esta (nula numa contratação). */
export class AddSubscriptionPrevious1796319600000 implements MigrationInterface {
  name = 'AddSubscriptionPrevious1796319600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" ADD "previous_subscription_id" uuid`);
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "fk_subscriptions_previous" FOREIGN KEY ("previous_subscription_id") REFERENCES "subscriptions"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subscriptions" DROP CONSTRAINT "fk_subscriptions_previous"`,
    );
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "previous_subscription_id"`);
  }
}
