"use client";

import { useEffect, useRef, useState } from "react";
import type { Hero as HeroData, Title } from "@/data/types";
import { SmartImage, useFirstAvailable, useMediaUrl } from "./media";

const TRAILER_DELAY_MS = 3000;

export default function Hero({
  hero,
  title,
  onPlay,
  onMoreInfo,
}: {
  hero: HeroData;
  title: Title;
  onPlay: () => void;
  onMoreInfo: () => void;
}) {
  const first = useFirstAvailable();
  const url = useMediaUrl();
  const image = first(hero.image, title.backdrop, title.thumbnail, title.poster);
  const trailer = first(hero.video, title.trailer);

  // Remember WHICH trailer is showing, so switching titles resets it automatically.
  const [shownFor, setShownFor] = useState<string | null>(null);
  const showTrailer = !!trailer && shownFor === trailer;
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Mount the trailer only after a short delay, and never on data-saver /
  // reduced-motion devices — so it never competes with the page's first load.
  useEffect(() => {
    if (!trailer) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setShownFor(trailer), TRAILER_DELAY_MS);
    return () => window.clearTimeout(t);
  }, [trailer]);

  // Pause the trailer when the hero scrolls out of view.
  useEffect(() => {
    const v = videoRef.current;
    if (!v || !showTrailer) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), {
      threshold: 0.25,
    });
    io.observe(v);
    return () => io.disconnect();
  }, [showTrailer]);

  return (
    <section className="relative h-[78dvh] min-h-[480px] w-full overflow-hidden sm:h-[92dvh]">
      <div className="absolute inset-0">
        <SmartImage
          src={image}
          alt={title.title}
          label=""
          icon={false}
          sizes="100vw"
          preload
          objectPosition="center 30%"
        />
        {showTrailer && trailer && (
          <video
            key={trailer}
            ref={videoRef}
            src={url(trailer)}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-1000 data-[on=true]:opacity-100"
            muted={muted}
            autoPlay
            playsInline
            preload="none"
            onPlaying={(e) => (e.currentTarget.dataset.on = "true")}
            onEnded={() => setShownFor(null)}
            onError={() => setShownFor(null)}
          />
        )}
      </div>

      {/* Vignettes */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#141414] to-transparent" />

      <div className="absolute bottom-[18%] left-4 right-4 max-w-xl sm:left-12 lg:left-16">
        {hero.label && (
          <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-zinc-200 sm:text-sm">
            <span className="text-2xl font-black leading-none text-red-600">N</span>
            {hero.label}
          </p>
        )}
        <h1 className="text-4xl font-black uppercase leading-[0.95] tracking-tight drop-shadow-lg sm:text-6xl lg:text-7xl">
          {title.title}
        </h1>
        <div className="mt-4 flex items-center gap-3 text-sm text-zinc-300">
          {title.match && <span className="font-bold text-green-500">{title.match}% Match</span>}
          <span>{title.year}</span>
          {title.maturity && <span className="border border-zinc-400 px-1.5 text-xs">{title.maturity}</span>}
          {title.duration && <span>{title.duration}</span>}
        </div>
        <p className="mt-4 line-clamp-3 text-base text-zinc-100 drop-shadow sm:text-lg">
          {hero.description ?? title.description}
        </p>
        <div className="mt-6 flex gap-3">
          <button
            onClick={onPlay}
            className="flex items-center gap-2 rounded bg-white px-6 py-2.5 text-lg font-bold text-black transition hover:bg-white/80"
          >
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
            Play
          </button>
          <button
            onClick={onMoreInfo}
            className="flex items-center gap-2 rounded bg-zinc-500/70 px-6 py-2.5 text-lg font-bold text-white transition hover:bg-zinc-500/50"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            More Info
          </button>
        </div>
      </div>

      {showTrailer && trailer && (
        <button
          onClick={() => setMuted((m) => !m)}
          className="absolute bottom-[18%] right-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-black/30 transition hover:bg-white/10 sm:right-12"
          aria-label={muted ? "Unmute trailer" : "Mute trailer"}
        >
          {muted ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5 6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
            </svg>
          )}
        </button>
      )}
    </section>
  );
}
