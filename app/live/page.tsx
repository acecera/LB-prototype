import { LiveScreen } from "@/components/LiveScreen";
import { kalshiGames } from "@/lib/kalshi-live";
import { groupGames } from "@/lib/live";
import { sportradarScores } from "@/lib/sportradar";

export const revalidate = 30;

export default async function LivePage() {
  const [games, scores] = await Promise.all([kalshiGames(), sportradarScores()]);
  const withScores = games.map((game) => ({ ...game, score: scores.get(game.key) }));
  return <LiveScreen groups={groupGames(withScores, new Date())} hasScores={scores.size > 0} />;
}
