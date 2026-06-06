import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { PlayingCard } from './PlayingCard';
import { calculateHandValue } from '../lib/deck';
import {
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Plus,
  Minus,
  Users,
  BarChart3,
  History,
  Settings,
  Crown,
  LogOut,
} from 'lucide-react';
import { USERS } from '../lib/auth';
import { Statistics } from './Statistics';
import { RoundHistoryPanel } from './RoundHistory';
import { ConfirmDialog } from './ConfirmDialog';
import { SettingsPanel } from './SettingsPanel';
import { toast } from 'sonner';

function TableOverview() {
  const { players, dealerHand, currentPlayerIndex, gamePhase } = useGameStore();
  const activePlayers = players.filter(p => p.hands.length > 0 && p.hands[0].bet > 0);
  const dealerVal = dealerHand.length > 0 ? calculateHandValue(dealerHand).value : null;

  const seats = Array.from({ length: 12 }, (_, i) => players[i] ?? null);

  return (
    <div
      className="rounded-2xl border border-border/50 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 50% 30%, #1a6636 0%, #0d4422 60%, #091a0f 100%)',
        boxShadow: 'inset 0 0 60px rgba(0,0,0,0.5)',
      }}
    >
      <div className="p-5">
        {/* Dealer */}
        <div className="flex flex-col items-center gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Crown className="w-3.5 h-3.5 text-primary/60" />
            <span
              className="text-[10px] uppercase tracking-[0.2em] font-medium"
              style={{ color: 'rgba(255,255,255,0.4)' }}
            >
              Dealer
            </span>
            {dealerVal !== null && (
              <span
                className="font-mono text-xs px-2 py-0.5 rounded"
                style={{ background: 'rgba(0,0,0,0.4)', color: 'rgba(255,255,255,0.6)' }}
              >
                {dealerHand.some(c => c.faceDown) ? '?' : dealerVal > 21 ? `${dealerVal} BUST` : dealerVal}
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
                      border: '1px dashed rgba(255,255,255,0.1)',
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className="h-px mb-4" style={{ background: 'rgba(255,255,255,0.08)' }} />

        {/* Player seats grid */}
        <div className="grid grid-cols-3 gap-2">
          {seats.map((player, idx) => {
            if (!player) {
              return (
                <div
                  key={idx}
                  className="flex flex-col items-center gap-1 p-2 rounded-xl border border-dashed text-center"
                  style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.2)' }}
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs"
                    style={{ border: '1px dashed rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.2)' }}
                  >
                    {idx + 1}
                  </div>
                  <span className="text-[10px]" style={{ color: 'rgba(255,255,255,0.2)' }}>
                    Empty
                  </span>
                </div>
              );
            }

            const hand = player.hands[0];
            const isActive =
              activePlayers[currentPlayerIndex]?.id === player.id && gamePhase === 'playing';
            const hv = hand?.cards?.length > 0 ? calculateHandValue(hand.cards).value : null;
            const statusColors: Record<string, string> = {
              won: 'text-primary',
              blackjack: 'text-primary',
              bust: 'text-destructive',
              lost: 'text-destructive',
              push: 'text-muted-foreground',
            };

            return (
              <div
                key={player.id}
                className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all ${isActive
                  ? 'border-primary/50 bg-primary/10'
                  : 'border-white/10 bg-black/20'
                  }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground'
                    }`}
                >
                  {player.name[0]}
                </div>
                <span className="text-[10px] font-medium text-white/70 truncate max-w-[70px] text-center">
                  {player.name}
                </span>
                <span className="text-[10px] font-mono text-primary/70">{player.chips}</span>
                {hand?.bet > 0 && (
                  <span className="text-[10px] font-mono text-white/40">bet: {hand.bet}</span>
                )}
                {hv !== null && (
                  <span
                    className={`text-[10px] font-mono font-bold ${statusColors[hand?.status ?? ''] ?? 'text-white/60'
                      }`}
                  >
                    {hand?.status === 'bust'
                      ? 'BUST'
                      : hand?.status === 'blackjack'
                        ? 'BJ!'
                        : hand?.status === 'stand'
                          ? `${hv} ✋`
                          : hv}
                  </span>
                )}
                {/* Mini cards */}
                {hand?.cards && hand.cards.length > 0 && (
                  <div className="flex gap-0.5 flex-wrap justify-center">
                    {hand.cards.slice(0, 4).map((card, i) => (
                      <div
                        key={i}
                        className={`w-5 h-7 rounded text-[7px] flex items-center justify-center font-bold shadow-sm ${card.faceDown
                          ? 'bg-blue-900 text-blue-400'
                          : card.suit === 'hearts' || card.suit === 'diamonds'
                            ? 'bg-white text-red-600'
                            : 'bg-white text-gray-900'
                          }`}
                      >
                        {card.faceDown ? '?' : card.rank}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function DealerDashboard() {
  const {
    players,
    dealerHand,
    gamePhase,
    roundNumber,
    logs,
    startRound,
    resetRound,
    addPlayer,
    removePlayer,
    addChipsToPlayer,
    removeChipsFromPlayer,
    resetTable,
    logout,
  } = useGameStore();

  const [showLogs, setShowLogs] = useState(true);
  const [showChipManager, setShowChipManager] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [chipAmount, setChipAmount] = useState(100);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('');
  const [checkedPlayerIds, setCheckedPlayerIds] = useState<string[]>([]);
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: '', message: '', onConfirm: () => { } });

  const availablePlayers = USERS.filter(
    u => u.role === 'player' && !players.find(p => p.id === u.id)
  );

  const validCheckedPlayerIds = checkedPlayerIds.filter((id) => players.some((p) => p.id === id));
  const allChecked = validCheckedPlayerIds.length === players.length && players.length > 0;

  const dealerValue = dealerHand.length > 0 ? calculateHandValue(dealerHand).value : 0;
  const playersWithBets = players.filter(p => p.hands.length > 0 && p.hands[0].bet > 0);

  const phaseLabel: Record<string, { text: string; cls: string }> = {
    waiting: { text: 'Waiting for Bets', cls: 'bg-secondary text-secondary-foreground' },
    betting: { text: 'Bets Locked', cls: 'bg-primary/20 text-primary' },
    dealing: { text: 'Dealing', cls: 'bg-primary/20 text-primary' },
    playing: { text: 'Round in Progress', cls: 'bg-primary text-primary-foreground' },
    'dealer-turn': { text: "Dealer's Turn", cls: 'bg-primary/20 text-primary' },
    finished: { text: 'Round Finished', cls: 'bg-secondary text-muted-foreground' },
  };
  const phase = phaseLabel[gamePhase] ?? { text: gamePhase, cls: 'bg-secondary text-secondary-foreground' };

  const handleStartRound = () => {
    if (playersWithBets.length === 0) {
      toast.error('No players have placed bets');
      return;
    }
    startRound();
    toast.success('Round started!');
  };

  const handleResetTable = () => {
    setConfirmDialog({
      isOpen: true,
      title: 'Reset Table',
      message:
        'Are you sure you want to reset the entire table? This will remove all players and clear all data.',
      onConfirm: () => {
        resetTable();
        toast.success('Table reset successfully');
      },
    });
  };

  return (
    <div
      className="min-h-screen"
      style={{ background: 'linear-gradient(180deg, #060908 0%, #091409 100%)' }}
    >
      {/* Header */}
      <header
        className="sticky top-0 z-20 border-b border-border/40 px-4 py-3 flex items-center justify-between"
        style={{ background: 'rgba(6,9,8,0.95)', backdropFilter: 'blur(12px)' }}
      >
        <div>
          <h1
            className="text-2xl leading-none"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)' }}
          >
            Dealer Dashboard
          </h1>
          <div className="flex items-center gap-3 mt-0.5">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${phase.cls}`}>
              {phase.text}
            </span>
            {roundNumber > 0 && (
              <span className="text-xs text-muted-foreground font-mono">
                Round #{roundNumber}
              </span>
            )}
            <span className="text-xs text-muted-foreground">
              {players.length}/12 players • {playersWithBets.length} with bets
            </span>
          </div>
        </div>
        <div className="flex gap-2">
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

      <div className="max-w-7xl mx-auto p-4">
        {/* Stats / History panels */}
        {showStats && (
          <div className="mb-4">
            <Statistics />
          </div>
        )}
        {showHistory && (
          <div className="mb-4">
            <RoundHistoryPanel />
          </div>
        )}

        {/* Main grid */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-4">
          {/* Left: Table overview */}
          <div className="xl:col-span-2">
            <TableOverview />
          </div>

          {/* Right: Game controls */}
          <div className="flex flex-col gap-3">
            {/* Game control */}
            <div className="bg-card/40 border border-border/50 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Play className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Game Controls
                </h2>
              </div>
              <div className="space-y-2">
                <button
                  onClick={handleStartRound}
                  disabled={gamePhase !== 'waiting'}
                  className="w-full bg-primary text-primary-foreground rounded-xl px-4 py-3 font-bold text-base hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Start Round
                </button>
                <button
                  onClick={() => { resetRound(); toast.success('Round reset'); }}
                  disabled={gamePhase === 'waiting'}
                  className="w-full bg-secondary text-secondary-foreground border border-border rounded-xl px-4 py-2.5 font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed text-sm"
                >
                  Reset Round
                </button>
              </div>
            </div>

            {/* View options */}
            <div className="bg-card/40 border border-border/50 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Views
                </h2>
              </div>
              <div className="space-y-2">
                <button
                  onClick={() => setShowStats(!showStats)}
                  className={`w-full rounded-xl px-4 py-2.5 font-medium text-sm transition-colors ${showStats ? 'bg-primary/20 border border-primary/40 text-primary' : 'bg-secondary text-secondary-foreground hover:opacity-90'}`}
                >
                  {showStats ? 'Hide' : 'Show'} Statistics
                </button>
                <button
                  onClick={() => setShowHistory(!showHistory)}
                  className={`w-full rounded-xl px-4 py-2.5 font-medium text-sm transition-colors ${showHistory ? 'bg-primary/20 border border-primary/40 text-primary' : 'bg-secondary text-secondary-foreground hover:opacity-90'}`}
                >
                  {showHistory ? 'Hide' : 'Show'} Round History
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Player management */}
          <div className="bg-card/40 border border-border/50 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Player Management
                </h2>
              </div>
              <button
                onClick={() => setShowChipManager(!showChipManager)}
                className="text-xs text-primary hover:underline"
              >
                {showChipManager ? 'Hide' : 'Chip Manager'}
              </button>
            </div>

            {/* Add player */}
            {availablePlayers.length > 0 && (
              <div className="mb-4">
                <label className="text-xs text-muted-foreground block mb-1.5">
                  Add Player to Table
                </label>
                <select
                  onChange={e => {
                    if (e.target.value) {
                      const user = USERS.find(u => u.id === e.target.value);
                      if (user) {
                        addPlayer(user);
                        toast.success(`${user.name} added to table`);
                      }
                      e.target.value = '';
                    }
                  }}
                  className="w-full bg-input-background border border-border rounded-lg px-3 py-2 text-sm"
                >
                  <option value="">— Select player to add —</option>
                  {availablePlayers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Chip manager */}
            {showChipManager && (
              <div className="mb-4 p-4 bg-secondary/30 rounded-xl space-y-3 border border-border/50">
                <div>
                  <label className="text-xs text-muted-foreground block mb-1.5">Player</label>
                  <select
                    value={selectedPlayerId}
                    onChange={e => setSelectedPlayerId(e.target.value)}
                    className="w-full bg-input-background border border-border rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="">— Select player —</option>
                    {players.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.chips} chips)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground block mb-1.5">Amount</label>
                  <input
                    type="number"
                    value={chipAmount}
                    onChange={e => setChipAmount(Number(e.target.value))}
                    className="w-full bg-input-background border border-border rounded-lg px-3 py-2 text-sm"
                    min="1"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        if (selectedPlayerId) {
                          addChipsToPlayer(selectedPlayerId, chipAmount);
                          toast.success(`Added ${chipAmount} chips`);
                        }
                      }}
                      disabled={!selectedPlayerId}
                      className="flex-1 bg-primary text-primary-foreground rounded-lg px-3 py-2 font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
                    >
                      <Plus className="w-3.5 h-3.5 inline mr-1" />
                      Add
                    </button>
                    <button
                      onClick={() => {
                        if (selectedPlayerId) {
                          removeChipsFromPlayer(selectedPlayerId, chipAmount);
                          toast.success(`Removed ${chipAmount} chips`);
                        }
                      }}
                      disabled={!selectedPlayerId}
                      className="flex-1 bg-destructive/20 border border-destructive/40 text-destructive-foreground rounded-lg px-3 py-2 font-medium text-sm hover:bg-destructive/30 transition-colors disabled:opacity-40"
                    >
                      <Minus className="w-3.5 h-3.5 inline mr-1" />
                      Remove
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const targetIds = allChecked ? [] : players.map(p => p.id);
                        setCheckedPlayerIds(targetIds);
                      }}
                      className="flex-1 bg-secondary text-secondary-foreground rounded-lg px-3 py-2 text-sm hover:bg-secondary/70 transition-colors"
                    >
                      {allChecked ? 'Deselect all' : 'Select all'}
                    </button>
                    <button
                      onClick={() => {
                        if (validCheckedPlayerIds.length > 0) {
                          validCheckedPlayerIds.forEach((playerId) => {
                            addChipsToPlayer(playerId, chipAmount);
                          });
                          toast.success(`Added ${chipAmount} chips to ${validCheckedPlayerIds.length} players`);
                        }
                      }}
                      disabled={validCheckedPlayerIds.length === 0}
                      className="flex-1 bg-primary text-primary-foreground rounded-lg px-3 py-2 font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
                    >
                      Distribute to selected
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Players list */}
            <div className="space-y-2 mb-4">
              {players.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No players at table
                </p>
              ) : (
                players.map(player => (
                  <div
                    key={player.id}
                    className="flex items-center justify-between p-3 bg-secondary/30 rounded-xl border border-border/40"
                  >
                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={validCheckedPlayerIds.includes(player.id)}
                          onChange={() => {
                            if (validCheckedPlayerIds.includes(player.id)) {
                              setCheckedPlayerIds(validCheckedPlayerIds.filter((id) => id !== player.id));
                            } else {
                              setCheckedPlayerIds([...validCheckedPlayerIds, player.id]);
                            }
                          }}
                          className="h-4 w-4 rounded border border-border bg-background text-primary focus:ring-primary"
                        />
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold text-secondary-foreground">
                          {player.name[0]}
                        </div>
                      </label>
                      <div>
                        <p className="text-sm font-medium">{player.name}</p>
                        <p className="text-xs font-mono text-primary">{player.chips} chips</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {player.hands[0]?.bet > 0 && (
                        <span className="text-xs font-mono text-muted-foreground">
                          bet: {player.hands[0].bet}
                        </span>
                      )}
                      <button
                        onClick={() => {
                          setConfirmDialog({
                            isOpen: true,
                            title: 'Remove Player',
                            message: `Remove ${player.name} from the table?`,
                            onConfirm: () => {
                              removePlayer(player.id);
                              toast.success(`${player.name} removed`);
                            },
                          });
                        }}
                        className="text-xs text-destructive hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              onClick={handleResetTable}
              className="w-full bg-destructive/10 border border-destructive/30 text-muted-foreground rounded-xl px-4 py-2.5 font-medium text-sm hover:bg-destructive/15 transition-colors"
            >
              Reset Table
            </button>
          </div>

          {/* Game log */}
          <div className="bg-card/40 border border-border/50 rounded-2xl p-5">
            <div
              className="flex items-center justify-between mb-4 cursor-pointer"
              onClick={() => setShowLogs(!showLogs)}
            >
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                  Game Log
                </h2>
              </div>
              {showLogs ? (
                <ChevronUp className="w-4 h-4 text-muted-foreground" />
              ) : (
                <ChevronDown className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
            {showLogs && (
              <div className="bg-background/40 rounded-xl p-3 h-72 overflow-y-auto font-mono text-xs space-y-1">
                {logs.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">No logs yet</p>
                ) : (
                  [...logs].reverse().slice(0, 30).map((log, i) => (
                    <div key={i} className="text-muted-foreground leading-relaxed">
                      {log}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.title}
        message={confirmDialog.message}
        onConfirm={confirmDialog.onConfirm}
        onCancel={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      />
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}
