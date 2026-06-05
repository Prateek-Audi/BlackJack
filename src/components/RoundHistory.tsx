import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { History, ChevronDown, ChevronUp } from 'lucide-react';
import { calculateHandValue } from '../lib/deck';

export function RoundHistoryPanel() {
  const { roundHistory } = useGameStore();
  const [expandedRounds, setExpandedRounds] = useState<number[]>([]);

  const toggleRound = (roundNumber: number) => {
    setExpandedRounds((prev) =>
      prev.includes(roundNumber)
        ? prev.filter((r) => r !== roundNumber)
        : [...prev, roundNumber]
    );
  };

  return (
    <div className="bg-card/50 backdrop-blur-sm border border-border rounded-lg p-6">
      <div className="flex items-center gap-2 mb-6">
        <History className="w-6 h-6 text-primary" />
        <h2 className="text-2xl font-medium">Round History</h2>
      </div>

      {roundHistory.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">No rounds played yet</p>
      ) : (
        <div className="space-y-3">
          {[...roundHistory].reverse().map((round) => (
            <div
              key={round.roundNumber}
              className="bg-secondary/30 border border-border rounded-lg overflow-hidden"
            >
              <div
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-secondary/50 transition-colors"
                onClick={() => toggleRound(round.roundNumber)}
              >
                <div className="flex items-center gap-4">
                  <div className="bg-primary/20 border border-primary/40 rounded-full w-10 h-10 flex items-center justify-center font-mono font-bold">
                    {round.roundNumber}
                  </div>
                  <div>
                    <h3 className="font-medium">Round #{round.roundNumber}</h3>
                    <p className="text-sm text-muted-foreground">
                      {round.players.length} player{round.players.length !== 1 ? 's' : ''} • Dealer:{' '}
                      {round.dealerValue}
                    </p>
                  </div>
                </div>
                {expandedRounds.includes(round.roundNumber) ? (
                  <ChevronUp className="w-5 h-5 text-muted-foreground" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-muted-foreground" />
                )}
              </div>

              {expandedRounds.includes(round.roundNumber) && (
                <div className="p-4 pt-0 space-y-3">
                  <div className="bg-background/50 rounded-lg p-3">
                    <p className="text-sm text-muted-foreground mb-2">Dealer Hand</p>
                    <div className="flex items-center gap-2">
                      <p className="font-mono">
                        {round.dealerHand.map((c) => `${c.rank}${c.suit[0]}`).join(' ')} ={' '}
                        {round.dealerValue}
                        {round.dealerValue > 21 && ' (BUST)'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Players</p>
                    {round.players.map((player) => (
                      <div
                        key={player.id}
                        className="bg-background/50 rounded-lg p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{player.name}</span>
                          <span
                            className={`text-sm font-medium ${
                              player.result === 'Won'
                                ? 'text-primary'
                                : player.result === 'Lost'
                                  ? 'text-destructive'
                                  : 'text-muted-foreground'
                            }`}
                          >
                            {player.result}
                          </span>
                        </div>
                        {player.hands.map((hand, i) => (
                          <div key={i} className="text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Hand {player.hands.length > 1 ? i + 1 : ''}:
                              </span>
                              <span className="font-mono">
                                {hand.cards.map((c) => `${c.rank}${c.suit[0]}`).join(' ')} ={' '}
                                {calculateHandValue(hand.cards).value}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Bet:</span>
                              <span className="font-mono">{hand.bet}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Status:</span>
                              <span className="font-mono capitalize">{hand.status}</span>
                            </div>
                          </div>
                        ))}
                        <div className="flex justify-between pt-2 border-t border-border">
                          <span className="text-muted-foreground">Payout:</span>
                          <span className="font-mono text-primary">{player.payout}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
