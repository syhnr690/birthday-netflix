"use client";

import { useEffect, useRef, useState } from "react";
import { useMediaUrl } from "./media";

/**
 * Full-screen intro video that plays before the site (like the Netflix "tudum").
 * It starts by itself. Browsers can block autoplay WITH sound on a fresh page
 * load, so in that case it plays muted instead and a "Tap for sound" button
 * (or any click / key press) turns the sound on.
 */
export default function Intro({
  src,
  onDone,
}: {
  src: string;
  /** Kept for callers; no longer needed now that nothing waits for a tap. */
  brandName?: string;
  onDone: () => void;
}) {
  const url = useMediaUrl();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(false);
  const [started, setStarted] = useState(false);
  // Keep the latest onDone without re-running the start-up effect on every render.
  const doneRef = useRef(onDone);
  useEffect(() => {
    doneRef.current = onDone;
  });

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.play().catch(() => {
      // Sound blocked by the browser: play silently instead of waiting for a tap.
      v.muted = true;
      setMuted(true);
      v.play().catch(() => doneRef.current());
    });
  }, []);

  // While muted, the first click / touch / key press anywhere turns the sound on.
  useEffect(() => {
    if (!muted) return;
    const unmute = () => {
      const v = videoRef.current;
      if (v) v.muted = false;
      setMuted(false);
    };
    window.addEventListener("pointerdown", unmute, { once: true });
    window.addEventListener("keydown", unmute, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unmute);
      window.removeEventListener("keydown", unmute);
    };
  }, [muted]);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={url(src)}
        className={`h-full w-full object-contain transition-opacity duration-500 ${started ? "opacity-100" : "opacity-0"}`}
        playsInline
        preload="auto"
        onPlaying={() => setStarted(true)}
        onEnded={onDone}
        onError={onDone}
      />

      {muted && (
        <p className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full bg-white/10 px-4 py-2 text-sm text-white backdrop-blur">
          🔇 Tap anywhere for sound
        </p>
      )}

      <button
        onClick={onDone}
        className="absolute bottom-6 right-6 rounded border border-white/40 bg-black/40 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10 sm:bottom-10 sm:right-10"
      >
        Skip
      </button>
    </div>
  );
}
