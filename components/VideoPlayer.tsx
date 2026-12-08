"use client";

import { useEffect, useState } from "react";
import Intro from "./Intro";
import { MediaPlaceholder, SmartImage, useMediaAvailable, useMediaUrl } from "./media";

export type PlayRequest = {
  src?: string;
  title: string;
  subtitle?: string;
  /** Image shown before the video starts / when it is missing. */
  poster?: string;
};

/**
 * Full-screen player. It is only mounted while something is playing, so no
 * video bytes are downloaded until the visitor presses Play.
 */
export default function VideoPlayer({
  request,
  onClose,
  introSrc,
  brandName,
}: {
  request: PlayRequest;
  onClose: () => void;
  /** Optional intro clip played first, every time, before the real video. */
  introSrc?: string;
  brandName: string;
}) {
  const available = useMediaAvailable();
  const url = useMediaUrl();
  const [failed, setFailed] = useState(false);
  const playable = available(request.src) && !failed;
  const [introDone, setIntroDone] = useState(false);
  const showIntro = playable && !!introSrc && !introDone;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black" role="dialog" aria-modal aria-label={request.title}>
      {showIntro ? (
        <Intro src={introSrc!} brandName={brandName} onDone={() => setIntroDone(true)} />
      ) : playable ? (
        <video
          key={request.src}
          className="h-full w-full bg-black object-contain"
          src={url(request.src!)}
          poster={available(request.poster) ? url(request.poster) : undefined}
          controls
          autoPlay
          playsInline
          preload="auto"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          {available(request.poster) ? (
            <div className="absolute inset-0 opacity-30">
              <SmartImage src={request.poster} alt="" sizes="100vw" />
            </div>
          ) : (
            <MediaPlaceholder kind="video" icon={false} className="opacity-60" />
          )}
          <div className="relative z-10 max-w-md px-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-red-500">Coming soon</p>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">{request.title}</h2>
            {request.subtitle && <p className="mt-1 text-zinc-300">{request.subtitle}</p>}
            <p className="mt-4 text-zinc-400">This video hasn&apos;t been added yet. Check back soon!</p>
            {process.env.NODE_ENV === "development" && request.src && (
              <p className="mt-4 rounded bg-black/60 px-3 py-2 font-mono text-xs text-zinc-300">
                {failed ? "Browser could not play: " : "Add the file: "}public{request.src}
                {failed && <span className="block pt-1 text-zinc-500">Tip: use .mp4 (H.264 video, AAC audio)</span>}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-4 bg-gradient-to-b from-black/80 to-transparent p-4 sm:p-6">
        <button
          onClick={onClose}
          className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-white/10"
          aria-label="Back"
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold">{request.title}</p>
          {request.subtitle && <p className="truncate text-sm text-zinc-400">{request.subtitle}</p>}
        </div>
      </div>
    </div>
  );
}
