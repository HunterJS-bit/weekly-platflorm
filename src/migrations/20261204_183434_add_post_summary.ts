import { MigrateDownArgs, MigrateUpArgs, sql } from '@payloadcms/db-postgres'

/**
 * Adds the optional "Kratka verzija" (short version) box to posts: an optional
 * intro `text` column plus a `points` array of bullets. Also adds the author
 * `bio` column to the denormalised `populatedAuthors` array.
 *
 * Written as an idempotent delta because earlier hand-authored migrations did
 * not record schema snapshots, so `migrate:create` re-emits their changes.
 */
export async function up({ db, payload: _payload, req: _req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "posts_summary_points" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" varchar PRIMARY KEY NOT NULL,
      "point" varchar
    );

    CREATE TABLE IF NOT EXISTS "_posts_v_version_summary_points" (
      "_order" integer NOT NULL,
      "_parent_id" integer NOT NULL,
      "id" serial PRIMARY KEY NOT NULL,
      "point" varchar,
      "_uuid" varchar
    );

    ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "summary_text" varchar;
    ALTER TABLE "_posts_v" ADD COLUMN IF NOT EXISTS "version_summary_text" varchar;
    ALTER TABLE "posts_populated_authors" ADD COLUMN IF NOT EXISTS "bio" varchar;
    ALTER TABLE "_posts_v_version_populated_authors" ADD COLUMN IF NOT EXISTS "bio" varchar;

    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'posts_summary_points_parent_id_fk') THEN
        ALTER TABLE "posts_summary_points" ADD CONSTRAINT "posts_summary_points_parent_id_fk"
          FOREIGN KEY ("_parent_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
    END $$;

    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '_posts_v_version_summary_points_parent_id_fk') THEN
        ALTER TABLE "_posts_v_version_summary_points" ADD CONSTRAINT "_posts_v_version_summary_points_parent_id_fk"
          FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
      END IF;
    END $$;

    CREATE INDEX IF NOT EXISTS "posts_summary_points_order_idx" ON "posts_summary_points" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "posts_summary_points_parent_id_idx" ON "posts_summary_points" USING btree ("_parent_id");
    CREATE INDEX IF NOT EXISTS "_posts_v_version_summary_points_order_idx" ON "_posts_v_version_summary_points" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "_posts_v_version_summary_points_parent_id_idx" ON "_posts_v_version_summary_points" USING btree ("_parent_id");
  `)
}

export async function down({ db, payload: _payload, req: _req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "posts_summary_points" DISABLE ROW LEVEL SECURITY;
    ALTER TABLE "_posts_v_version_summary_points" DISABLE ROW LEVEL SECURITY;
    DROP TABLE IF EXISTS "posts_summary_points" CASCADE;
    DROP TABLE IF EXISTS "_posts_v_version_summary_points" CASCADE;
    ALTER TABLE "posts" DROP COLUMN IF EXISTS "summary_text";
    ALTER TABLE "_posts_v" DROP COLUMN IF EXISTS "version_summary_text";
    ALTER TABLE "posts_populated_authors" DROP COLUMN IF EXISTS "bio";
    ALTER TABLE "_posts_v_version_populated_authors" DROP COLUMN IF EXISTS "bio";
  `)
}
