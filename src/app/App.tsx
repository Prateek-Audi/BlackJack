import { useEffect, useRef, useState } from 'react';
import type { Card, GamePhase, Player, RoundHistory } from '../types/game';
import { useGameStore } from '../store/gameStore';
import { LoginScreen } from '../components/LoginScreen';
import { DealerDashboard } from '../components/DealerDashboard';
import { PlayerDashboard } from '../components/PlayerDashboard';
import { Toaster } from 'sonner';
import {
  createGameSession,
  getGameSessionByCode,
  subscribeToGameSession,
  updateGameSessionState,
  generateRoomCode,
  type GameStateSnapshot,
} from '../lib/supabase';

const STORAGE_KEY = 'blackjackRoomCode';

const makeGameSnapshot = (state: {
  players: Player[];
  dealerHand: Card[];
  deck: Card[];
  gamePhase: GamePhase;
  currentPlayerIndex: number;
  roundNumber: number;
  roundHistory: RoundHistory[];
  logs: string[];
}): GameStateSnapshot => ({
  players: state.players,
  dealerHand: state.dealerHand,
  deck: state.deck,
  gamePhase: state.gamePhase,
  currentPlayerIndex: state.currentPlayerIndex,
  roundNumber: state.roundNumber,
  roundHistory: state.roundHistory,
  logs: state.logs,
});

function getInitialRoomCode() {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const code = params.get('room')?.trim().toUpperCase() ?? '';
  if (code) return code;
  return window.localStorage.getItem(STORAGE_KEY) ?? '';
}

