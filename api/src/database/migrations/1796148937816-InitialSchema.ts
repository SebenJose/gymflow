import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Schema inicial, gerado pelo `migration:generate` a partir das entidades. As instruções ficam
 * em listas (e não em chamadas soltas) para os métodos caberem no limite de tamanho do lint.
 */

const UP_STATEMENTS: readonly string[] = [
  // As chaves primárias usam uuid_generate_v4(). O TypeORM costuma instalar a extensão ao conectar,
  // mas a migration não depende disso. O down não a remove, porque outros objetos podem usá-la.
  `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`,
  `CREATE TYPE "public"."users_role_enum" AS ENUM('student', 'instructor', 'admin')`,
  `CREATE TABLE "users" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(120) NOT NULL, "email" character varying(254) NOT NULL, "password_hash" character varying NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'student', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
  `CREATE TABLE "classes" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(80) NOT NULL, "description" character varying(500), "instructor_id" uuid, "starts_at" TIMESTAMP WITH TIME ZONE NOT NULL, "duration_minutes" integer NOT NULL, "capacity" integer NOT NULL, "booked_count" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "chk_classes_booked_count" CHECK ("booked_count" >= 0 AND "booked_count" <= "capacity"), CONSTRAINT "PK_e207aa15404e9b2ce35910f9f7f" PRIMARY KEY ("id"))`,
  `CREATE TABLE "class_bookings" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "class_id" uuid NOT NULL, "student_id" uuid NOT NULL, "attended" boolean, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f7e9a0dc46cfa49284159436d19" PRIMARY KEY ("id"))`,
  `CREATE UNIQUE INDEX "uq_class_bookings_class_student" ON "class_bookings"  ("class_id", "student_id") `,
  `CREATE TABLE "plans" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(80) NOT NULL, "description" character varying(500), "monthly_price_cents" integer NOT NULL, "duration_months" integer NOT NULL, "is_active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_253d25dae4c94ee913bc5ec4850" UNIQUE ("name"), CONSTRAINT "PK_3720521a81c7c24fe9b7202ba61" PRIMARY KEY ("id"))`,
  `CREATE TYPE "public"."subscription_status" AS ENUM('active', 'suspended', 'cancelled')`,
  `CREATE TABLE "subscriptions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_id" uuid NOT NULL, "plan_id" uuid NOT NULL, "status" "public"."subscription_status" NOT NULL, "start_date" date NOT NULL, "end_date" date NOT NULL, "monthly_price_cents" integer NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_a87248d73155605cf782be9ee5e" PRIMARY KEY ("id"))`,
  `CREATE UNIQUE INDEX "uq_subscriptions_open_per_student" ON "subscriptions"  ("student_id") WHERE "status" IN ('active', 'suspended')`,
  `CREATE TYPE "public"."invoice_status" AS ENUM('pending', 'paid', 'cancelled')`,
  `CREATE TABLE "invoices" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "subscription_id" uuid NOT NULL, "due_date" date NOT NULL, "amount_cents" integer NOT NULL, "status" "public"."invoice_status" NOT NULL DEFAULT 'pending', "paid_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_668cef7c22a427fd822cc1be3ce" PRIMARY KEY ("id"))`,
  `CREATE TABLE "workouts" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_id" uuid NOT NULL, "instructor_id" uuid, "name" character varying(80) NOT NULL, "notes" character varying(500), "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_5b2319bf64a674d40237dbb1697" PRIMARY KEY ("id"))`,
  `CREATE TABLE "workout_exercises" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "workout_id" uuid NOT NULL, "position" integer NOT NULL, "name" character varying(80) NOT NULL, "sets" integer NOT NULL, "reps" integer NOT NULL, "load_kg" real, "rest_seconds" integer, "notes" character varying(200), CONSTRAINT "PK_377f9ead6fd69b29f0d0feb1028" PRIMARY KEY ("id"))`,
  `CREATE TABLE "exercise_completions" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_id" uuid NOT NULL, "workout_id" uuid, "exercise_id" uuid, "workout_name" character varying(80) NOT NULL, "exercise_name" character varying(80) NOT NULL, "sets" integer NOT NULL, "reps" integer NOT NULL, "load_kg" real, "completed_on" date NOT NULL, "completed_at" TIMESTAMP WITH TIME ZONE NOT NULL, CONSTRAINT "PK_3d0ea3452d8df8563e8f8a35300" PRIMARY KEY ("id"))`,
  `CREATE UNIQUE INDEX "uq_exercise_completions_exercise_day" ON "exercise_completions"  ("exercise_id", "completed_on") WHERE "exercise_id" IS NOT NULL`,
  `ALTER TABLE "classes" ADD CONSTRAINT "FK_d454f4606fdd87bc6267683b8bc" FOREIGN KEY ("instructor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
  `ALTER TABLE "class_bookings" ADD CONSTRAINT "FK_7c515bf82f852beec7d070f6b7d" FOREIGN KEY ("class_id") REFERENCES "classes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "class_bookings" ADD CONSTRAINT "FK_384383702763592290928603cbe" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_dee89f47ca621f441b655c282b4" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "subscriptions" ADD CONSTRAINT "FK_e45fca5d912c3a2fab512ac25dc" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
  `ALTER TABLE "invoices" ADD CONSTRAINT "FK_5152c0aa0f851d9b95972b442e0" FOREIGN KEY ("subscription_id") REFERENCES "subscriptions"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "workouts" ADD CONSTRAINT "FK_89831f278682031ad72a256cf57" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "workouts" ADD CONSTRAINT "FK_020cd67295bcd348658b9cfec44" FOREIGN KEY ("instructor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
  `ALTER TABLE "workout_exercises" ADD CONSTRAINT "FK_7e6040e931b008308aaddbb7d32" FOREIGN KEY ("workout_id") REFERENCES "workouts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "exercise_completions" ADD CONSTRAINT "FK_ad8d496da74ad8d02a427349799" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
  `ALTER TABLE "exercise_completions" ADD CONSTRAINT "FK_e8bbbea3f83f4a8f7b0ba9cab89" FOREIGN KEY ("workout_id") REFERENCES "workouts"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
  `ALTER TABLE "exercise_completions" ADD CONSTRAINT "FK_e7d3448a111825db29bbea4cbcf" FOREIGN KEY ("exercise_id") REFERENCES "workout_exercises"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
];

