"use client";

import { useRef } from "react";
import type { Memory, Title } from "@/data/types";
import { SmartImage, useFirstAvailable } from "./media";

/* ---------------------------------------------------------------- Scroller */

function RowShell({ title, children }: { title: string; children: React.ReactNode }) {
  const scroller = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => {
    const el = scroller.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <section className="group/row relative">
      <h2 className="mb-1 px-4 text-lg font-bold text-zinc-100 sm:px-12 sm:text-xl lg:px-16">{title}</h2>
      <div className="relative">
        <div
          ref={scroller}
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-4 gap-1.5 overflow-x-auto overflow-y-visible px-4 py-4 sm:scroll-px-12 sm:gap-2 sm:px-12 lg:scroll-px-16 lg:px-16"
        >
          {children}
        </div>
        <ArrowButton side="left" onClick={() => scroll(-1)} />
        <ArrowButton side="right" onClick={() => scroll(1)} />
      </div>
    </section>
  );
}

function ArrowButton({ side, onClick }: { side: "left" | "right"; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? "Scroll left" : "Scroll right"}
      className={`absolute inset-y-4 z-20 hidden w-10 items-center justify-center bg-black/50 text-white opacity-0 transition group-hover/row:opacity-100 hover:bg-black/70 sm:flex lg:w-14 ${
        side === "left" ? "left-0 rounded-r" : "right-0 rounded-l"
      }`}
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d={side === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
      </svg>
    </button>
  );
}

/* ------------------------------------------------------------- Title rows */

const SIZES = {
  landscape: "(max-width: 640px) 45vw, (max-width: 1024px) 31vw, (max-width: 1280px) 24vw, 19vw",
  poster: "(max-width: 640px) 32vw, (max-width: 1024px) 23vw, 15vw",
};

export function TitleRow({
  title,
  titles,
  style = "landscape",
  onSelect,
  onHover,
}: {
  title: string;
  titles: Title[];
  style?: "landscape" | "poster" | "ranked";
  onSelect: (t: Title) => void;
  /** Called when the mouse (or keyboard focus) lands on a card. */
  onHover?: (t: Title) => void;
}) {
  if (!titles.length) return null;
  return (
    <RowShell title={title}>
      {titles.map((t, i) =>
        style === "ranked" ? (
          <RankedCard key={t.id} rank={i + 1} title={t} onSelect={onSelect} onHover={onHover} />
        ) : style === "poster" ? (
          <PosterCard key={t.id} title={t} onSelect={onSelect} onHover={onHover} />
        ) : (
          <LandscapeCard key={t.id} title={t} onSelect={onSelect} onHover={onHover} />
        ),
      )}
    </RowShell>
  );
}

const cardBase =
  "group/card relative shrink-0 snap-start overflow-hidden rounded-md bg-zinc-900 outline-none ring-white transition duration-300 ease-out hover:z-10 hover:scale-[1.06] focus-visible:ring-2";

function Badges({ title }: { title: Title }) {
  return (
    <>
      {title.type === "series" && (
        <span className="absolute left-2 top-2 text-sm font-black text-red-600 drop-shadow">N</span>
      )}
      {title.isNew && (
        <span className="absolute right-0 top-2 rounded-l-sm bg-red-600 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
          New
        </span>
      )}
    </>
  );
}

function HoverInfo({ title }: { title: Title }) {
  const meta =
    title.type === "series"
      ? `${title.episodes?.length ?? 0} Episode${title.episodes?.length === 1 ? "" : "s"}`
      : title.duration;
  return (
    <div className="absolute inset-x-0 bottom-0 translate-y-1 bg-gradient-to-t from-black via-black/80 to-transparent p-2.5 pt-8 opacity-0 transition duration-300 group-hover/card:translate-y-0 group-hover/card:opacity-100 group-focus-visible/card:opacity-100">
      <div className="mb-1.5 flex items-center gap-1.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
        <span className="ml-auto flex h-7 w-7 items-center justify-center rounded-full border border-zinc-400">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-zinc-300">
        {title.match && <span className="font-bold text-green-500">{title.match}% Match</span>}
        {title.maturity && <span className="border border-zinc-500 px-1">{title.maturity}</span>}
        {meta && <span>{meta}</span>}
      </div>
      {title.genres?.length ? (
        <p className="mt-0.5 truncate text-[11px] text-zinc-200">{title.genres.join(" • ")}</p>
      ) : null}
    </div>
  );
}

