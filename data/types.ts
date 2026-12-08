/**
 * Shapes of everything in `data/content.ts`.
 *
 * You normally never need to edit this file — it only exists so your editor
 * can autocomplete fields and warn you about typos in content.ts.
 */

/** A path inside /public (e.g. "/images/posters/our-first-date.jpg") or a full https:// URL. */
export type MediaPath = string;

export type SiteSettings = {
  /** Big red wordmark in the top-left corner. */
  brandName: string;
  /** Browser-tab title. */
  pageTitle: string;
  /** Name of the birthday person — used in greetings. */
  recipientName: string;
  /** Show the "Who's watching?" screen before the homepage. */
  showProfileGate: boolean;
};

export type Profile = {
  name: string;
  /** Square image, e.g. "/images/profiles/yunsu.jpg" (≈ 320×320). */
  image?: MediaPath;
  /** Background colour used when the image is missing. */
  color?: string;
};

export type Episode = {
  title: string;
  description?: string;
  /** e.g. "12m" */
  duration?: string;
  /** Optional season number (defaults to 1). */
  season?: number;
  /** 16:9 still, e.g. "/images/thumbnails/road-trip-ep1.jpg". */
  thumbnail?: MediaPath;
  /** e.g. "/videos/episodes/road-trip-ep1.mp4". */
  video?: MediaPath;
};

export type Title = {
  /** Unique id, lowercase-with-dashes. Used by `rows` and `hero` below. */
  id: string;
  type: "movie" | "series";
  title: string;
  description: string;
  /** Release year, e.g. 2021. */
  year: number;
  /** Movies: "1h 42m". Series: leave empty — it shows the episode count. */
  duration?: string;
  /** Rating badge, e.g. "ALL", "13+", "18+". */
  maturity?: string;
  /** "98% Match" badge. */
  match?: number;
  genres?: string[];
  /** Red "NEW" ribbon on the card. */
  isNew?: boolean;

  /** Tall 2:3 image (≈ 600×900). Used in poster-style rows. */
  poster?: MediaPath;
  /** Wide 16:9 image (≈ 1280×720). Used in normal rows. */
  thumbnail?: MediaPath;
  /** Extra-wide image for the hero / details popup (≈ 1920×1080). Falls back to `thumbnail`. */
  backdrop?: MediaPath;

  /** Main video for a movie. */
  video?: MediaPath;
  /** Short clip that auto-plays (muted) in the hero banner. */
  trailer?: MediaPath;
  /** Episodes for a series. */
  episodes?: Episode[];
};

export type Hero = {
  /** Which title to feature (an `id` from `titles`). */
  titleId: string;
  /** Optional overrides — leave empty to use the title's own values. */
  image?: MediaPath;
  video?: MediaPath;
  description?: string;
  /** Small label above the title, e.g. "A BIRTHDAY ORIGINAL". */
  label?: string;
};

export type Memory = {
  /** e.g. "/images/memories/beach-2022.jpg" — any aspect ratio works. */
  src: MediaPath;
  caption?: string;
  /** Free text, e.g. "Summer 2022". */
  date?: string;
};

export type ContentRow =
  | {
      kind: "titles";
      title: string;
      /** Ids from `titles`, in display order. */
      titleIds: string[];
      /** landscape = 16:9 thumbnails (default), poster = tall 2:3, ranked = big numbers + posters. */
      style?: "landscape" | "poster" | "ranked";
    }
  | {
      kind: "memories";
      title: string;
    };

export type Music = {
  /** e.g. "/music/our-song.mp3". Set to undefined to hide the music button. */
  src?: MediaPath;
  /** Shown as a tooltip on the music button. */
  title?: string;
};

export type Intro = {
  /** e.g. "/videos/intro.mp4". Plays full-screen before the site. Leave empty (or the file missing) to skip it. */
  video?: MediaPath;
  /** true = also play this intro before every movie/episode. */
  beforeVideos?: boolean;
};

export type SiteContent = {
  site: SiteSettings;
  /** Optional intro video shown before the "Who's watching?" screen. */
  intro?: Intro;
  profiles: Profile[];
  hero: Hero;
  titles: Title[];
  rows: ContentRow[];
  memories: Memory[];
  music: Music;
};
