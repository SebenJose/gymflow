import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddWorkoutSessions1796255575376 implements MigrationInterface {
  name = 'AddWorkoutSessions1796255575376';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "workout_sessions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_id" uuid NOT NULL, "workout_id" uuid, "workout_name" character varying(80) NOT NULL, "started_at" TIMESTAMP WITH TIME ZONE NOT NULL, "paused_at" TIMESTAMP WITH TIME ZONE, "paused_seconds" integer NOT NULL DEFAULT '0', "finished_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_eea00e05dc78d40b55a588c9f57" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_workout_sessions_open_per_student" ON "workout_sessions"  ("student_id") WHERE "finished_at" IS NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "workout_sessions" ADD CONSTRAINT "FK_038bd7e9474c16355c68d100cf4" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "workout_sessions" ADD CONSTRAINT "FK_ca4444afbf07a9247abb5caca59" FOREIGN KEY ("workout_id") REFERENCES "workouts"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "workout_sessions" DROP CONSTRAINT "FK_ca4444afbf07a9247abb5caca59"`,
    );
    await queryRunner.query(
      `ALTER TABLE "workout_sessions" DROP CONSTRAINT "FK_038bd7e9474c16355c68d100cf4"`,
    );
    await queryRunner.query(`DROP INDEX "public"."uq_workout_sessions_open_per_student"`);
    await queryRunner.query(`DROP TABLE "workout_sessions"`);
  }
}
