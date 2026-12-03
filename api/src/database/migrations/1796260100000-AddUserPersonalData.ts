import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Dados pessoais (telefone, nascimento, CPF único quando informado) e a meta mensal de treinos do
 * aluno. Tudo opcional: as contas existentes ficam com os campos nulos.
 */
export class AddUserPersonalData1796260100000 implements MigrationInterface {
  name = 'AddUserPersonalData1796260100000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" ADD "phone" character varying(11)`);
    await queryRunner.query(`ALTER TABLE "users" ADD "birth_date" date`);
    await queryRunner.query(`ALTER TABLE "users" ADD "cpf" character(11)`);
    await queryRunner.query(`ALTER TABLE "users" ADD "monthly_workout_goal" smallint`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_users_cpf" ON "users"  ("cpf") WHERE "cpf" IS NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "chk_users_monthly_goal" CHECK ("monthly_workout_goal" BETWEEN 1 AND 31)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "users" DROP CONSTRAINT "chk_users_monthly_goal"`);
    await queryRunner.query(`DROP INDEX "public"."uq_users_cpf"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "monthly_workout_goal"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "cpf"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "birth_date"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "phone"`);
  }
}
