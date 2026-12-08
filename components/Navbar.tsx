"use client";

import { useEffect, useRef, useState } from "react";
import type { Music, Profile } from "@/data/types";
import { SmartImage, useMediaAvailable, useMediaUrl } from "./media";

export default function Navbar({
  brandName,
  profile,
  music,
  musicSuspended,
  onSwitchProfile,
}: {
  brandName: string;
  profile?: Profile;
  music: Music;
  /** Pause music while a video is playing. */
  musicSuspended: boolean;
  onSwitchProfile?: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 flex h-16 items-center gap-6 px-4 transition-colors duration-500 sm:px-12 lg:h-[68px] lg:px-16 ${
        scrolled ? "bg-[#141414]" : "bg-gradient-to-b from-black/80 to-transparent"
      }`}
    >
      <span className="select-none text-2xl font-black tracking-tight text-red-600 sm:text-3xl" style={{ transform: "scaleY(1.15)" }}>
        {brandName}
      </span>
      <nav className="hidden gap-5 text-sm text-zinc-200 md:flex">
        <a href="#top" className="font-semibold text-white">Home</a>
        <a href="#browse" className="transition hover:text-zinc-400">Movies &amp; Series</a>
        <a href="#memories" className="transition hover:text-zinc-400">Memories</a>
      </nav>
      <div className="ml-auto flex items-center gap-4">
        <MusicButton music={music} suspended={musicSuspended} />
        {profile && (
          <button
            onClick={onSwitchProfile}
            className="relative h-8 w-8 overflow-hidden rounded"
            style={{ background: profile.color }}
            aria-label={`Profile: ${profile.name}. Switch profile`}
            title="Switch profile"
          >
            <ProfileImage profile={profile} />
          </button>
        )}
      </div>
    </header>
  );
}

export function ProfileImage({ profile }: { profile: Profile }) {
  const available = useMediaAvailable();
  if (!available(profile.image)) {
    return (
      <span className="absolute inset-0 flex items-center justify-center text-[0.9em] font-black text-white/90">
        <svg viewBox="0 0 40 40" className="h-full w-full" aria-hidden>
          <rect width="40" height="40" fill={profile.color ?? "#e50914"} />
          <circle cx="13" cy="16" r="2.4" fill="#fff" />
          <circle cx="27" cy="16" r="2.4" fill="#fff" />
          <path d="M11 25c5 5 13 5 18 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  return <SmartImage src={profile.image} alt={profile.name} sizes="160px" compact />;
}

function MusicButton({ music, suspended }: { music: Music; suspended: boolean }) {
  const available = useMediaAvailable();
  const url = useMediaUrl();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const [playing, setPlaying] = useState(false);

  const getAudio = () => {
    // Created lazily so the song is not downloaded until it is needed.
    if (!audioRef.current) {
      audioRef.current = new Audio(url(music.src!));
      audioRef.current.loop = true;
    }
    return audioRef.current;
  };

  // Starts by itself as soon as nothing else is playing (intro / video / profile screen).
  // If the browser blocks autoplay, the first click / touch / key press anywhere starts it.
  useEffect(() => {
    if (!available(music.src)) return;
    if (suspended) {
      audioRef.current?.pause();
      return;
    }
    if (userPausedRef.current) return;
    const a = getAudio();
    const start = () => {
      if (userPausedRef.current) return;
      a.play().then(() => setPlaying(true)).catch(() => {});
    };
    const retry = () => start();
    a.play().then(() => setPlaying(true)).catch(() => {
      window.addEventListener("pointerdown", retry, { once: true });
      window.addEventListener("keydown", retry, { once: true });
    });
    return () => {
      window.removeEventListener("pointerdown", retry);
      window.removeEventListener("keydown", retry);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [suspended, music.src, available]);

  if (!available(music.src)) return null;

  const toggle = () => {
    const a = getAudio();
    if (playing) {
      userPausedRef.current = true;
      a.pause();
      setPlaying(false);
    } else {
      userPausedRef.current = false;
      a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  };

  return (
    <button
      onClick={toggle}
      className={`flex h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition ${
        playing ? "border-red-600 bg-red-600/20 text-white" : "border-white/40 text-zinc-200 hover:border-white"
      }`}
      title={music.title ? `${playing ? "Pause" : "Play"}: ${music.title}` : "Music"}
      aria-pressed={playing}
    >
      <span className={`flex h-3 items-end gap-[2px] ${playing ? "" : "opacity-70"}`} aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className={`w-[3px] rounded-sm bg-current ${playing ? "animate-[eq_0.9s_ease-in-out_infinite]" : "h-1.5"}`}
            style={{ animationDelay: `${i * 0.2}s`, height: playing ? undefined : `${4 + i * 3}px` }}
          />
        ))}
      </span>
      <span className="hidden sm:inline">{playing ? music.title ?? "Playing" : "Play music"}</span>
    </button>
  );
}