const DOWN_STATEMENTS: readonly string[] = [
  `ALTER TABLE "exercise_completions" DROP CONSTRAINT "FK_e7d3448a111825db29bbea4cbcf"`,
  `ALTER TABLE "exercise_completions" DROP CONSTRAINT "FK_e8bbbea3f83f4a8f7b0ba9cab89"`,
  `ALTER TABLE "exercise_completions" DROP CONSTRAINT "FK_ad8d496da74ad8d02a427349799"`,
  `ALTER TABLE "workout_exercises" DROP CONSTRAINT "FK_7e6040e931b008308aaddbb7d32"`,
  `ALTER TABLE "workouts" DROP CONSTRAINT "FK_020cd67295bcd348658b9cfec44"`,
  `ALTER TABLE "workouts" DROP CONSTRAINT "FK_89831f278682031ad72a256cf57"`,
  `ALTER TABLE "invoices" DROP CONSTRAINT "FK_5152c0aa0f851d9b95972b442e0"`,
  `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_e45fca5d912c3a2fab512ac25dc"`,
  `ALTER TABLE "subscriptions" DROP CONSTRAINT "FK_dee89f47ca621f441b655c282b4"`,
  `ALTER TABLE "class_bookings" DROP CONSTRAINT "FK_384383702763592290928603cbe"`,
  `ALTER TABLE "class_bookings" DROP CONSTRAINT "FK_7c515bf82f852beec7d070f6b7d"`,
  `ALTER TABLE "classes" DROP CONSTRAINT "FK_d454f4606fdd87bc6267683b8bc"`,
  `DROP INDEX "public"."uq_exercise_completions_exercise_day"`,
  `DROP TABLE "exercise_completions"`,
  `DROP TABLE "workout_exercises"`,
  `DROP TABLE "workouts"`,
  `DROP TABLE "invoices"`,
  `DROP TYPE "public"."invoice_status"`,
  `DROP INDEX "public"."uq_subscriptions_open_per_student"`,
  `DROP TABLE "subscriptions"`,
  `DROP TYPE "public"."subscription_status"`,
  `DROP TABLE "plans"`,
  `DROP INDEX "public"."uq_class_bookings_class_student"`,
  `DROP TABLE "class_bookings"`,
  `DROP TABLE "classes"`,
  `DROP TABLE "users"`,
  `DROP TYPE "public"."users_role_enum"`,
];

async function runInOrder(queryRunner: QueryRunner, statements: readonly string[]): Promise<void> {
  // Em sequência: cada instrução depende das anteriores (tipos antes das tabelas, tabelas antes das FKs).
  for (const statement of statements) {
    await queryRunner.query(statement);
  }
}

export class InitialSchema1796148937816 implements MigrationInterface {
  name = 'InitialSchema1796148937816';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await runInOrder(queryRunner, UP_STATEMENTS);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await runInOrder(queryRunner, DOWN_STATEMENTS);
  }
}
