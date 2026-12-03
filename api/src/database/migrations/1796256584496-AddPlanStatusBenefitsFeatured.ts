import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddPlanStatusBenefitsFeatured1796256584496 implements MigrationInterface {
  name = 'AddPlanStatusBenefitsFeatured1796256584496';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."plan_status" AS ENUM('draft', 'active', 'inactive')`,
    );
    await queryRunner.query(
      `ALTER TABLE "plans" ADD "status" "public"."plan_status" NOT NULL DEFAULT 'active'`,
    );
    // Ajustado à mão: o generate só apagava a coluna; o plano desativado vira `inactive`.
    await queryRunner.query(`UPDATE "plans" SET "status" = 'inactive' WHERE NOT "is_active"`);
    await queryRunner.query(`ALTER TABLE "plans" DROP COLUMN "is_active"`);
    await queryRunner.query(
      `ALTER TABLE "plans" ADD "benefits" character varying(80) array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(`ALTER TABLE "plans" ADD "is_featured" boolean NOT NULL DEFAULT false`);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_plans_featured" ON "plans"  ("is_featured") WHERE "is_featured"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Ajustado à mão: só o plano ativo volta como ativo; rascunho e inativo voltam desativados.
    await queryRunner.query(`ALTER TABLE "plans" ADD "is_active" boolean NOT NULL DEFAULT true`);
    await queryRunner.query(`UPDATE "plans" SET "is_active" = ("status" = 'active')`);
    await queryRunner.query(`DROP INDEX "public"."uq_plans_featured"`);
    await queryRunner.query(`ALTER TABLE "plans" DROP COLUMN "is_featured"`);
    await queryRunner.query(`ALTER TABLE "plans" DROP COLUMN "benefits"`);
    await queryRunner.query(`ALTER TABLE "plans" DROP COLUMN "status"`);
    await queryRunner.query(`DROP TYPE "public"."plan_status"`);
  }
}
