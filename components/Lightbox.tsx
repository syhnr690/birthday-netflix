"use client";

import { useEffect } from "react";
import type { Memory } from "@/data/types";
import { SmartImage } from "./media";

export default function Lightbox({
  memories,
  index,
  onChange,
  onClose,
}: {
  memories: Memory[];
  index: number;
  onChange: (i: number) => void;
  onClose: () => void;
}) {
  const m = memories[index];
  const go = (d: number) => onChange((index + d + memories.length) % memories.length);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onChange((index + 1) % memories.length);
      if (e.key === "ArrowLeft") onChange((index - 1 + memories.length) % memories.length);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, memories.length, onChange, onClose]);

  if (!m) return null;
  return (
    <div
      className="fixed inset-0 z-[65] flex flex-col bg-black/95 animate-[fadeIn_.2s_ease-out]"
      role="dialog"
      aria-modal
      aria-label="Photo memories"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between p-4 text-sm text-zinc-400">
        <span>
          {index + 1} / {memories.length}
        </span>
        <button onClick={onClose} className="rounded-full p-2 transition hover:bg-white/10" aria-label="Close">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div
        className="flex min-h-0 flex-1 items-center justify-center px-4 sm:px-20"
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        {/* Portrait (3:4) card that always keeps its shape, on phones and desktop. */}
        <div
          className="relative aspect-[3/4] w-full overflow-hidden rounded-lg bg-zinc-900 shadow-2xl"
          // Width = whichever is smaller: the screen width, or what the available height allows at 3:4.
          style={{ maxWidth: "min(100%, calc((100dvh - 10rem) * 0.75))" }}
        >
          <SmartImage
            key={m.src}
            src={m.src}
            alt={m.caption ?? "Memory"}
            label={m.caption ?? "Memory"}
            kind="photo"
            sizes="(max-width: 640px) 90vw, 60vh"
          />
        </div>
      </div>
      <div className="p-5 text-center">
        {m.caption && <p className="text-lg font-bold">{m.caption}</p>}
        {m.date && <p className="text-sm text-zinc-400">{m.date}</p>}
      </div>
      {memories.length > 1 && (
        <>
          <button
            onClick={() => go(-1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 transition hover:bg-white/10"
            aria-label="Previous photo"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
          <button
            onClick={() => go(1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 transition hover:bg-white/10"
            aria-label="Next photo"
          >
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
