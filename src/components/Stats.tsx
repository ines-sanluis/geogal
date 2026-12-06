import { useEffect, useState } from "react";
import { GameStats, getStats, recordResult } from "../utils/stats";

// Records today's result (once) and shows the player's statistics
function Stats({ game, won }: { game: string; won: boolean }) {
  const [stats, setStats] = useState<GameStats>(() => getStats(game));

  useEffect(() => {
    setStats(recordResult(game, won));
  }, [game, won]);

  const items = [
    { label: "Xogadas", value: stats.played },
    {
      label: "% vitorias",
      value: stats.played ? Math.round((stats.won / stats.played) * 100) : 0,
    },
    { label: "Racha", value: stats.streak },
    { label: "Mellor racha", value: stats.maxStreak },
  ];

  return (
    <dl className="grid grid-cols-4 gap-2 w-full text-center">
      {items.map((item) => (
        <div key={item.label} className="bg-blue-50 rounded-lg py-2">
          <dt className="text-xs text-blue-900">{item.label}</dt>
          <dd className="text-2xl font-bold text-blue-950">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default Stats;
