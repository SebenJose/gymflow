import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePhysicalAssessments1796257158109 implements MigrationInterface {
  name = 'CreatePhysicalAssessments1796257158109';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "physical_assessments" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "student_id" uuid NOT NULL, "assessor_id" uuid, "assessed_on" date NOT NULL, "weight_kg" real NOT NULL, "body_fat_percent" real, "notes" character varying(500), "next_assessment_on" date, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_f75a6996a57b927827563859998" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "ix_physical_assessments_student_date" ON "physical_assessments"  ("student_id", "assessed_on") `,
    );
    await queryRunner.query(
      `ALTER TABLE "physical_assessments" ADD CONSTRAINT "FK_29d19b35cff12403d4838358bc0" FOREIGN KEY ("student_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "physical_assessments" ADD CONSTRAINT "FK_04868bf0f8ebe5261affab5035f" FOREIGN KEY ("assessor_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "physical_assessments" DROP CONSTRAINT "FK_04868bf0f8ebe5261affab5035f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "physical_assessments" DROP CONSTRAINT "FK_29d19b35cff12403d4838358bc0"`,
    );
    await queryRunner.query(`DROP INDEX "public"."ix_physical_assessments_student_date"`);
    await queryRunner.query(`DROP TABLE "physical_assessments"`);
  }
}
