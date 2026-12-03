import type { MigrationInterface, QueryRunner } from 'typeorm';

/*
 * Foto de perfil no Postgres: tabela própria (`user_avatars`, com a imagem em `bytea`) e a data da
 * troca em `users`, que diz se há foto sem carregar a imagem. Gerada pelo `migration:generate`.
 */
export class AddUserAvatar1796318488672 implements MigrationInterface {
  name = 'AddUserAvatar1796318488672';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."avatar_mime_type" AS ENUM('image/jpeg', 'image/png', 'image/webp')`,
    );
    await queryRunner.query(
      `CREATE TABLE "user_avatars" ("user_id" uuid NOT NULL, "mime_type" "public"."avatar_mime_type" NOT NULL, "content" bytea NOT NULL, CONSTRAINT "pk_user_avatars" PRIMARY KEY ("user_id"))`,
    );
    await queryRunner.query(`ALTER TABLE "users" ADD "avatar_updated_at" TIMESTAMP WITH TIME ZONE`);
    await queryRunner.query(
      `ALTER TABLE "user_avatars" ADD CONSTRAINT "fk_user_avatars_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "user_avatars" DROP CONSTRAINT "fk_user_avatars_user"`);
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "avatar_updated_at"`);
    await queryRunner.query(`DROP TABLE "user_avatars"`);
    await queryRunner.query(`DROP TYPE "public"."avatar_mime_type"`);
  }
}
