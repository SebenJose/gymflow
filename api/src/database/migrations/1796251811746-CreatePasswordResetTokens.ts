import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePasswordResetTokens1796251811746 implements MigrationInterface {
  name = 'CreatePasswordResetTokens1796251811746';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "password_reset_tokens" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "user_id" uuid NOT NULL, "token_hash" character(64) NOT NULL, "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL, "used_at" TIMESTAMP WITH TIME ZONE, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "pk_password_reset_tokens" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(`CREATE INDEX "idx_prt_user" ON "password_reset_tokens"  ("user_id") `);
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_password_reset_tokens_token_hash" ON "password_reset_tokens"  ("token_hash") `,
    );
    await queryRunner.query(
      `ALTER TABLE "users" ADD "sessions_valid_after" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "fk_password_reset_tokens_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "password_reset_tokens" DROP CONSTRAINT "fk_password_reset_tokens_user"`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "sessions_valid_after"`);
    await queryRunner.query(`DROP INDEX "public"."uq_password_reset_tokens_token_hash"`);
    await queryRunner.query(`DROP INDEX "public"."idx_prt_user"`);
    await queryRunner.query(`DROP TABLE "password_reset_tokens"`);
  }
}
