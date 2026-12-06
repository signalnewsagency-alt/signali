import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/** „ახლავე / დაგეგმვა“. მომავალი თარიღის მქონე არსებული სტატიები „დაგეგმვაზე“ გადადის. */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_articles_publish_mode" AS ENUM('now', 'scheduled');
  CREATE TYPE "public"."enum__articles_v_version_publish_mode" AS ENUM('now', 'scheduled');
  ALTER TABLE "articles" ADD COLUMN "publish_mode" "enum_articles_publish_mode" DEFAULT 'now';
  ALTER TABLE "_articles_v" ADD COLUMN "version_publish_mode" "enum__articles_v_version_publish_mode" DEFAULT 'now';
  UPDATE "articles" SET "publish_mode" = 'scheduled' WHERE "published_at" > now();
  UPDATE "_articles_v" SET "version_publish_mode" = 'scheduled' WHERE "version_published_at" > now();`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "articles" DROP COLUMN "publish_mode";
  ALTER TABLE "_articles_v" DROP COLUMN "version_publish_mode";
  DROP TYPE "public"."enum_articles_publish_mode";
  DROP TYPE "public"."enum__articles_v_version_publish_mode";`)
}
