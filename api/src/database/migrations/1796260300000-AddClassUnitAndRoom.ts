import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Unidade e sala da aula. O schema foi gerado pelo `migration:generate`; o preenchimento das
 * aulas existentes foi acrescentado à mão (a coluna nasce nula e só depois vira NOT NULL).
 */
export class AddClassUnitAndRoom1796260300000 implements MigrationInterface {
  name = 'AddClassUnitAndRoom1796260300000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "classes" ADD "unit_id" uuid`);
    await queryRunner.query(`ALTER TABLE "classes" ADD "room" character varying(40)`);

    // --- dados (manter ao regerar) ---
    // As aulas que já existiam ficam na unidade padrão, criada pela CreateUnits.
    await queryRunner.query(
      `UPDATE "classes" SET "unit_id" = (SELECT "id" FROM "units" WHERE "is_default" = true)`,
    );
    // --- fim dos dados ---

    await queryRunner.query(`ALTER TABLE "classes" ALTER COLUMN "unit_id" SET NOT NULL`);
    await queryRunner.query(`CREATE INDEX "idx_classes_unit" ON "classes"  ("unit_id") `);
    await queryRunner.query(
      `ALTER TABLE "classes" ADD CONSTRAINT "fk_classes_unit" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "classes" DROP CONSTRAINT "fk_classes_unit"`);
    await queryRunner.query(`DROP INDEX "public"."idx_classes_unit"`);
    await queryRunner.query(`ALTER TABLE "classes" DROP COLUMN "room"`);
    await queryRunner.query(`ALTER TABLE "classes" DROP COLUMN "unit_id"`);
  }
}
