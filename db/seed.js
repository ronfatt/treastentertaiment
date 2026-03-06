const { PrismaClient, SourcePlatform, ListType, AnalyticsEventType, ContentKind, ContentType } = require("@prisma/client");

const prisma = new PrismaClient();

const baseContents = [
  {
    slug: "motion-comic-neon-legacy",
    title: "Neon Legacy",
    category: "Motion Comic",
    content_kind: ContentKind.SERIES,
    tags: "original,motion-comic,sci-fi,treast-originals",
    synopsis: "A cyber-noir motion comic about memory crime in Kuala Lumpur 2099.",
    description: "TREAST ORIGINALS motion comic series.",
    poster_url: "https://picsum.photos/seed/treast-series-neon-poster/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-series-neon-backdrop/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    source_video_id: "aqz-KE-bpKQ",
    duration_sec: 0,
    release_date: new Date("2025-02-20T12:00:00Z")
  },
  {
    slug: "motion-comic-ember-protocol",
    title: "Ember Protocol",
    category: "Motion Comic",
    content_kind: ContentKind.SERIES,
    tags: "original,motion-comic,thriller,treast-originals",
    synopsis: "A tech-thriller motion comic uncovering a covert AI protocol.",
    description: "TREAST ORIGINALS motion comic series.",
    poster_url: "https://picsum.photos/seed/treast-series-ember-poster/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-series-ember-backdrop/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    source_video_id: "ScMzIvxBSi4",
    duration_sec: 0,
    release_date: new Date("2025-02-24T12:00:00Z")
  },
  {
    slug: "cinta-di-kuala-lumpur-e1",
    title: "Cinta di Kuala Lumpur - Episod 1",
    category: "Malay Drama",
    content_kind: ContentKind.STANDALONE,
    tags: "romance,family,urban",
    synopsis: "Romance drama opening with family conflict and city-life challenges.",
    description: "Pilot episode introducing the core characters and emotional arcs.",
    poster_url: "https://picsum.photos/seed/treast-poster-1/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-1/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    source_video_id: "ysz5S6PUM-U",
    duration_sec: 1920,
    release_date: new Date("2025-01-10T12:00:00Z")
  },
  {
    slug: "janji-yang-hilang-e2",
    title: "Janji Yang Hilang - Episod 2",
    category: "Malay Drama",
    content_kind: ContentKind.STANDALONE,
    tags: "family,trust,episode",
    synopsis: "The missing promise creates tension and mistrust.",
    description: "Character stakes rise after a sudden revelation.",
    poster_url: "https://picsum.photos/seed/treast-poster-2/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-2/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    source_video_id: "jNQXAC9IVRw",
    duration_sec: 1740,
    release_date: new Date("2025-01-17T12:00:00Z")
  },
  {
    slug: "hati-terakhir-official-mv",
    title: "Hati Terakhir (Official MV)",
    category: "Music Video",
    content_kind: ContentKind.STANDALONE,
    tags: "pop,official,release",
    synopsis: "Main single with cinematic visual treatment.",
    description: "TREAST flagship MV release.",
    poster_url: "https://picsum.photos/seed/treast-poster-4/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-4/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    source_video_id: "aqz-KE-bpKQ",
    duration_sec: 245,
    release_date: new Date("2025-02-01T12:00:00Z")
  },
  {
    slug: "malam-ini-live-session",
    title: "Malam Ini (Live Session)",
    category: "Music Video",
    content_kind: ContentKind.STANDALONE,
    tags: "live,band,session",
    synopsis: "Live-room recording for fan replay.",
    description: "Raw performance version.",
    poster_url: "https://picsum.photos/seed/treast-poster-5/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-5/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    source_video_id: "ScMzIvxBSi4",
    duration_sec: 360,
    release_date: new Date("2024-10-14T12:00:00Z")
  },
  {
    slug: "bts-day-1-set-tour",
    title: "Behind The Scene Day 1 - Set Tour",
    category: "Behind The Scene",
    content_kind: ContentKind.STANDALONE,
    tags: "bts,set,production",
    synopsis: "Crew setup and location walkthrough.",
    description: "Pre-shoot prep and set design highlights.",
    poster_url: "https://picsum.photos/seed/treast-poster-7/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-7/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=HluANRwPyNo",
    source_video_id: "HluANRwPyNo",
    duration_sec: 540,
    release_date: new Date("2025-01-05T12:00:00Z")
  },
  {
    slug: "studio-diary-mv-production",
    title: "Studio Diary - MV Production",
    category: "Behind The Scene",
    content_kind: ContentKind.STANDALONE,
    tags: "bts,studio,mv",
    synopsis: "MV production diary from recording to final cut.",
    description: "Production recap and creative decisions.",
    poster_url: "https://picsum.photos/seed/treast-poster-12/640/360",
    backdrop_url: "https://picsum.photos/seed/treast-backdrop-12/1280/720",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=OPf0YbXqDm0",
    source_video_id: "OPf0YbXqDm0",
    duration_sec: 480,
    release_date: new Date("2025-02-08T12:00:00Z")
  }
];

