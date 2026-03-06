-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "SourcePlatform" AS ENUM ('youtube', 'facebook');

-- CreateEnum
CREATE TYPE "ContentKind" AS ENUM ('STANDALONE', 'SERIES', 'EPISODE');

-- CreateEnum
CREATE TYPE "ContentType" AS ENUM ('series', 'episode');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('FAN', 'ADMIN');

-- CreateEnum
CREATE TYPE "ListType" AS ENUM ('MY_LIST', 'FAVORITE');

-- CreateEnum
CREATE TYPE "AnalyticsEventType" AS ENUM ('VIEW_TITLE', 'PLAY_START', 'PLAY_PROGRESS', 'PLAY_COMPLETE', 'ADD_TO_LIST', 'REMOVE_FROM_LIST', 'SEARCH');

-- CreateTable
CREATE TABLE "Content" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "contentType" "ContentType" NOT NULL DEFAULT 'episode',
    "universe" TEXT,
    "seriesId" TEXT,
    "episodeNumber" INTEGER,
    "seasonNumber" INTEGER DEFAULT 1,
    "badges" JSONB,
    "content_kind" "ContentKind" NOT NULL DEFAULT 'STANDALONE',
    "series_id" TEXT,
    "episode_no" INTEGER,
    "tags" TEXT NOT NULL DEFAULT '',
    "synopsis" TEXT NOT NULL,
    "description" TEXT,
    "poster_url" TEXT NOT NULL,
    "backdrop_url" TEXT NOT NULL,
    "source_platform" "SourcePlatform" NOT NULL,
    "source_url" TEXT NOT NULL,
    "source_video_id" TEXT,
    "duration_sec" INTEGER,
    "release_date" TIMESTAMP(3),
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "display_name" TEXT NOT NULL,
    "avatar_url" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'FAN',
    "country" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserProgress" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "content_id" TEXT NOT NULL,
    "last_position" INTEGER NOT NULL DEFAULT 0,
    "watch_percent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "is_completed" BOOLEAN NOT NULL DEFAULT false,
    "last_watched_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserList" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "content_id" TEXT NOT NULL,
    "list_type" "ListType" NOT NULL DEFAULT 'MY_LIST',
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Analytics" (
    "id" TEXT NOT NULL,
    "event_name" "AnalyticsEventType" NOT NULL,
    "user_id" TEXT,
    "content_id" TEXT,
    "session_id" TEXT,
    "device_type" TEXT,
    "platform" TEXT,
    "referrer" TEXT,
    "watch_seconds" INTEGER,
    "views" INTEGER NOT NULL DEFAULT 0,
    "metadata" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Analytics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Content_slug_key" ON "Content"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserProgress_user_id_content_id_key" ON "UserProgress"("user_id", "content_id");

-- CreateIndex
CREATE UNIQUE INDEX "UserList_user_id_content_id_list_type_key" ON "UserList"("user_id", "content_id", "list_type");

-- AddForeignKey
ALTER TABLE "Content" ADD CONSTRAINT "Content_series_id_fkey" FOREIGN KEY ("series_id") REFERENCES "Content"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserProgress" ADD CONSTRAINT "UserProgress_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserProgress" ADD CONSTRAINT "UserProgress_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserList" ADD CONSTRAINT "UserList_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserList" ADD CONSTRAINT "UserList_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "Content"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Analytics" ADD CONSTRAINT "Analytics_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Analytics" ADD CONSTRAINT "Analytics_content_id_fkey" FOREIGN KEY ("content_id") REFERENCES "Content"("id") ON DELETE SET NULL ON UPDATE CASCADE;