export default function App() {
  const {
    currentUser,
    login,
    logout,
    loadGameState,
    addPlayer,
    resetTable,
    startGuestSession,
    exitGuestSession,
    players,
    dealerHand,
    deck,
    gamePhase,
    currentPlayerIndex,
    roundNumber,
    roundHistory,
    logs,
  } = useGameStore();

  const initialRoomCode = getInitialRoomCode();

  const [roomCode, setRoomCode] = useState<string>(initialRoomCode);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [roomInput, setRoomInput] = useState(initialRoomCode);
  const [roomLink, setRoomLink] = useState('');
  const [error, setError] = useState('');
  const remoteUpdateRef = useRef(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const lastUpdatedRef = useRef<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (roomCode) {
      window.localStorage.setItem(STORAGE_KEY, roomCode);
      setRoomLink(`${window.location.origin}${window.location.pathname}?room=${roomCode}`);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      setRoomLink('');
    }
  }, [roomCode]);

  useEffect(() => {
    if (!roomCode) return;
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    unsubscribeRef.current = subscribeToGameSession(roomCode, (session) => {
      if (remoteUpdateRef.current) {
        remoteUpdateRef.current = false;
        return;
      }

      if (!session.game_state) return;
      lastUpdatedRef.current = session.updated_at;
      loadGameState(session.game_state);
    });

    return () => {
      unsubscribeRef.current?.();
    };
  }, [roomCode, loadGameState]);

  useEffect(() => {
    if (!roomCode) return;

    const interval = window.setInterval(async () => {
      const session = await getGameSessionByCode(roomCode);
      if (!session) return;

      if (session.updated_at !== lastUpdatedRef.current) {
        lastUpdatedRef.current = session.updated_at;
        remoteUpdateRef.current = true;
        loadGameState(session.game_state);
      }
    }, 2000);

    return () => window.clearInterval(interval);
  }, [roomCode, loadGameState]);

  useEffect(() => {
    if (!currentUser || sessionId || !roomCode) return;

    (async () => {
      const session = await getGameSessionByCode(roomCode);
      if (!session) return;

      setSessionId(session.id);
      setRoomInput(session.room_code);
      lastUpdatedRef.current = session.updated_at;
      remoteUpdateRef.current = true;
      loadGameState(session.game_state);
    })();
  }, [currentUser, roomCode, sessionId, loadGameState]);

  useEffect(() => {
    if (!currentUser || !roomCode || !sessionId) return;
    if (currentUser.role !== 'player' && currentUser.role !== 'guest') return;
    if (players.some((p) => p.id === currentUser.id)) return;

    addPlayer(currentUser);
  }, [currentUser, roomCode, sessionId, players, addPlayer]);

  useEffect(() => {
    if (!sessionId) return;
    if (remoteUpdateRef.current) {
      remoteUpdateRef.current = false;
      return;
    }

    const snapshot = makeGameSnapshot({
      players,
      dealerHand,
      deck,
      gamePhase,
      currentPlayerIndex,
      roundNumber,
      roundHistory,
      logs,
    });

    updateGameSessionState(sessionId, snapshot).catch(() => {
      setError('Unable to sync room state.');
    });
  }, [sessionId, players, dealerHand, deck, gamePhase, currentPlayerIndex, roundNumber, roundHistory, logs]);

  const exitRoom = () => {
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }
    setRoomCode('');
    setSessionId(null);
    setRoomInput('');
    lastUpdatedRef.current = null;
    resetTable();
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleCreateRoom = async () => {
    if (!currentUser) return;
    setError('');
    const code = generateRoomCode();
    const snapshot = makeGameSnapshot({
      players,
      dealerHand,
      deck,
      gamePhase,
      currentPlayerIndex,
      roundNumber,
      roundHistory,
      logs,
    });

    const session = await createGameSession(code, currentUser.id, snapshot);
    if (!session) {
      setError('Could not create room. Try again.');
      return;
    }

    setRoomCode(session.room_code);
    setSessionId(session.id);
    setRoomInput(session.room_code);
    lastUpdatedRef.current = session.updated_at;
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `${window.location.pathname}?room=${session.room_code}`);
    }
  };

  const goToLogin = () => {
    logout();
    resetTable();
    setRoomCode('');
    setSessionId(null);
    setRoomInput('');
    setError('');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleJoinRoom = async () => {
    setError('');
    const code = roomInput.trim().toUpperCase();
    if (!code) {
      setError('Enter a room code first.');
      return;
    }

    const session = await getGameSessionByCode(code);
    if (!session) {
      setError('Room not found.');
      return;
    }

    setRoomCode(session.room_code);
    setSessionId(session.id);
    setRoomInput(session.room_code);
    lastUpdatedRef.current = session.updated_at;
    remoteUpdateRef.current = true;
    loadGameState(session.game_state);

    if (currentUser?.role === 'player' || currentUser?.role === 'guest') {
      const alreadyJoined = session.game_state.players.some((p) => p.id === currentUser.id);
      if (!alreadyJoined) {
        addPlayer(currentUser);
      }
    }
  };

  const roomBanner = roomCode ? (
    <div className="sticky top-0 z-30 border-b border-border/60 bg-background/90 backdrop-blur-xl px-4 py-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div className="text-sm text-muted-foreground">
          Room code: <span className="font-semibold text-primary">{roomCode}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 justify-end">
          {roomLink && (
            <button
              onClick={() => navigator.clipboard.writeText(roomLink)}
              className="rounded-full border border-border px-3 py-2 text-sm transition hover:bg-secondary/30"
            >
              Copy join link
            </button>
          )}
          <button
            onClick={exitRoom}
            className="rounded-full border border-destructive text-destructive px-3 py-2 text-sm transition hover:bg-destructive/10"
          >
            Exit room
          </button>
        </div>
      </div>
    </div>
  ) : null;

  if (!currentUser) {
    return (
      <>
        <LoginScreen onLogin={login} />
        <Toaster position="top-center" />
      </>
    );
  }

  if (!roomCode) {
    if (currentUser.role === 'guest') {
      if (players.some((p) => p.id === currentUser.id)) {
        return (
          <>
            {roomBanner}
            <PlayerDashboard />
            <Toaster position="top-center" />
          </>
        );
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-card/80 border border-border rounded-3xl p-8 shadow-2xl">
            <h1 className="text-3xl font-semibold mb-4">Guest Blackjack</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Play instantly with 50,000 chips against the automated dealer. No room code required.
            </p>
            <button
              onClick={startGuestSession}
              className="w-full bg-primary text-primary-foreground rounded-xl px-4 py-3 font-semibold mb-4"
            >
              Start Guest Game
            </button>
            <button
              onClick={goToLogin}
              className="w-full bg-secondary text-secondary-foreground rounded-xl px-4 py-3 font-semibold"
            >
              Exit Guest Mode
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-lg bg-card/80 border border-border rounded-3xl p-8 shadow-2xl">
          <h1 className="text-3xl font-semibold mb-4">Join a Blackjack room</h1>
          <p className="text-sm text-muted-foreground mb-6">
            Use a room code to join the same game from another device.
          </p>

          <div className="space-y-4">
            {currentUser.role === 'dealer' && (
              <div className="space-y-2">
                <button
                  onClick={handleCreateRoom}
                  className="w-full bg-primary text-primary-foreground rounded-xl px-4 py-3 font-semibold"
                >
                  Create room
                </button>
                <p className="text-xs text-muted-foreground">
                  The dealer creates the room and shares the code with players.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <input
                value={roomInput}
                onChange={(event) => setRoomInput(event.target.value)}
                placeholder="Enter room code"
                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none"
              />

              <button
                onClick={handleJoinRoom}
                className="w-full bg-primary text-primary-foreground rounded-xl px-4 py-3 font-semibold"
              >
                Join room
              </button>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <button
              onClick={goToLogin}
              className="text-sm text-muted-foreground underline"
            >
              Back to login
            </button>

            <button
              onClick={() => {
                window.location.reload();
              }}
              className="text-sm text-muted-foreground underline"
            >
              Switch user / reload
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {roomBanner}
      {currentUser.role === 'dealer' ? <DealerDashboard /> : <PlayerDashboard />}
      <Toaster position="top-center" />
    </>
  );
}