import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Unidades da academia e a ligação N:N instrutor ↔ unidade. O schema foi gerado pelo
 * `migration:generate`; o bloco de dados foi acrescentado à mão.
 */
export class CreateUnits1796260000000 implements MigrationInterface {
  name = 'CreateUnits1796260000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "units" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(80) NOT NULL, "address" character varying(200), "is_active" boolean NOT NULL DEFAULT true, "is_default" boolean NOT NULL DEFAULT false, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "uq_units_name" UNIQUE ("name"), CONSTRAINT "chk_units_default_active" CHECK (NOT "is_default" OR "is_active"), CONSTRAINT "pk_units" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_units_default" ON "units"  ("is_default") WHERE "is_default" = true`,
    );
    await queryRunner.query(
      `CREATE TABLE "instructor_units" ("instructor_id" uuid NOT NULL, "unit_id" uuid NOT NULL, CONSTRAINT "pk_instructor_units" PRIMARY KEY ("instructor_id", "unit_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_instructor_units_unit" ON "instructor_units"  ("unit_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "instructor_units" ADD CONSTRAINT "fk_instructor_units_instructor" FOREIGN KEY ("instructor_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "instructor_units" ADD CONSTRAINT "fk_instructor_units_unit" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );

    // --- dados (manter ao regerar) ---
    // A academia que já existia vira a unidade padrão, e todos os instrutores passam a atuar nela.
    await queryRunner.query(
      `INSERT INTO "units" ("name", "is_default") VALUES ('Unidade Principal', true)`,
    );
    await queryRunner.query(
      `INSERT INTO "instructor_units" ("instructor_id", "unit_id") SELECT "users"."id", "units"."id" FROM "users" CROSS JOIN "units" WHERE "users"."role" = 'instructor' AND "units"."is_default" = true`,
    );
    // --- fim dos dados ---
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "instructor_units" DROP CONSTRAINT "fk_instructor_units_unit"`,
    );
    await queryRunner.query(
      `ALTER TABLE "instructor_units" DROP CONSTRAINT "fk_instructor_units_instructor"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_instructor_units_unit"`);
    await queryRunner.query(`DROP TABLE "instructor_units"`);
    await queryRunner.query(`DROP INDEX "public"."uq_units_default"`);
    await queryRunner.query(`DROP TABLE "units"`);
  }
}
