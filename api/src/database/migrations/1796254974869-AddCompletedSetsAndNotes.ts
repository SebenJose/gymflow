import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCompletedSetsAndNotes1796254974869 implements MigrationInterface {
  name = 'AddCompletedSetsAndNotes1796254974869';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "completed_sets" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "completion_id" uuid NOT NULL, "set_number" smallint NOT NULL, "reps" integer NOT NULL, "load_kg" real, CONSTRAINT "uq_completed_sets_completion_number" UNIQUE ("completion_id", "set_number"), CONSTRAINT "PK_a0f728d9c1f8260d9d4bb58155c" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "exercise_completions" ADD "notes" character varying(200)`,
    );
    await queryRunner.query(
      `ALTER TABLE "completed_sets" ADD CONSTRAINT "FK_7476a7be017e8c76ef288c57537" FOREIGN KEY ("completion_id") REFERENCES "exercise_completions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "completed_sets" DROP CONSTRAINT "FK_7476a7be017e8c76ef288c57537"`,
    );
    await queryRunner.query(`ALTER TABLE "exercise_completions" DROP COLUMN "notes"`);
    await queryRunner.query(`DROP TABLE "completed_sets"`);
  }
}