const episodeBlueprint = [
  {
    slug: "neon-legacy-ep-1",
    title: "Neon Legacy - Episode 1: Ghost Archive",
    seriesSlug: "motion-comic-neon-legacy",
    episode_no: 1,
    tags: "motion-comic,original,sci-fi,episode",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ysz5S6PUM-U",
    source_video_id: "ysz5S6PUM-U"
  },
  {
    slug: "neon-legacy-ep-2",
    title: "Neon Legacy - Episode 2: Echo Market",
    seriesSlug: "motion-comic-neon-legacy",
    episode_no: 2,
    tags: "motion-comic,original,sci-fi,episode",
    source_platform: SourcePlatform.facebook,
    source_url: "https://www.facebook.com/reel/561497833696244"
  },
  {
    slug: "neon-legacy-ep-3",
    title: "Neon Legacy - Episode 3: Burn Protocol",
    seriesSlug: "motion-comic-neon-legacy",
    episode_no: 3,
    tags: "motion-comic,original,sci-fi,episode",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=jNQXAC9IVRw",
    source_video_id: "jNQXAC9IVRw"
  },
  {
    slug: "ember-protocol-ep-1",
    title: "Ember Protocol - Episode 1: Cold Start",
    seriesSlug: "motion-comic-ember-protocol",
    episode_no: 1,
    tags: "motion-comic,original,thriller,episode",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
    source_video_id: "aqz-KE-bpKQ"
  },
  {
    slug: "ember-protocol-ep-2",
    title: "Ember Protocol - Episode 2: Black Room",
    seriesSlug: "motion-comic-ember-protocol",
    episode_no: 2,
    tags: "motion-comic,original,thriller,episode",
    source_platform: SourcePlatform.facebook,
    source_url: "https://www.facebook.com/reel/876918697742241"
  },
  {
    slug: "ember-protocol-ep-3",
    title: "Ember Protocol - Episode 3: Final Patch",
    seriesSlug: "motion-comic-ember-protocol",
    episode_no: 3,
    tags: "motion-comic,original,thriller,episode",
    source_platform: SourcePlatform.youtube,
    source_url: "https://www.youtube.com/watch?v=ScMzIvxBSi4",
    source_video_id: "ScMzIvxBSi4"
  }
];

function buildBadges({ category, tags, content_kind }) {
  const badges = [];
  const loweredTags = String(tags || "").toLowerCase();

  if (loweredTags.includes("original")) badges.push("ORIGINAL");
  if (category === "Motion Comic") badges.push("MOTION_COMIC");
  if (content_kind === ContentKind.SERIES) badges.push("SERIES");
  if (content_kind === ContentKind.EPISODE) badges.push("EPISODE");

  return Array.from(new Set(badges));
}

async function main() {
  await prisma.analytics.deleteMany();
  await prisma.userProgress.deleteMany();
  await prisma.userList.deleteMany();
  await prisma.content.deleteMany();
  await prisma.user.deleteMany();

  const demoUser = await prisma.user.create({
    data: {
      email: "demo@treast.com",
      display_name: "TREAST Demo User",
      country: "MY"
    }
  });

  const createdBySlug = new Map();
  for (const content of baseContents) {
    const created = await prisma.content.create({
      data: {
        ...content,
        contentType: content.content_kind === ContentKind.SERIES ? ContentType.series : ContentType.episode,
        universe: content.category === "Motion Comic" ? "TREAST Original" : null,
        seriesId: null,
        episodeNumber: null,
        seasonNumber: 1,
        badges: buildBadges(content)
      }
    });
    createdBySlug.set(content.slug, created);
  }

  for (const episode of episodeBlueprint) {
    const series = createdBySlug.get(episode.seriesSlug);
    const created = await prisma.content.create({
      data: {
        slug: episode.slug,
        title: episode.title,
        category: "Motion Comic",
        contentType: ContentType.episode,
        universe: "TREAST Original",
        seriesId: series.id,
        episodeNumber: episode.episode_no,
        seasonNumber: 1,
        badges: ["ORIGINAL", "MOTION_COMIC", "EPISODE"],
        content_kind: ContentKind.EPISODE,
        series_id: series.id,
        episode_no: episode.episode_no,
        tags: episode.tags,
        synopsis: `${episode.title} from TREAST ORIGINALS motion comic.`,
        description: `${episode.title} of ${series.title}.`,
        poster_url: `https://picsum.photos/seed/${episode.slug}-poster/640/360`,
        backdrop_url: `https://picsum.photos/seed/${episode.slug}-backdrop/1280/720`,
        source_platform: episode.source_platform,
        source_url: episode.source_url,
        source_video_id: episode.source_video_id ?? null,
        duration_sec: 210,
        release_date: new Date(`2025-03-0${episode.episode_no}T12:00:00Z`)
      }
    });
    createdBySlug.set(episode.slug, created);
  }

  const listSeeds = [
    "motion-comic-neon-legacy",
    "neon-legacy-ep-2",
    "hati-terakhir-official-mv"
  ];

  await prisma.userList.createMany({
    data: listSeeds.map((slug) => ({
      user_id: demoUser.id,
      content_id: createdBySlug.get(slug).id,
      list_type: ListType.MY_LIST
    }))
  });

  await prisma.userProgress.createMany({
    data: [
      {
        user_id: demoUser.id,
        content_id: createdBySlug.get("neon-legacy-ep-2").id,
        last_position: 95,
        watch_percent: 45.2
      },
      {
        user_id: demoUser.id,
        content_id: createdBySlug.get("cinta-di-kuala-lumpur-e1").id,
        last_position: 760,
        watch_percent: 39.5
      }
    ]
  });

  const trendingSeeds = [
    "motion-comic-neon-legacy",
    "neon-legacy-ep-1",
    "ember-protocol-ep-1",
    "hati-terakhir-official-mv",
    "cinta-di-kuala-lumpur-e1"
  ];

  for (const [index, slug] of trendingSeeds.entries()) {
    await prisma.analytics.create({
      data: {
        event_name: AnalyticsEventType.VIEW_TITLE,
        user_id: demoUser.id,
        content_id: createdBySlug.get(slug).id,
        views: 40 - index * 6,
        session_id: `session-seed-${index + 1}`,
        device_type: "web",
        platform: "desktop",
        referrer: "seed-script"
      }
    });
  }

  console.info(`Seed complete: ${createdBySlug.size} content rows inserted.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
