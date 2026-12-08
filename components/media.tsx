"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useMemo, useState } from "react";

/* ----------------------------------------------------------------------------
 * Media availability
 * The server checks which files from content.ts exist in /public and passes the
 * missing ones here, so we can render placeholders without requesting a 404.
 * ------------------------------------------------------------------------- */

type MediaInfo = { missing: ReadonlySet<string>; versions: Readonly<Record<string, string>> };
const MediaContext = createContext<MediaInfo>({ missing: new Set(), versions: {} });

export function MediaProvider({
  missing,
  versions,
  children,
}: {
  missing: string[];
  versions: Record<string, string>;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ missing: new Set(missing), versions }), [missing, versions]);
  return <MediaContext.Provider value={value}>{children}</MediaContext.Provider>;
}

/** Returns a function telling whether a media path is usable. */
export function useMediaAvailable() {
  const { missing } = useContext(MediaContext);
  return useCallback((src?: string): src is string => !!src && !missing.has(src), [missing]);
}

/**
 * Returns a function turning "/images/x.jpg" into "/images/x.jpg?v=abc",
 * so a replaced file (same name, new content) is never served from cache.
 */
export function useMediaUrl() {
  const { versions } = useContext(MediaContext);
  return useCallback(
    (src: string) => (versions[src] ? `${src}?v=${versions[src]}` : src),
    [versions],
  );
}

/** First usable path from a list of candidates (e.g. backdrop → thumbnail → poster). */
export function useFirstAvailable() {
  const available = useMediaAvailable();
  return useCallback(
    (...candidates: (string | undefined)[]) => candidates.find((c) => available(c)),
    [available],
  );
}

/* ----------------------------------------------------------------------------
 * Placeholder
 * ------------------------------------------------------------------------- */

const GRADIENTS = [
  ["#7f1d1d", "#1c1917"],
  ["#831843", "#1e1b4b"],
  ["#78350f", "#1c1917"],
  ["#134e4a", "#0c0a09"],
  ["#1e3a8a", "#18181b"],
  ["#581c87", "#18181b"],
  ["#9a3412", "#27272a"],
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

const IS_DEV = process.env.NODE_ENV === "development";

export function MediaPlaceholder({
  label,
  hint,
  kind = "image",
  compact = false,
  icon = true,
  className = "",
}: {
  label?: string;
  /** Path the file was expected at — shown in dev mode only. */
  hint?: string;
  kind?: "image" | "video" | "photo";
  compact?: boolean;
  /** Show the small film/photo icon. */
  icon?: boolean;
  className?: string;
}) {
  const [from, to] = GRADIENTS[hash(label ?? hint ?? "x") % GRADIENTS.length];
  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center overflow-hidden text-center ${className}`}
      style={{ background: `radial-gradient(120% 90% at 20% 0%, ${from} 0%, ${to} 70%)` }}
      role="img"
      aria-label={label || "Placeholder"}
    >
      {/* subtle film-grain stripes */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: "repeating-linear-gradient(135deg, #fff 0 1px, transparent 1px 10px)",
        }}
      />
      {icon && (
        <span className="text-white/50" aria-hidden>
          {kind === "video" ? <PlayGlyph /> : kind === "photo" ? <PhotoGlyph /> : <FilmGlyph />}
        </span>
      )}
      {label && (
        <span
          className={`relative mt-2 px-3 font-black uppercase leading-tight tracking-wide text-white drop-shadow ${
            compact ? "text-xs sm:text-sm" : "text-lg sm:text-2xl"
          }`}
        >
          {label}
        </span>
      )}
      {IS_DEV && hint && !compact && (
        <span className="absolute left-3 top-3 max-w-[90%] truncate rounded bg-black/50 px-2 py-0.5 font-mono text-[10px] text-white/70">
          add: public{hint}
        </span>
      )}
    </div>
  );
}

function FilmGlyph() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 3h2v2h2V3h8v2h2V3h2v18h-2v-2h-2v2H8v-2H6v2H4V3zm2 4v2h2V7H6zm10 0v2h2V7h-2zM6 11v2h2v-2H6zm10 0v2h2v-2h-2zM6 15v2h2v-2H6zm10 0v2h2v-2h-2z" />
    </svg>
  );
}
function PlayGlyph() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
function PhotoGlyph() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
      <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z" />
    </svg>
  );
}

/* ----------------------------------------------------------------------------
 * SmartImage — next/image + graceful fallback
 * Always fills its (relatively-positioned) parent.
 * ------------------------------------------------------------------------- */

export function SmartImage({
  src,
  alt,
  sizes,
  label,
  kind,
  compact,
  icon,
  preload = false,
  objectPosition = "center",
  fit = "cover",
  className = "",
}: {
  src?: string;
  alt: string;
  /** Rendered width hint, e.g. "(max-width: 640px) 45vw, 300px". Keeps downloads small. */
  sizes: string;
  /** Text on the placeholder (usually the title). */
  label?: string;
  kind?: "image" | "video" | "photo";
  compact?: boolean;
  icon?: boolean;
  /** Only for the above-the-fold hero image. */
  preload?: boolean;
  objectPosition?: string;
  /** "cover" crops to fill the box, "contain" shows the whole picture. */
  fit?: "cover" | "contain";
  className?: string;
}) {
  const available = useMediaAvailable();
  const url = useMediaUrl();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  // The ref catches images that errored/loaded before React hydrated.
  const ref = useCallback(
    (img: HTMLImageElement | null) => {
      if (!img || !img.complete || !src) return;
      if (img.naturalWidth === 0) setFailedSrc(src);
      else setLoadedSrc(src);
    },
    [src],
  );

  if (!available(src) || failedSrc === src) {
    return <MediaPlaceholder label={label ?? alt} hint={src} kind={kind} compact={compact} icon={icon} />;
  }

  const isRemote = /^https?:\/\//.test(src);
  return (
    <>
      {/* shimmer while loading */}
      {loadedSrc !== src && <div className="absolute inset-0 animate-pulse bg-zinc-800" />}
      <Image
        ref={ref}
        src={url(src)}
        alt={alt}
        fill
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : "lazy"}
        fetchPriority={preload ? "high" : undefined}
        unoptimized={isRemote}
        onError={() => setFailedSrc(src)}
        onLoad={() => setLoadedSrc(src)}
        className={`${fit === "contain" ? "object-contain" : "object-cover"} transition-opacity duration-500 ${loadedSrc === src ? "opacity-100" : "opacity-0"} ${className}`}
        style={{ objectPosition }}
        draggable={false}
      />
    </>
  );
}
