import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Data de cancelamento da matrícula, para o resumo do admin contar as canceladas dos últimos
 * 30 dias. O schema foi gerado pelo `migration:generate`; o preenchimento foi acrescentado à mão.
 */
export class AddSubscriptionCancelledAt1796260300000 implements MigrationInterface {
  name = 'AddSubscriptionCancelledAt1796260300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD "cancelled_at" TIMESTAMP WITH TIME ZONE`,
    );

    // --- dados (manter ao regerar) ---
    // Para as já canceladas, a última alteração é a melhor estimativa (cancelada não muda mais).
    await queryRunner.query(
      `UPDATE "subscriptions" SET "cancelled_at" = "updated_at" WHERE "status" = 'cancelled'`,
    );
    // --- fim dos dados ---
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "cancelled_at"`);
  }
}
