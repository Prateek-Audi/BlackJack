import { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { PlayingCard } from './PlayingCard';
import { calculateHandValue, canSplit } from '../lib/deck';
import { LogOut, BarChart3, Settings, Coins, Crown, X } from 'lucide-react';
import { Statistics } from './Statistics';
import { SettingsPanel } from './SettingsPanel';
import { toast } from 'sonner';
import { motion } from 'motion/react';

const CHIP_CONFIG = [
  { value: 1, bg: '#111827', stripe: '#374151', ring: '#9ca3af' },
  { value: 5, bg: '#b91c1c', stripe: '#ef4444', ring: '#fca5a5' },
  { value: 25, bg: '#15803d', stripe: '#22c55e', ring: '#86efac' },
  { value: 50, bg: '#b45309', stripe: '#f59e0b', ring: '#fcd34d' },
  { value: 100, bg: '#1d4ed8', stripe: '#3b82f6', ring: '#93c5fd' },
  { value: 500, bg: '#7e22ce', stripe: '#a855f7', ring: '#d8b4fe' },
];

function CasinoChip({ value, onClick, disabled }: { value: number; onClick: () => void; disabled: boolean }) {
  const cfg = CHIP_CONFIG.find(c => c.value === value)!;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={`+${value} chips`}
      className={`relative w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center select-none ${!disabled
        ? 'hover:-translate-y-1 active:translate-y-0 transition-transform duration-150 cursor-pointer'
        : 'cursor-not-allowed opacity-40'
        }`}
      style={{
        background: `radial-gradient(circle at 35% 35%, ${cfg.stripe}, ${cfg.bg})`,
        border: `2.5px solid ${cfg.ring}`,
        boxShadow: `0 4px 8px rgba(0,0,0,0.5), inset 0 1px 2px rgba(255,255,255,0.15)`,
      }}
    >
      <div
        className="absolute inset-[5px] rounded-full border border-dashed"
        style={{ borderColor: `${cfg.ring}60` }}
      />
      <span className="relative z-10 text-white font-bold text-[11px] font-mono">
        {value >= 1000 ? `${value / 1000}K` : value}
      </span>
    </button>
  );
}

