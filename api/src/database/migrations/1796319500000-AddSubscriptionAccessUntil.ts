import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Último dia de acesso de quem cancelou o próprio plano (a véspera do próximo vencimento). */
export class AddSubscriptionAccessUntil1796319500000 implements MigrationInterface {
  name = 'AddSubscriptionAccessUntil1796319500000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" ADD "access_until" date`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "access_until"`);
  }
}
