import BrowseApp from "@/components/BrowseApp";
import content from "@/data/content";
import { scanAssets } from "@/lib/media.server";

// All homepage content lives in data/content.ts — edit that file, not this one.
export default function Home() {
  const assets = scanAssets(content);
  return <BrowseApp content={content} assets={assets} />;
}
