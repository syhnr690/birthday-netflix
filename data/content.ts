/**
 * ============================================================================
 *  BIRTHFLIX — THE ONLY FILE YOU NEED TO EDIT
 * ============================================================================
 *
 *  Every picture, video, title, description and row on the homepage comes
 *  from this file. No component contains a file path of its own.
 *
 *  HOW IT WORKS
 *  ------------
 *  1. Put your file in the matching folder inside /public:
 *
 *       public/images/hero/        → big banner images         (1920×1080, .jpg/.webp)
 *       public/images/posters/     → tall movie posters        (600×900,   2:3)
 *       public/images/thumbnails/  → wide row/episode images   (1280×720,  16:9)
 *       public/images/profiles/    → "Who's watching?" avatars (320×320,   square)
 *       public/images/memories/    → photo gallery             (any shape)
 *       public/videos/episodes/    → full movies & episodes    (.mp4, H.264)
 *       public/videos/trailers/    → short hero clips          (.mp4, ≤ 30s, ≤ 10 MB)
 *       public/music/              → background song           (.mp3)
 *
 *  2. Reference it below WITHOUT the word "public":
 *
 *       file on disk:  public/images/posters/our-first-date.jpg
 *       in this file:  "/images/posters/our-first-date.jpg"
 *
 *  3. Save. In `npm run dev` just refresh the browser.
 *     (For a production build, run `npm run build` again.)
 *
 *  TIPS
 *  ----
 *  • File names: lowercase, dashes instead of spaces → "first-date.jpg" ✅  "First Date.JPG" ❌
 *    Paths are case-sensitive once deployed.
 *  • Missing files are fine — a styled placeholder is shown instead, and in
 *    dev mode it tells you which path it expected.
 *  • Videos only download when someone presses Play, so large files won't
 *    slow down the homepage. Still, keep each video under ~200 MB.
 *  • iPhone videos (.mov / HEVC) may not play in every browser —
 *    convert them to .mp4 (H.264) first.
 * ============================================================================
 */

import type { SiteContent } from "./types";

