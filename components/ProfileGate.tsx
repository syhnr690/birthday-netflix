"use client";

import type { Profile } from "@/data/types";
import { ProfileImage } from "./Navbar";

export default function ProfileGate({
  brandName,
  profiles,
  onSelect,
}: {
  brandName: string;
  profiles: Profile[];
  onSelect: (p: Profile) => void;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-[#141414] px-4 animate-[fadeIn_.3s_ease-out]">
      <span className="absolute left-4 top-5 text-2xl font-black text-red-600 sm:left-12 sm:text-3xl">{brandName}</span>
      <h1 className="text-center text-3xl font-medium sm:text-5xl">Who&apos;s watching?</h1>
      <ul className="mt-8 flex flex-wrap justify-center gap-4 sm:mt-10 sm:gap-8">
        {profiles.map((p) => (
          <li key={p.name}>
            <button onClick={() => onSelect(p)} className="group flex w-24 flex-col items-center gap-3 outline-none sm:w-36">
              <span
                className="relative aspect-square w-full overflow-hidden rounded-md ring-white transition group-hover:ring-4 group-focus-visible:ring-4"
                style={{ background: p.color }}
              >
                <ProfileImage profile={p} />
              </span>
              <span className="text-sm text-zinc-400 transition group-hover:text-white sm:text-lg">{p.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
