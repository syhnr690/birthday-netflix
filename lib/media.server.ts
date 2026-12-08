import "server-only";
import fs from "node:fs";
import path from "node:path";
import type { SiteContent } from "@/data/types";

const PUBLIC_DIR = path.join(process.cwd(), "public");

/** Collect every local media path referenced anywhere in the content file. */
function collectMediaPaths(content: SiteContent): string[] {
  const paths = new Set<string>();
  const add = (p?: string) => {
    if (p && p.startsWith("/")) paths.add(p);
  };

  content.profiles.forEach((p) => add(p.image));
  add(content.hero.image);
  add(content.hero.video);
  content.titles.forEach((t) => {
    [t.poster, t.thumbnail, t.backdrop, t.video, t.trailer].forEach(add);
    t.episodes?.forEach((e) => {
      add(e.thumbnail);
      add(e.video);
    });
  });
  content.memories.forEach((m) => add(m.src));
  add(content.music.src);
  add(content.intro?.video);
  return [...paths];
}

/** Modified-time stamp of a file in /public, or null if it doesn't exist. */
function fileVersion(publicPath: string): string | null {
  const resolved = path.join(PUBLIC_DIR, decodeURIComponent(publicPath));
  // Never look outside /public.
  if (!resolved.startsWith(PUBLIC_DIR + path.sep)) return null;
  try {
    const stat = fs.statSync(resolved);
    return stat.isFile() ? Math.floor(stat.mtimeMs).toString(36) : null;
  } catch {
    return null;
  }
}

export type AssetReport = {
  /** Paths referenced in content.ts whose files are not in /public yet. */
  missing: string[];
  /**
   * path → version stamp. Appended as `?v=…` so that replacing a file with a
   * new one of the same name shows up immediately instead of a cached copy.
   */
  versions: Record<string, string>;
};

/**
 * Checks every local file referenced in content.ts. Components show a
 * placeholder for missing ones instead of requesting a 404.
 * Also prints friendly warnings in the terminal during development.
 */
export function scanAssets(content: SiteContent): AssetReport {
  const missing: string[] = [];
  const versions: Record<string, string> = {};
  for (const p of collectMediaPaths(content)) {
    const v = fileVersion(p);
    if (v) versions[p] = v;
    else missing.push(p);
  }

  if (process.env.NODE_ENV === "development") {
    const ids = new Set(content.titles.map((t) => t.id));
    const problems: string[] = [];
    if (!ids.has(content.hero.titleId)) {
      problems.push(`hero.titleId "${content.hero.titleId}" does not match any title id`);
    }
    content.rows.forEach((row) => {
      if (row.kind !== "titles") return;
      row.titleIds.forEach((id) => {
        if (!ids.has(id)) problems.push(`row "${row.title}" lists unknown title id "${id}"`);
      });
    });
    const seen = new Set<string>();
    content.titles.forEach((t) => {
      if (seen.has(t.id)) problems.push(`title id "${t.id}" is used twice`);
      seen.add(t.id);
    });
    if (problems.length) {
      console.warn(`\n[content.ts] ${problems.length} problem(s):\n  • ${problems.join("\n  • ")}\n`);
    }
    if (missing.length) {
      console.info(
        `\n[content.ts] ${missing.length} file(s) not found in /public yet (placeholders shown):\n  • ${missing.join("\n  • ")}\n`,
      );
    }
  }

  return { missing, versions };
}