const content: SiteContent = {
  // ──────────────────────────────────────────────────────────────────────────
  // GENERAL SETTINGS
  // ──────────────────────────────────────────────────────────────────────────
  site: {
    brandName: "NETFLIX",
    pageTitle: "Netflix — Happy Birthday!",
    recipientName: "Dila", // ← change to the birthday person's name
    showProfileGate: true, // false = skip "Who's watching?" and go straight to the homepage
  },

  // ──────────────────────────────────────────────────────────────────────────
  // INTRO VIDEO (plays full-screen before the site — and, with beforeVideos, before each video — with a Skip button)
  // Put the file at public/videos/intro.mp4. If it's missing, the intro is skipped.
  // ──────────────────────────────────────────────────────────────────────────
  intro: {
    video: "/videos/intro.mp4",
    beforeVideos: true, // true = also play the intro before every movie/episode
  },

  // ──────────────────────────────────────────────────────────────────────────
  // "WHO'S WATCHING?" PROFILES
  // Image folder: public/images/profiles/   (square, ≈ 320×320)
  // ──────────────────────────────────────────────────────────────────────────
  profiles: [
    { name: "Dila", image: "/images/profiles/dila.jpg", color: "#e50914" },
    { name: "Yunsu", image: "/images/profiles/yunsu.jpg", color: "#2b6cb0" },
    { name: "Both of Us", image: "/images/profiles/us.jpg", color: "#d69e2e" },
    // { name: "Kids", image: "/images/profiles/kids.jpg", color: "#38a169" },
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // HERO BANNER (the big feature at the top)
  // Image folder: public/images/hero/        (1920×1080)
  // Video folder: public/videos/trailers/    (short, muted, auto-plays after a few seconds)
  // ──────────────────────────────────────────────────────────────────────────
  hero: {
    titleId: "the-birthday-surprise", // ← must match an `id` in `titles` below
    label: "A BIRTHDAY ORIGINAL",
    image: "/images/hero/birthday-banner.jpg",
    video: "/videos/trailers/birthday-trailer.mp4",
    // description: "Optional text that replaces the title's description in the banner.",
  },

  // ──────────────────────────────────────────────────────────────────────────
  // ALL MOVIES & SERIES
  // Add a title here first, then list its `id` in one or more `rows` below.
  // ──────────────────────────────────────────────────────────────────────────
  titles: [
    // ── EXAMPLE: A MOVIE ────────────────────────────────────────────────────
    // Copy this whole { ... } block to add another movie.
    {
      id: "the-birthday-surprise",
      type: "movie",
      title: "Celebration From Me",
      description:
        "A little celebration made with love, from me to you. Every wish, every smile and every surprise, all for Dila.",
      year: 2026,
      duration: "8s",
      maturity: "ALL",
      match: 99,
      genres: ["Heartfelt", "Celebration", "Romance"],
      isNew: true,
      poster: "/images/posters/the-birthday-surprise.jpg",
      thumbnail: "/images/thumbnails/the-birthday-surprise.jpg",
      backdrop: "/images/hero/birthday-banner.jpg",
      video: "/videos/episodes/birthday-surprise.mp4",
      trailer: "/videos/trailers/birthday-trailer.mp4",
    },
    {
      id: "our-first-date",
      type: "movie",
      title: "Sheeyy!",
      description: "Dila on camera is so on fire!",
      year: 2026,
      duration: "7s",
      maturity: "ALL",
      match: 98,
      genres: ["Romance", "Comedy"],
      poster: "/images/posters/our-first-date.jpg",
      thumbnail: "/images/thumbnails/our-first-date.jpg",
      video: "/videos/episodes/our-first-date.mp4",
    },
    {
      id: "midnight-pancakes",
      type: "movie",
      title: "Midnight Pancakes",
      description:
        "A kitchen, a craving and absolutely no recipe. A cult classic of questionable cooking and unquestionable fun.",
      year: 2026,
      duration: "24m",
      maturity: "ALL",
      match: 94,
      genres: ["Comedy", "Food"],
      poster: "/images/posters/midnight-pancakes.jpg",
      thumbnail: "/images/thumbnails/midnight-pancakes.jpg",
      video: "/videos/episodes/midnight-pancakes.mp4",
    },
    {
      id: "the-proposal",
      type: "movie",
      title: "The Question",
      description:
        "Looking back for a moment, to step forward.",
      year: 2026,
      duration: "50s",
      maturity: "ALL",
      match: 100,
      genres: ["Romance", "Drama"],
      poster: "/images/posters/the-question.jpg",
      thumbnail: "/images/thumbnails/the-question.jpg",
      video: "/videos/episodes/the-question.mp4",
    },
    {
      id: "messages-from-friends",
      type: "movie",
      title: "Dila Moments",
      description:
        "From big laughs to quiet little things, a collection of the moments that make Dila, Dila.",
      year: 2026,
      duration: "18s",
      maturity: "ALL",
      match: 97,
      genres: ["Documentary", "Heartfelt"],
      isNew: true,
      poster: "/images/posters/messages-from-friends.jpg",
      thumbnail: "/images/thumbnails/messages-from-friends.jpg",
      video: "/videos/episodes/messages-from-friends.mp4",
    },

    // ── EXAMPLE: A SERIES WITH EPISODES ─────────────────────────────────────
    // Copy this block to add a series. Each episode can have its own
    // thumbnail (public/images/thumbnails/) and video (public/videos/episodes/).
    {
      id: "ngepunk",
      type: "movie",
      title: "Ngepunk!",
      description: "Kalah trosss!!!",
      year: 2026,
      duration: "54s",
      maturity: "ALL",
      match: 96,
      genres: ["Adventure", "Travel"],
      poster: "/images/posters/ngepunk.jpg",
      thumbnail: "/images/thumbnails/ngepunk.jpg",
      video: "/videos/episodes/ngepunk.mp4",
    },
    {
      id: "lazy-sundays",
      type: "series",
      title: "Lazy Sundays",
      description:
        "Dila emang suka yapping. Satu series penuh cerita, opini, dan obrolan tanpa titik koma yang nggak ada habisnya.",
      year: 2026,
      maturity: "ALL",
      match: 95,
      genres: ["Comfort", "Slice of Life"],
      poster: "/images/posters/lazy-sundays.jpg",
      thumbnail: "/images/thumbnails/lazy-sundays.jpg",
      episodes: [
        {
          title: "Yappingnya Dila",
          duration: "22s",
          thumbnail: "/images/thumbnails/lazy-sundays-ep1.jpg",
          video: "/videos/episodes/lazy-sundays-ep1.mp4",
        },
        {
          title: "Gajadi Lari, Jadinya ke Dartoyo",
          description: "Maafin Yunsu yang ketiduran ya!",
          duration: "9s",
          thumbnail: "/images/thumbnails/lazy-sundays-ep2.jpg",
          video: "/videos/episodes/lazy-sundays-ep2.mp4",
        },
      ],
    },
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // HOMEPAGE ROWS (categories), top to bottom
  // `titleIds` must match an `id` from `titles` above. A title may appear in
  // several rows. Styles: "landscape" (default), "poster", "ranked".
  // ──────────────────────────────────────────────────────────────────────────
  rows: [
    {
      kind: "titles",
      title: "Trending Now",
      titleIds: ["messages-from-friends", "our-first-date", "ngepunk", "the-birthday-surprise", "lazy-sundays"],
    },
    {
      kind: "titles",
      title: "Top 5 Moments Together",
      style: "ranked",
      titleIds: ["messages-from-friends", "our-first-date", "ngepunk", "the-birthday-surprise", "the-proposal"],
    },
    {
      kind: "memories", // the photo gallery — photos come from `memories` below
      title: "Photo Memories",
    },
    {
      kind: "titles",
      title: "Romantic Classics",
      style: "poster",
      titleIds: ["our-first-date", "the-proposal", "the-birthday-surprise", "lazy-sundays"],
    },
    {
      kind: "titles",
      title: "Binge-worthy Series",
      titleIds: ["ngepunk", "lazy-sundays"],
    },
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // PHOTO MEMORIES
  // Folder: public/images/memories/   — any shape; click opens full screen.
  // To add one: drop the file in the folder and copy a line below.
  // ──────────────────────────────────────────────────────────────────────────
  memories: [
    { src: "/images/memories/beach-day.jpg", caption: "Lutunaa part 1", date: "2017" },
    { src: "/images/memories/concert.jpg", caption: "Lutunaa part 2", date: "2018" },
    { src: "/images/memories/first-photo.jpg", caption: "Dila ulang tahun ke 21!", date: "2024" },
    { src: "/images/memories/mountains.jpg", caption: "nah ini sama yunsu", date: "2026" },
    { src: "/images/memories/new-home.jpg", caption: "sirkel", date: "2026" },
    { src: "/images/memories/last-birthday.jpg", caption: "baddie gurl!", date: "2026" },
  ],

  // ──────────────────────────────────────────────────────────────────────────
  // BACKGROUND MUSIC (optional) — Folder: public/music/
  // Plays only when the visitor taps the ♪ button (browsers block autoplay).
  // ──────────────────────────────────────────────────────────────────────────
  music: {
    src: "/music/our-song.mp3",
    title: "Our Song",
  },
};

export default content;
