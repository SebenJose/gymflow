import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Unidade da matrícula. O schema foi gerado pelo `migration:generate`; o preenchimento das
 * matrículas existentes foi acrescentado à mão (a coluna nasce nula e só depois vira NOT NULL).
 */
export class AddSubscriptionUnit1796260200000 implements MigrationInterface {
  name = 'AddSubscriptionUnit1796260200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" ADD "unit_id" uuid`);

    // --- dados (manter ao regerar) ---
    // As matrículas que já existiam ficam na unidade padrão, criada pela CreateUnits.
    await queryRunner.query(
      `UPDATE "subscriptions" SET "unit_id" = (SELECT "id" FROM "units" WHERE "is_default" = true)`,
    );
    // --- fim dos dados ---

    await queryRunner.query(`ALTER TABLE "subscriptions" ALTER COLUMN "unit_id" SET NOT NULL`);
    await queryRunner.query(
      `CREATE INDEX "idx_subscriptions_unit" ON "subscriptions"  ("unit_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "subscriptions" ADD CONSTRAINT "fk_subscriptions_unit" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP CONSTRAINT "fk_subscriptions_unit"`);
    await queryRunner.query(`DROP INDEX "public"."idx_subscriptions_unit"`);
    await queryRunner.query(`ALTER TABLE "subscriptions" DROP COLUMN "unit_id"`);
  }
}