function LandscapeCard({ title, onSelect, onHover }: { title: Title; onSelect: (t: Title) => void; onHover?: (t: Title) => void }) {
  const first = useFirstAvailable();
  const src = first(title.thumbnail, title.backdrop, title.poster) ?? title.thumbnail;
  return (
    <button
      onClick={() => onSelect(title)}
      onMouseEnter={() => onHover?.(title)}
      onFocus={() => onHover?.(title)}
      className={`${cardBase} aspect-video w-[44vw] sm:w-[30vw] md:w-[23vw] lg:w-[18.5vw]`}
      aria-label={title.title}
    >
      <SmartImage src={src} alt={title.title} label={title.title} sizes={SIZES.landscape} compact />
      <Badges title={title} />
      <span className="absolute bottom-2 left-2.5 right-2.5 truncate text-left text-sm font-extrabold uppercase tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] transition group-hover/card:opacity-0">
        {first(title.thumbnail, title.backdrop, title.poster) ? title.title : ""}
      </span>
      <HoverInfo title={title} />
    </button>
  );
}

function PosterCard({ title, onSelect, onHover }: { title: Title; onSelect: (t: Title) => void; onHover?: (t: Title) => void }) {
  const first = useFirstAvailable();
  const src = first(title.poster, title.thumbnail) ?? title.poster;
  return (
    <button
      onClick={() => onSelect(title)}
      onMouseEnter={() => onHover?.(title)}
      onFocus={() => onHover?.(title)}
      className={`${cardBase} aspect-[2/3] w-[31vw] sm:w-[22vw] md:w-[17vw] lg:w-[13.5vw]`}
      aria-label={title.title}
    >
      <SmartImage src={src} alt={title.title} label={title.title} sizes={SIZES.poster} compact />
      <Badges title={title} />
      {/* Title over the poster (hidden when the placeholder already shows it, and on hover). */}
      {first(title.poster, title.thumbnail) && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent px-2.5 pb-2.5 pt-10 text-left text-sm font-extrabold uppercase leading-tight tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] transition group-hover/card:opacity-0">
          {title.title}
        </span>
      )}
      <HoverInfo title={title} />
    </button>
  );
}

function RankedCard({
  rank,
  title,
  onSelect,
  onHover,
}: {
  rank: number;
  title: Title;
  onSelect: (t: Title) => void;
  onHover?: (t: Title) => void;
}) {
  const first = useFirstAvailable();
  const src = first(title.poster, title.thumbnail) ?? title.poster;
  return (
    <button
      onClick={() => onSelect(title)}
      onMouseEnter={() => onHover?.(title)}
      onFocus={() => onHover?.(title)}
      className="group/card relative ml-[8vw] scroll-ml-[8vw] shrink-0 snap-start rounded-md outline-none ring-white transition duration-300 ease-out hover:z-10 hover:scale-[1.06] focus-visible:ring-2 sm:ml-[4.5vw] sm:scroll-ml-[4.5vw] md:ml-[3.5vw] md:scroll-ml-[3.5vw] lg:ml-[3vw] lg:scroll-ml-[3vw]"
      aria-label={`#${rank} ${title.title}`}
    >
      <span className="relative block aspect-[2/3] w-[31vw] overflow-hidden rounded-md bg-zinc-900 sm:w-[22vw] md:w-[17vw] lg:w-[13.5vw]">
        <SmartImage src={src} alt={title.title} label={title.title} sizes={SIZES.poster} compact />
        {/* Hidden when the placeholder already shows the title. */}
        {first(title.poster, title.thumbnail) && (
          <span className="absolute inset-x-0 top-0 block bg-gradient-to-b from-black/80 to-transparent px-2.5 pb-8 pt-2.5 text-left text-xs font-extrabold uppercase leading-tight tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] sm:text-sm">
            {title.title}
          </span>
        )}
      </span>
      {/* Outlined rank number, bottom-left, hanging over the poster's left edge (Netflix style). */}
      <span
        className="pointer-events-none absolute bottom-0 left-0 z-10 -translate-x-[45%] select-none text-[18vw] font-black leading-[0.8] text-[#0a0a0a] sm:text-[13vw] md:text-[10vw] lg:text-[8vw]"
        style={{ WebkitTextStroke: "1.5px #fff" }}
        aria-hidden
      >
        {rank}
      </span>
    </button>
  );
}

/* ----------------------------------------------------------- Memories row */

export function MemoriesRow({
  title,
  memories,
  onOpen,
}: {
  title: string;
  memories: Memory[];
  onOpen: (index: number) => void;
}) {
  if (!memories.length) return null;
  return (
    <RowShell title={title}>
      {memories.map((m, i) => (
        <button
          key={m.src + i}
          onClick={() => onOpen(i)}
          className={`${cardBase} aspect-[3/4] w-[38vw] sm:w-[26vw] md:w-[20vw] lg:w-[15vw]`}
          aria-label={m.caption ?? `Memory ${i + 1}`}
        >
          <SmartImage
            src={m.src}
            alt={m.caption ?? "Memory"}
            label=""
            kind="photo"
            sizes={SIZES.landscape}
            compact
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2.5 pt-8 text-left">
            {m.caption && <p className="truncate text-sm font-bold">{m.caption}</p>}
            {m.date && <p className="text-[11px] text-zinc-300">{m.date}</p>}
          </div>
        </button>
      ))}
    </RowShell>
  );
}
