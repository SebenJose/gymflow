import type { MigrationInterface, QueryRunner } from 'typeorm';

/** Situação da conta: o admin desativa usuários. Contas existentes continuam ativas (default). */
export class AddUserIsActive1796231636298 implements MigrationInterface {
  name = 'AddUserIsActive1796231636298';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "is_active" boolean NOT NULL DEFAULT true`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "is_active"`);
  }
}