function HandStatusBadge({ status }: { status: string }) {
  const badges: Record<string, { text: string; cls: string }> = {
    blackjack: { text: 'BLACKJACK! ★', cls: 'bg-primary text-primary-foreground' },
    won: { text: 'YOU WIN', cls: 'bg-primary text-primary-foreground' },
    bust: { text: 'BUST', cls: 'bg-destructive text-white' },
    lost: { text: 'LOST', cls: 'bg-destructive/80 text-white' },
    push: { text: 'PUSH', cls: 'bg-secondary text-secondary-foreground' },
    surrender: { text: 'SURRENDERED', cls: 'bg-secondary text-secondary-foreground' },
    stand: { text: 'STAND', cls: 'bg-secondary text-secondary-foreground' },
  };
  const b = badges[status];
  if (!b) return null;
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wider ${b.cls}`}>
      {b.text}
    </span>
  );
}

export function PlayerDashboard() {
  const {
    currentUser,
    players,
    dealerHand,
    gamePhase,
    currentPlayerIndex,
    placeBet,
    placeInsurance,
    skipInsurance,
    hit,
    stand,
    doubleDown,
    split,
    surrender,
    setCurrentHandIndex,
    logout,
    startRound,
    resetRound,
  } = useGameStore();

  const [stagingBet, setStagingBet] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const player = players.find(p => p.id === currentUser?.id);
  const activePlayers = players.filter(p => p.hands.length > 0 && p.hands[0].bet > 0);
  const currentHand = player?.hands[player.currentHandIndex ?? 0];
  const hasSplitHands = (player?.hands.length ?? 0) > 1;
  const isMyTurn =
    activePlayers[currentPlayerIndex]?.id === currentUser?.id &&
    gamePhase === 'playing' &&
    currentHand?.status === 'playing';
  const isInsuranceDecision =
    activePlayers[currentPlayerIndex]?.id === currentUser?.id &&
    gamePhase === 'insurance';

  useEffect(() => {
    if (!player) return;
    const selected = player.hands[player.currentHandIndex ?? 0];
    if (selected?.status !== 'playing') {
      const nextPlayableIndex = player.hands.findIndex((hand) => hand.status === 'playing');
      if (nextPlayableIndex !== -1 && nextPlayableIndex !== player.currentHandIndex) {
        setCurrentHandIndex(player.id, nextPlayableIndex);
      }
    }
  }, [player, setCurrentHandIndex]);
  const dealerValue = dealerHand.length > 0 ? calculateHandValue(dealerHand).value : 0;
  const otherPlayers = players.filter(p => p.id !== currentUser?.id);

  const addToStagingBet = (chipVal: number) => {
    if (!player) return;
    if (stagingBet + chipVal > player.chips) {
      toast.error('Insufficient chips');
      return;
    }
    setStagingBet(prev => prev + chipVal);
  };

  const confirmBet = () => {
    if (!player || stagingBet <= 0) return;
    const success = placeBet(player.id, stagingBet);
    if (success) {
      toast.success(`Bet placed: ${stagingBet} chips`);
      setStagingBet(0);
    } else {
      toast.error('Unable to place bet right now');
    }
  };

  if (!player) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'linear-gradient(180deg, #060908, #0a1a0d)' }}
      >
        <div className="text-center p-8 bg-card/50 backdrop-blur-sm rounded-2xl border border-border">
          <Crown className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-xl font-medium">Not at the table yet</p>
          <p className="text-sm text-muted-foreground mt-1">Wait for the dealer to add you</p>
          <button
            onClick={() => logout()}
            className="mt-6 px-6 py-2 bg-secondary text-secondary-foreground rounded-lg hover:opacity-90 transition-opacity text-sm"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  const currentBet = currentHand?.bet ?? 0;
  const canBet = gamePhase === 'waiting' && currentBet === 0;
  const hasBetPlaced = gamePhase === 'waiting' && currentBet > 0;
  const canStartGuestRound = currentUser?.role === 'guest' && gamePhase === 'waiting' && currentBet > 0;

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #060908 0%, #091409 100%)' }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-20 flex items-center justify-between px-4 py-3 border-b border-border/40"
        style={{ background: 'rgba(6,9,8,0.95)', backdropFilter: 'blur(12px)' }}
      >
        <div>
          <h1
            className="text-xl leading-none"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)' }}
          >
            {player.name}
          </h1>
          <div className="flex items-center gap-2 mt-0.5">
            <Coins className="w-3.5 h-3.5 text-primary" />
            <span className="font-mono text-primary font-bold">{player.chips.toLocaleString()}</span>
            <span className="text-muted-foreground text-xs">chips</span>
            {currentBet > 0 && (
              <span className="text-xs text-muted-foreground font-mono">
                | bet: {currentBet}
              </span>
            )}
          </div>
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setShowStats(!showStats)}
            className={`p-2 rounded-lg transition-colors ${showStats
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary/70 text-muted-foreground hover:text-foreground'
              }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 bg-secondary/70 text-muted-foreground rounded-lg hover:text-foreground transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={() => logout()}
            className="p-2 bg-destructive/20 text-destructive-foreground rounded-lg hover:bg-destructive/30 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {showStats && (
        <div className="border-b border-border/40 p-4">
          <Statistics playerId={player.id} />
        </div>
      )}

      {/* Main */}
      <main className="flex-1 flex flex-col items-center px-4 py-6 gap-5">
        {/* Casino table */}
        <div
          className="w-full max-w-xl relative"
          style={{
            background:
              'radial-gradient(ellipse 100% 80% at 50% 40%, #1e7a3d 0%, #0f5c28 55%, #0a3d1c 100%)',
            borderRadius: '50% / 40%',
            border: '5px solid #7a5c14',
            boxShadow:
              '0 20px 60px rgba(0,0,0,0.8), inset 0 0 80px rgba(0,0,0,0.3)',
            padding: '32px 28px',
          }}
        >
          {/* Inset shadow */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              borderRadius: '50% / 40%',
              boxShadow:
                'inset 0 0 40px rgba(0,0,0,0.4), inset 0 2px 10px rgba(255,255,255,0.04)',
            }}
          />

          {/* Table rule text */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <span
              className="text-[9px] uppercase tracking-[0.25em] font-mono"
              style={{ color: 'rgba(255,255,255,0.15)' }}
            >
              Blackjack Pays 3 to 2
            </span>
          </div>

          <div className="relative z-10 flex flex-col items-center gap-7">
            {/* Dealer */}
            <div className="flex flex-col items-center gap-2">
              <div className="flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" style={{ color: 'rgba(212,175,55,0.6)' }} />
                <span
                  className="text-xs uppercase tracking-[0.2em] font-medium"
                  style={{ color: 'rgba(255,255,255,0.45)' }}
                >
                  Dealer
                </span>
                {dealerHand.length > 0 && (
                  <span
                    className="font-mono text-xs px-2 py-0.5 rounded ml-1"
                    style={{ background: 'rgba(0,0,0,0.35)', color: 'rgba(255,255,255,0.65)' }}
                  >
                    {dealerHand.some(c => c.faceDown)
                      ? '?'
                      : dealerValue > 21
                        ? `${dealerValue} BUST`
                        : dealerValue}
                  </span>
                )}
              </div>
              <div className="flex gap-1.5 justify-center flex-wrap min-h-[56px] items-center">
                {dealerHand.length > 0 ? (
                  dealerHand.map((card, i) => <PlayingCard key={i} card={card} index={i} size="sm" />)
                ) : (
                  <div className="flex gap-1.5">
                    {[0, 1].map(i => (
                      <div
                        key={i}
                        className="w-10 h-14 rounded-lg"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px dashed rgba(255,255,255,0.08)',
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Phase divider */}
            <div className="flex items-center gap-3 w-full max-w-[280px]">
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.12)' }} />
              <span
                className="text-[10px] uppercase tracking-[0.2em] font-mono whitespace-nowrap"
                style={{ color: 'rgba(255,255,255,0.25)' }}
              >
                {gamePhase === 'waiting'
                  ? 'Place Bets'
                  : gamePhase === 'playing' && isMyTurn
                    ? 'Your Turn'
                    : gamePhase === 'playing'
                      ? 'Playing...'
                      : gamePhase === 'dealer-turn'
                        ? "Dealer's Turn"
                        : gamePhase === 'finished'
                          ? 'Round Over'
                          : gamePhase}
              </span>
              <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.12)' }} />
            </div>

            {/* Player hand */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex gap-2 justify-center flex-wrap min-h-[84px] items-center">
                {hasSplitHands ? (
                  <div className="grid gap-3 w-full">
                    {player!.hands.map((hand, index) => (
                      <div
                        key={index}
                        className={`rounded-3xl border p-4 ${index === player!.currentHandIndex
                          ? 'border-primary bg-primary/5'
                          : 'border-border/30 bg-card/30'
                          }`}
                      >
                        <div className="flex items-center justify-between mb-3 gap-3">
                          <div className="text-sm font-semibold">
                            Hand {index + 1}
                          </div>
                          <button
                            onClick={() => setCurrentHandIndex(player!.id, index)}
                            className={`text-xs rounded-full px-3 py-1 font-semibold transition ${index === player!.currentHandIndex
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-secondary/20 text-muted-foreground hover:bg-secondary/40'
                              }`}
                          >
                            {index === player!.currentHandIndex ? 'Selected' : 'View'}
                          </button>
                        </div>
                        <div className="flex gap-2 justify-center flex-wrap mb-3">
                          {hand.cards.length > 0 ? (
                            hand.cards.map((card, i) => (
                              <PlayingCard key={i} card={card} index={i} size="md" />
                            ))
                          ) : (
                            <div className="flex gap-2">
                              {[0, 1].map((placeholder) => (
                                <div
                                  key={placeholder}
                                  className="w-[60px] h-[84px] rounded-lg"
                                  style={{
                                    background: 'rgba(255,255,255,0.04)',
                                    border: '1px dashed rgba(255,255,255,0.08)',
                                  }}
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Bet {hand.bet}</span>
                          <span>
                            {hand.cards.length > 0 ? calculateHandValue(hand.cards).value : '--'}
                          </span>
                        </div>
                        {hand.insurance !== undefined && (
                          <div className="mt-1 text-[11px] text-primary/80">
                            Insurance: {hand.insurance}
                          </div>
                        )}
                        <div className="mt-2 text-xs text-muted-foreground">
                          {hand.status !== 'playing' && hand.status !== 'stand'
                            ? hand.status.toUpperCase()
                            : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : currentHand && currentHand.cards.length > 0 ? (
                  currentHand.cards.map((card, i) => (
                    <PlayingCard key={i} card={card} index={i} size="md" />
                  ))
                ) : (
                  <div className="flex gap-2">
                    {[0, 1].map(i => (
                      <div
                        key={i}
                        className="w-[60px] h-[84px] rounded-lg"
                        style={{
                          background: 'rgba(255,255,255,0.04)',
                          border: '1px dashed rgba(255,255,255,0.08)',
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>

              {currentHand && (
                <div className="flex items-center gap-2 flex-wrap justify-center">
                  {currentHand.cards.length > 0 && (
                    <span className="text-2xl font-mono font-bold text-white">
                      {calculateHandValue(currentHand.cards).value}
                    </span>
                  )}
                  <HandStatusBadge status={currentHand.status} />
                  {isMyTurn && (
                    <motion.span
                      animate={{ opacity: [1, 0.35, 1] }}
                      transition={{ duration: 1.4, repeat: Infinity }}
                      className="px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wider bg-primary text-primary-foreground"
                    >
                      YOUR TURN
                    </motion.span>
                  )}
                </div>
              )}

              {currentHand && currentHand.bet > 0 && (
                <div
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full"
                  style={{
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid rgba(212,175,55,0.2)',
                  }}
                >
                  <Coins className="w-3 h-3 text-primary" />
                  <span className="text-xs font-mono text-primary font-bold">{currentHand.bet}</span>
                  <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.35)' }}>
                    bet
                  </span>
                  {currentHand.isDoubled && (
                    <span className="text-[10px] text-primary ml-0.5">×2</span>
                  )}
                  {currentHand.insurance !== undefined && (
                    <span className="text-[10px] text-primary ml-1">
                      Insurance: {currentHand.insurance}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Other players */}
        {otherPlayers.length > 0 && (
          <div className="w-full max-w-xl flex gap-2 flex-wrap justify-center">
            {otherPlayers.map(p => {
              const h = p.hands[0];
              const isActive =
                activePlayers[currentPlayerIndex]?.id === p.id && gamePhase === 'playing';
              const hv = h?.cards?.length > 0 ? calculateHandValue(h.cards).value : null;
              return (
                <div
                  key={p.id}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs border transition-all ${isActive
                    ? 'border-primary/60 bg-primary/15 text-primary'
                    : 'border-border/40 bg-card/30 text-muted-foreground'
                    }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold ${isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-secondary-foreground'
                      }`}
                  >
                    {p.name[0]}
                  </div>
                  <span>{p.name}</span>
                  <span className="font-mono opacity-60">{p.chips}</span>
                  {hv !== null && (
                    <span
                      className={`font-mono font-bold ${h?.status === 'bust' ? 'text-destructive' : ''
                        }`}
                    >
                      {h?.status === 'bust'
                        ? 'BUST'
                        : h?.status === 'blackjack'
                          ? 'BJ'
                          : hv}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Betting panel */}
        {canBet && player.chips > 0 && (
          <div className="w-full max-w-xl bg-card/30 backdrop-blur-sm border border-border/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-muted-foreground uppercase tracking-widest">
                Place Your Bet
              </span>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-mono font-bold text-primary">
                  {stagingBet > 0 ? stagingBet : '—'}
                </span>
                {stagingBet > 0 && (
                  <button
                    onClick={() => setStagingBet(0)}
                    className="p-1 hover:bg-secondary/50 rounded-full transition-colors"
                  >
                    <X className="w-3.5 h-3.5 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>
            <div className="flex gap-3 justify-center flex-wrap mb-4">
              {CHIP_CONFIG.map(cfg => (
                <CasinoChip
                  key={cfg.value}
                  value={cfg.value}
                  onClick={() => addToStagingBet(cfg.value)}
                  disabled={stagingBet + cfg.value > player.chips}
                />
              ))}
            </div>
            <div className="flex flex-col gap-3 mb-5 sm:flex-row sm:items-center sm:justify-center">
              <button
                onClick={() => setStagingBet(1)}
                disabled={player.chips < 1}
                className="w-full sm:w-auto rounded-xl border border-border px-4 py-3 text-sm font-semibold transition hover:bg-secondary/30 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                1 chip
              </button>
              <button
                onClick={() => setStagingBet(player.chips)}
                disabled={player.chips <= 0}
                className="w-full sm:w-auto rounded-xl bg-secondary text-secondary-foreground px-4 py-3 text-sm font-semibold transition hover:bg-secondary/90 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Max bet ({player.chips})
              </button>
            </div>
            <button
              onClick={confirmBet}
              disabled={stagingBet <= 0}
              className="w-full bg-primary text-primary-foreground rounded-xl py-3.5 font-bold text-lg tracking-wide hover:opacity-90 active:opacity-80 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {stagingBet > 0 ? `Deal — ${stagingBet} chips` : 'Select chips above'}
            </button>
          </div>
        )}

        {/* No chips */}
        {canBet && player.chips === 0 && (
          <div className="w-full max-w-xl bg-destructive/10 border border-destructive/30 rounded-2xl p-5 text-center">
            <p className="text-destructive font-medium">
              No chips! Ask the dealer to add chips.
            </p>
          </div>
        )}

        {/* Bet placed, waiting */}
        {hasBetPlaced && !canStartGuestRound && (
          <div className="w-full max-w-xl bg-primary/10 border border-primary/30 rounded-2xl p-4 flex items-center justify-center gap-3">
            <Coins className="w-5 h-5 text-primary" />
            <div>
              <span className="text-primary font-bold">{currentHand!.bet} chips bet</span>
              <span className="text-sm text-muted-foreground ml-2">
                — waiting for dealer...
              </span>
            </div>
          </div>
        )}
        {canStartGuestRound && (
          <div className="w-full max-w-xl bg-card/30 border border-primary/30 rounded-2xl p-4 flex flex-col items-center gap-3">
            <p className="text-sm text-muted-foreground text-center">
              You are in guest mode. Start the round against the automated dealer.
            </p>
            <button
              onClick={() => startRound()}
              className="w-full bg-primary text-primary-foreground rounded-xl py-3.5 font-bold text-lg hover:opacity-90 active:opacity-80 transition-opacity"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Start Round
            </button>
            <button
              onClick={() => {
                setStagingBet(0);
              }}
              className="w-full bg-secondary text-secondary-foreground border border-border rounded-xl py-3 font-bold hover:bg-secondary/30 transition-colors"
            >
              Cancel Bet
            </button>
          </div>
        )}

        {/* Insurance panel */}
        {gamePhase === 'insurance' && currentHand && (
          <div className="w-full max-w-xl bg-card/30 backdrop-blur-sm border border-secondary/30 rounded-2xl p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-widest text-center mb-4">
              Insurance available
            </p>
            <div className="text-center mb-4">
              <p className="text-sm text-muted-foreground">Dealer shows an Ace.</p>
              <p className="text-sm">
                Insurance pays 2:1 if dealer has Blackjack.
              </p>
            </div>
            {isInsuranceDecision ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => placeInsurance(player.id, player.currentHandIndex, Math.min(player.chips, Math.floor(currentHand.bet / 2)))}
                  className="rounded-xl bg-primary text-primary-foreground py-4 font-bold hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={player.chips <= 0}
                >
                  Take Insurance ({Math.min(player.chips, Math.floor(currentHand.bet / 2))})
                </button>
                <button
                  onClick={() => skipInsurance()}
                  className="rounded-xl border border-border text-muted-foreground py-4 font-bold hover:bg-secondary/20"
                >
                  No Insurance
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-border/40 bg-secondary/10 p-4 text-center text-sm text-muted-foreground">
                Waiting for the active player to decide insurance...
              </div>
            )}
          </div>
        )}

        {/* Action panel */}
        {isMyTurn && currentHand && currentHand.status === 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-xl bg-card/30 backdrop-blur-sm border border-primary/25 rounded-2xl p-5"
          >
            <p className="text-xs text-muted-foreground uppercase tracking-widest text-center mb-4">
              Your Action
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => hit(player.id, player.currentHandIndex)}
                className="bg-primary text-primary-foreground rounded-xl py-4 font-bold text-lg hover:opacity-90 active:scale-[0.98] transition-all"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Hit
              </button>
              <button
                onClick={() => stand(player.id, player.currentHandIndex)}
                className="bg-secondary text-secondary-foreground border border-border rounded-xl py-4 font-bold text-lg hover:opacity-90 active:scale-[0.98] transition-all"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Stand
              </button>
              <button
                onClick={() => doubleDown(player.id, player.currentHandIndex)}
                disabled={currentHand.cards.length !== 2 || player.chips < currentHand.bet}
                className="bg-primary/60 text-primary-foreground rounded-xl py-3 font-medium hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
              >
                Double Down
              </button>
              <button
                onClick={() => split(player.id, player.currentHandIndex)}
                disabled={
                  !canSplit(currentHand.cards) ||
                  player.chips < currentHand.bet ||
                  currentHand.cards.length !== 2
                }
                className="bg-primary/60 text-primary-foreground rounded-xl py-3 font-medium hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
              >
                Split
              </button>
              <button
                onClick={() => surrender(player.id, player.currentHandIndex)}
                disabled={currentHand.cards.length !== 2}
                className="col-span-2 bg-destructive/15 border border-destructive/40 text-muted-foreground rounded-xl py-3 font-medium hover:bg-destructive/20 active:bg-destructive/25 transition-all disabled:opacity-40 disabled:cursor-not-allowed text-sm"
              >
                Surrender (lose half bet)
              </button>
            </div>
          </motion.div>
        )}

        {/* Round finished */}
        {gamePhase === 'finished' && currentHand && (
          <div className="w-full max-w-xl bg-card/30 border border-border/40 rounded-2xl p-5 text-center">
            <p className="text-muted-foreground text-sm mb-4">
              Round complete — waiting for next round...
            </p>
            {currentUser?.role === 'guest' && (
              <button
                onClick={() => {
                  resetRound();
                  toast.success('Ready for the next guest round');
                }}
                className="inline-flex items-center justify-center rounded-xl bg-primary text-primary-foreground px-6 py-3 font-bold hover:opacity-90 transition-opacity"
              >
                Play again
              </button>
            )}
          </div>
        )}
      </main>

      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
