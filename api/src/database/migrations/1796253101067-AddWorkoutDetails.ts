import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWorkoutDetails1796253101067 implements MigrationInterface {
  name = 'AddWorkoutDetails1796253101067';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workouts" ADD "focus" character varying(80)`);
    await queryRunner.query(
      `CREATE TYPE "public"."workout_goal" AS ENUM('hypertrophy', 'strength', 'weight_loss', 'endurance', 'conditioning')`,
    );
    await queryRunner.query(`ALTER TABLE "workouts" ADD "goal" "public"."workout_goal"`);
    await queryRunner.query(`ALTER TABLE "workouts" ADD "weekly_frequency" smallint`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "workouts" DROP COLUMN "weekly_frequency"`);
    await queryRunner.query(`ALTER TABLE "workouts" DROP COLUMN "goal"`);
    await queryRunner.query(`DROP TYPE "public"."workout_goal"`);
    await queryRunner.query(`ALTER TABLE "workouts" DROP COLUMN "focus"`);
  }
}
