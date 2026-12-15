import picks from "@/data/picks.json";
import { Feed } from "@/components/Feed";
import { toCard, type FeedCard, type Pick } from "@/lib/feed";

const cards = (picks as Pick[]).map(toCard).filter((card): card is FeedCard => card !== null);

export default function FeedPage() {
  return <Feed cards={cards} />;
}
