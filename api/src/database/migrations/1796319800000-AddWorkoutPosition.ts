import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ordem das fichas de cada aluno. As que já existem ficam na ordem em que apareciam (mais nova
 * primeiro), para nada mudar de lugar para o aluno nem para a equipe.
 */
export class AddWorkoutPosition1796319800000 implements MigrationInterface {
  name = 'AddWorkoutPosition1796319800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workouts" ADD "position" smallint NOT NULL DEFAULT 0`);
    await queryRunner.query(
      `UPDATE "workouts" w SET "position" = ranked.position
       FROM (
         SELECT id, (row_number() OVER (PARTITION BY student_id ORDER BY created_at DESC, id) - 1)
           AS position
         FROM "workouts"
       ) ranked
       WHERE ranked.id = w.id`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workouts" DROP COLUMN "position"`);
  }
}
