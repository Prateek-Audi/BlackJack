import { useGameStore } from '../store/gameStore';
import { Trophy, TrendingUp, Target, Award } from 'lucide-react';

interface StatisticsProps {
  playerId?: string;
}

export function Statistics({ playerId }: StatisticsProps) {
  const { players } = useGameStore();

  const displayPlayers = playerId
    ? players.filter((p) => p.id === playerId)
    : players.filter((p) => p.stats.totalGames > 0);

  const sortedPlayers = [...displayPlayers].sort((a, b) => b.chips - a.chips);

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-medium">
          {playerId ? 'Your Statistics' : 'Leaderboard & Statistics'}
        </h2>
      </div>

      {sortedPlayers.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">No statistics available yet</p>
      ) : (
        <div className="space-y-4">
          {sortedPlayers.map((player, index) => {
            const winRate =
              player.stats.totalGames > 0
                ? ((player.stats.wins / player.stats.totalGames) * 100).toFixed(1)
                : '0.0';

            return (
              <div
                key={player.id}
                className={`p-4 rounded-lg border ${
                  index === 0 && !playerId
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-secondary/30 border-border'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {!playerId && (
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground'
                        }`}
                      >
                        {index + 1}
                      </div>
                    )}
                    <div>
                      <h3 className="font-medium text-lg">{player.name}</h3>
                      <p className="text-sm text-muted-foreground font-mono">
                        {player.chips} chips
                      </p>
                    </div>
                  </div>
                  {index === 0 && !playerId && <Trophy className="w-6 h-6 text-primary" />}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  <div className="bg-background/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Games</span>
                    </div>
                    <p className="text-xl font-mono">{player.stats.totalGames}</p>
                  </div>

                  <div className="bg-background/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Win Rate</span>
                    </div>
                    <p className="text-xl font-mono">{winRate}%</p>
                  </div>

                  <div className="bg-background/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Award className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Blackjacks</span>
                    </div>
                    <p className="text-xl font-mono">{player.stats.blackjacks}</p>
                  </div>

                  <div className="bg-background/50 rounded-lg p-3">
                    <div className="flex items-center gap-2 mb-1">
                      <Trophy className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Best</span>
                    </div>
                    <p className="text-xl font-mono">{player.stats.highestChips}</p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-4 text-center">
                  <div>
                    <p className="text-sm text-muted-foreground">Wins</p>
                    <p className="text-lg font-mono text-primary">{player.stats.wins}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Losses</p>
                    <p className="text-lg font-mono text-destructive">{player.stats.losses}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Draws</p>
                    <p className="text-lg font-mono text-muted-foreground">{player.stats.draws}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-border">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Total Profit/Loss</span>
                    <span
                      className={`text-lg font-mono ${
                        player.stats.totalProfit > 0
                          ? 'text-primary'
                          : player.stats.totalProfit < 0
                            ? 'text-destructive'
                            : 'text-muted-foreground'
                      }`}
                    >
                      {player.stats.totalProfit > 0 ? '+' : ''}
                      {player.stats.totalProfit}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
