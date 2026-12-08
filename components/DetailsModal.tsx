"use client";

import { useEffect, useMemo, useState } from "react";
import type { Episode, Title } from "@/data/types";
import { SmartImage, useFirstAvailable } from "./media";

export default function DetailsModal({
  title,
  onClose,
  onPlayTitle,
  onPlayEpisode,
}: {
  title: Title;
  onClose: () => void;
  onPlayTitle: () => void;
  onPlayEpisode: (episode: Episode, index: number) => void;
}) {
  const first = useFirstAvailable();
  const backdrop = first(title.backdrop, title.thumbnail, title.poster) ?? title.backdrop ?? title.thumbnail;

  const seasons = useMemo(() => {
    const map = new Map<number, { ep: Episode; index: number }[]>();
    title.episodes?.forEach((ep, index) => {
      const s = ep.season ?? 1;
      map.set(s, [...(map.get(s) ?? []), { ep, index }]);
    });
    return [...map.entries()].sort(([a], [b]) => a - b);
  }, [title.episodes]);
  const [season, setSeason] = useState(seasons[0]?.[0] ?? 1);
  const episodes = seasons.find(([s]) => s === season)?.[1] ?? [];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const isSeries = title.type === "series";
  const episodeCount = title.episodes?.length ?? 0;

  return (
    <div
      className="fixed inset-0 z-[60] flex justify-center overflow-y-auto bg-black/70 px-2 pt-6 backdrop-blur-[2px] sm:pt-10 animate-[fadeIn_.2s_ease-out]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal
      aria-label={title.title}
    >
      <div className="relative mb-10 h-fit w-full max-w-[850px] overflow-hidden rounded-lg bg-[#181818] shadow-2xl animate-[popIn_.25s_ease-out]">
        {/* Header image */}
        <div className="relative aspect-video w-full">
          <SmartImage src={backdrop} alt={title.title} label="" icon={false} sizes="(max-width: 850px) 100vw, 850px" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-transparent to-transparent" />
          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#181818] transition hover:bg-zinc-700"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute bottom-6 left-6 right-6 sm:bottom-10 sm:left-12">
            <h2 className="max-w-md text-3xl font-black uppercase leading-none drop-shadow-lg sm:text-5xl">{title.title}</h2>
            <button
              onClick={onPlayTitle}
              className="mt-5 flex items-center gap-2 rounded bg-white px-6 py-2 text-lg font-bold text-black transition hover:bg-white/80"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
              {isSeries ? "Play Episode 1" : "Play"}
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="grid gap-6 px-6 pb-8 pt-2 sm:grid-cols-[2fr_1fr] sm:px-12">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-zinc-300">
              {title.match && <span className="font-bold text-green-500">{title.match}% Match</span>}
              <span>{title.year}</span>
              {title.maturity && <span className="border border-zinc-500 px-1.5 text-xs">{title.maturity}</span>}
              <span>{isSeries ? `${episodeCount} Episode${episodeCount === 1 ? "" : "s"}` : title.duration}</span>
              <span className="rounded-sm border border-zinc-500 px-1 text-[10px] font-bold">HD</span>
            </div>
            {title.isNew && <p className="mt-3 text-sm font-bold">New this year</p>}
            <p className="mt-3 leading-relaxed text-zinc-100">{title.description}</p>
          </div>
          <div className="space-y-2 text-sm">
            {title.genres?.length ? (
              <p>
                <span className="text-zinc-500">Genres: </span>
                {title.genres.join(", ")}
              </p>
            ) : null}
            <p>
              <span className="text-zinc-500">This title is: </span>
              Made with love
            </p>
          </div>
        </div>

        {/* Episodes */}
        {isSeries && episodeCount > 0 && (
          <div className="px-6 pb-10 sm:px-12">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-2xl font-bold">Episodes</h3>
              {seasons.length > 1 && (
                <select
                  value={season}
                  onChange={(e) => setSeason(Number(e.target.value))}
                  className="rounded border border-zinc-500 bg-[#242424] px-3 py-2 text-sm font-bold"
                >
                  {seasons.map(([s, eps]) => (
                    <option key={s} value={s}>
                      Season {s} ({eps.length} Episodes)
                    </option>
                  ))}
                </select>
              )}
            </div>
            <ol className="divide-y divide-zinc-700 border-y border-zinc-700">
              {episodes.map(({ ep, index }, i) => (
                <li key={index}>
                  <button
                    onClick={() => onPlayEpisode(ep, index)}
                    className="group/ep flex w-full items-center gap-4 rounded px-2 py-4 text-left transition hover:bg-zinc-800 sm:px-4"
                  >
                    <span className="hidden w-6 shrink-0 text-center text-2xl text-zinc-400 sm:block">{i + 1}</span>
                    <span className="relative aspect-video w-32 shrink-0 overflow-hidden rounded sm:w-40">
                      <SmartImage
                        src={first(ep.thumbnail) ?? ep.thumbnail}
                        alt={ep.title}
                        label={ep.title}
                        sizes="160px"
                        compact
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover/ep:opacity-100">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-black/40">
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                          </svg>
                        </span>
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-bold">{ep.title}</span>
                        {ep.duration && <span className="shrink-0 text-sm text-zinc-300">{ep.duration}</span>}
                      </span>
                      {ep.description && (
                        <span className="mt-1 line-clamp-2 block text-sm text-zinc-400">{ep.description}</span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
