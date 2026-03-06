-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Content" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "contentType" TEXT NOT NULL DEFAULT 'episode',
    "universe" TEXT,
    "seriesId" TEXT,
    "episodeNumber" INTEGER,
    "seasonNumber" INTEGER DEFAULT 1,
    "badges" JSONB,
    "content_kind" TEXT NOT NULL DEFAULT 'STANDALONE',
    "series_id" TEXT,
    "episode_no" INTEGER,
    "tags" TEXT NOT NULL DEFAULT '',
    "synopsis" TEXT NOT NULL,
    "description" TEXT,
    "poster_url" TEXT NOT NULL,
    "backdrop_url" TEXT NOT NULL,
    "source_platform" TEXT NOT NULL,
    "source_url" TEXT NOT NULL,
    "source_video_id" TEXT,
    "duration_sec" INTEGER,
    "release_date" DATETIME,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "Content_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "Content" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Content" ("backdrop_url", "category", "content_kind", "created_at", "description", "duration_sec", "episode_no", "id", "is_published", "poster_url", "release_date", "series_id", "slug", "source_platform", "source_url", "source_video_id", "synopsis", "tags", "title", "updated_at") SELECT "backdrop_url", "category", "content_kind", "created_at", "description", "duration_sec", "episode_no", "id", "is_published", "poster_url", "release_date", "series_id", "slug", "source_platform", "source_url", "source_video_id", "synopsis", "tags", "title", "updated_at" FROM "Content";
DROP TABLE "Content";
ALTER TABLE "new_Content" RENAME TO "Content";
CREATE UNIQUE INDEX "Content_slug_key" ON "Content"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
