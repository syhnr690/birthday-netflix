"use client";

import { useCallback, useMemo, useState } from "react";
import type { Episode, Profile, SiteContent, Title } from "@/data/types";
import type { AssetReport } from "@/lib/media.server";
import DetailsModal from "./DetailsModal";
import Hero from "./Hero";
import Intro from "./Intro";
import Lightbox from "./Lightbox";
import { MediaProvider } from "./media";
import Navbar from "./Navbar";
import ProfileGate from "./ProfileGate";
import { MemoriesRow, TitleRow } from "./Row";
import VideoPlayer, { type PlayRequest } from "./VideoPlayer";

/**
 * The whole homepage. Everything it shows comes from `content` (data/content.ts);
 * `assets` says which referenced files exist in /public (and their versions).
 */
export default function BrowseApp({ content, assets }: { content: SiteContent; assets: AssetReport }) {
  const { site, hero, titles, rows, memories, music, profiles, intro } = content;
  // Intro plays only if it's set in content.ts AND the file actually exists.
  const introSrc = intro?.video && !assets.missing.includes(intro.video) ? intro.video : undefined;
  const [openingDone, setOpeningDone] = useState(false); // intro when the page opens ("Who's watching?" screen)
  const [introDone, setIntroDone] = useState(false); // intro after a profile is picked

  const byId = useMemo(() => new Map(titles.map((t) => [t.id, t])), [titles]);
  const defaultHeroTitle = byId.get(hero.titleId) ?? titles[0];
  // Hovering a card in any row swaps the banner to that title (and it stays until another is hovered).
  const [hoveredTitle, setHoveredTitle] = useState<Title | null>(null);
  const heroTitle = hoveredTitle ?? defaultHeroTitle;
  // Hero overrides from content.ts only apply to the default title; others use their own image/trailer/description.
  const heroData = hoveredTitle
    ? { ...hero, titleId: hoveredTitle.id, image: undefined, video: undefined, description: undefined }
    : hero;

  const [profile, setProfile] = useState<Profile | undefined>(
    site.showProfileGate && profiles.length ? undefined : profiles[0],
  );
  const [gateOpen, setGateOpen] = useState(site.showProfileGate && profiles.length > 0);
  const openingActive = !!introSrc && site.showProfileGate && !openingDone;
  const profileIntroActive = !!introSrc && !introDone && !gateOpen && (site.showProfileGate ? openingDone : true);
  const [selected, setSelected] = useState<Title | null>(null);
  const [playing, setPlaying] = useState<PlayRequest | null>(null);
  const [photoIndex, setPhotoIndex] = useState<number | null>(null);

  const playTitle = useCallback((t: Title) => {
    if (t.type === "series" && t.episodes?.length) {
      const ep = t.episodes[0];
      setPlaying({
        src: ep.video,
        title: t.title,
        subtitle: `${ep.season ? `S${ep.season}:` : ""}E1 “${ep.title}”`,
        poster: ep.thumbnail ?? t.backdrop ?? t.thumbnail,
      });
    } else {
      setPlaying({ src: t.video, title: t.title, poster: t.backdrop ?? t.thumbnail });
    }
  }, []);

  const playEpisode = useCallback((t: Title, ep: Episode, index: number) => {
    setPlaying({
      src: ep.video,
      title: t.title,
      subtitle: `${ep.season ? `S${ep.season}:` : ""}E${index + 1} “${ep.title}”`,
      poster: ep.thumbnail ?? t.backdrop ?? t.thumbnail,
    });
  }, []);

  const closeDetails = useCallback(() => setSelected(null), []);
  const closePlayer = useCallback(() => setPlaying(null), []);
  const closePhoto = useCallback(() => setPhotoIndex(null), []);

  return (
    <MediaProvider missing={assets.missing} versions={assets.versions}>
      <div id="top" className="min-h-screen overflow-x-hidden bg-[#141414] text-white">
        <Navbar
          brandName={site.brandName}
          profile={profile}
          music={music}
          musicSuspended={!!playing || gateOpen || openingActive || profileIntroActive}
          onSwitchProfile={profiles.length > 1 ? () => setGateOpen(true) : undefined}
        />

        <main>
          {heroTitle && (
            <Hero
              hero={heroData}
              title={heroTitle}
              onPlay={() => playTitle(heroTitle)}
              onMoreInfo={() => setSelected(heroTitle)}
            />
          )}

          <div id="browse" className="relative z-10 -mt-16 space-y-6 pb-24 sm:-mt-28 sm:space-y-10">
            {rows.map((row, i) =>
              row.kind === "memories" ? (
                <div id="memories" key={`m-${i}`} className="scroll-mt-20">
                  <MemoriesRow title={row.title} memories={memories} onOpen={setPhotoIndex} />
                </div>
              ) : (
                <TitleRow
                  key={`t-${i}`}
                  title={row.title}
                  style={row.style}
                  titles={row.titleIds.map((id) => byId.get(id)).filter((t): t is Title => !!t)}
                  onSelect={setSelected}
                  onHover={setHoveredTitle}
                />
              ),
            )}
          </div>

          <footer className="px-4 pb-12 text-center text-sm text-zinc-500 sm:px-12">
            Made with ♥ for {site.recipientName}. Happy Birthday!
          </footer>
        </main>

        {selected && (
          <DetailsModal
            key={selected.id}
            title={selected}
            onClose={closeDetails}
            onPlayTitle={() => playTitle(selected)}
            onPlayEpisode={(ep, idx) => playEpisode(selected, ep, idx)}
          />
        )}

        {photoIndex !== null && (
          <Lightbox memories={memories} index={photoIndex} onChange={setPhotoIndex} onClose={closePhoto} />
        )}

        {playing && (
          <VideoPlayer
            key={`${playing.title}-${playing.src}`}
            request={playing}
            onClose={closePlayer}
            introSrc={intro?.beforeVideos ? introSrc : undefined}
            brandName={site.brandName}
          />
        )}

        {/* 1) Page opens: intro plays first, over the "Who's watching?" screen. The browser may block sound
               here (no click yet) — then it plays muted and any click turns the sound on. */}
        {openingActive && (
          <Intro key="opening" src={introSrc!} brandName={site.brandName} onDone={() => setOpeningDone(true)} />
        )}

        {/* 2) Right AFTER a profile is picked: that click lets the browser play it with sound.
               (If the profile screen is turned off, this is the only intro and plays on load.) */}
        {profileIntroActive && (
          <Intro key="profile" src={introSrc!} brandName={site.brandName} onDone={() => setIntroDone(true)} />
        )}

        {gateOpen && (
          <ProfileGate
            brandName={site.brandName}
            profiles={profiles}
            onSelect={(p) => {
              setProfile(p);
              setGateOpen(false);
            }}
          />
        )}
      </div>
    </MediaProvider>
  );
}
