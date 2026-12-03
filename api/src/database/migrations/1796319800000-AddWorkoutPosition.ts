import type { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Ordem das fichas de cada aluno. As que já existem são numeradas da mais antiga para a mais nova,
 * a mesma regra das fichas criadas depois (entram no fim): Treino A antes do B.
 */
export class AddWorkoutPosition1796319800000 implements MigrationInterface {
  name = 'AddWorkoutPosition1796319800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workouts" ADD "position" smallint NOT NULL DEFAULT 0`);
    await queryRunner.query(
      `UPDATE "workouts" w SET "position" = ranked.position
       FROM (
         SELECT id, (row_number() OVER (PARTITION BY student_id ORDER BY created_at, id) - 1)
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
