import { create } from 'zustand';
import type { Card, Player, Hand, GamePhase, User, RoundHistory } from '../types/game';
import { createDeck, shuffleDeck, calculateHandValue, isBlackjack, canSplit } from '../lib/deck';
import { playSound } from '../lib/audio';

interface GameState {
  currentUser: User | null;
  players: Player[];
  dealerHand: Card[];
  deck: Card[];
  gamePhase: GamePhase;
  currentPlayerIndex: number;
  roundNumber: number;
  roundHistory: RoundHistory[];
  logs: string[];
  autoDealerMode: boolean;

  // Auth actions
  login: (user: User) => void;
  logout: () => void;

  // Player management
  addPlayer: (user: User) => void;
  removePlayer: (playerId: string) => void;
  updatePlayerChips: (playerId: string, chips: number) => void;
  addChipsToPlayer: (playerId: string, amount: number) => void;
  removeChipsFromPlayer: (playerId: string, amount: number) => void;

  // Betting
  placeBet: (playerId: string, amount: number) => boolean;

  // Game flow
  startRound: () => void;
  dealInitialCards: () => void;
  nextPlayer: () => void;
  dealerPlay: () => void;
  finishRound: () => void;
  resetRound: () => void;
  startGuestSession: () => void;
  exitGuestSession: () => void;

  // Player actions
  hit: (playerId: string, handIndex: number) => void;
  stand: (playerId: string, handIndex: number) => void;
  doubleDown: (playerId: string, handIndex: number) => void;
  split: (playerId: string, handIndex: number) => void;
  surrender: (playerId: string, handIndex: number) => void;
  placeInsurance: (playerId: string, handIndex: number, amount: number) => boolean;
  skipInsurance: () => void;
  setCurrentHandIndex: (playerId: string, handIndex: number) => void;

  // Utilities
  addLog: (message: string) => void;
  clearLogs: () => void;
  resetTable: () => void;

  loadGameState: (state: Partial<{
    players: Player[];
    dealerHand: Card[];
    deck: Card[];
    gamePhase: GamePhase;
    currentPlayerIndex: number;
    roundNumber: number;
    roundHistory: RoundHistory[];
    logs: string[];
    autoDealerMode: boolean;
  }>) => void;
}

const initialStats = {
  totalGames: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  blackjacks: 0,
  totalProfit: 0,
  highestChips: 0,
};

const getActivePlayers = (players: Player[]) =>
  players.filter((p) => p.hands.length > 0 && p.hands[0].bet > 0);

const getNextPlayableHandIndex = (player: Player, startIndex = -1) => {
  for (let index = startIndex + 1; index < player.hands.length; index += 1) {
    if (player.hands[index].status === 'playing') {
      return index;
    }
  }
  for (let index = 0; index < startIndex; index += 1) {
    if (player.hands[index].status === 'playing') {
      return index;
    }
  }
  return -1;
};

const getNextPlayablePlayerIndex = (players: Player[], startIndex = -1) => {
  const activePlayers = getActivePlayers(players);
  for (let index = startIndex + 1; index < activePlayers.length; index += 1) {
    if (activePlayers[index].hands.some((hand) => hand.status === 'playing')) {
      return index;
    }
  }
  return -1;
};

const hasPlayingHands = (players: Player[]) =>
  players.some((player) => player.hands.some((hand) => hand.status === 'playing'));

const getNextInsurancePlayerIndex = (players: Player[], startIndex = -1) => {
  const activePlayers = getActivePlayers(players);
  for (let index = startIndex + 1; index < activePlayers.length; index += 1) {
    const hand = activePlayers[index].hands[0];
    if (hand.insurance === undefined) {
      return index;
    }
  }
  return -1;
};

const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;

  try {
    const stored = window.localStorage.getItem('blackjackUser');
    return stored ? (JSON.parse(stored) as User) : null;
  } catch {
    return null;
  }
};

export const useGameStore = create<GameState>((set, get) => ({
  currentUser: getStoredUser(),
  players: [],
  dealerHand: [],
  deck: [],
  gamePhase: 'waiting',
  currentPlayerIndex: 0,
  roundNumber: 0,
  roundHistory: [],
  logs: [],
  autoDealerMode: false,

  login: (user) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('blackjackUser', JSON.stringify(user));
    }
    set({ currentUser: user });
  },
  logout: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem('blackjackUser');
    }
    set({ currentUser: null });
  },

  addPlayer: (user) => {
    const { players } = get();
    if (players.length >= 12) {
      get().addLog('Table is full (maximum 12 players)');
      return;
    }
    if (players.find((p) => p.id === user.id)) {
      get().addLog(`${user.name} is already at the table`);
      return;
    }
    const newPlayer: Player = {
      id: user.id,
      email: user.email,
      name: user.name,
      chips: user.role === 'guest' ? 50000 : 0,
      hands: [],
      currentHandIndex: 0,
      stats: { ...initialStats },
    };
    set({ players: [...players, newPlayer] });
    get().addLog(`${user.name} joined the table`);
  },

  removePlayer: (playerId) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (player) {
      set({ players: players.filter((p) => p.id !== playerId) });
      get().addLog(`${player.name} left the table`);
    }
  },

  updatePlayerChips: (playerId, chips) => {
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId
          ? {
            ...p,
            chips,
            stats: {
              ...p.stats,
              highestChips: Math.max(p.stats.highestChips, chips),
            },
          }
          : p
      ),
    }));
  },

  addChipsToPlayer: (playerId, amount) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (player) {
      get().updatePlayerChips(playerId, player.chips + amount);
      get().addLog(`Added ${amount} chips to ${player.name}`);
      playSound('chip');
    }
  },

  removeChipsFromPlayer: (playerId, amount) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (player) {
      const newAmount = Math.max(0, player.chips - amount);
      get().updatePlayerChips(playerId, newAmount);
      get().addLog(`Removed ${amount} chips from ${player.name}`);
    }
  },

  loadGameState: (state) => {
    set((current) => ({
      players: state.players ?? current.players,
      dealerHand: state.dealerHand ?? current.dealerHand,
      deck: state.deck ?? current.deck,
      gamePhase: state.gamePhase ?? current.gamePhase,
      currentPlayerIndex: state.currentPlayerIndex ?? current.currentPlayerIndex,
      roundNumber: state.roundNumber ?? current.roundNumber,
      roundHistory: state.roundHistory ?? current.roundHistory,
      logs: state.logs ?? current.logs,
      autoDealerMode: state.autoDealerMode ?? current.autoDealerMode,
    }));
  },

  placeBet: (playerId, amount) => {
    const { players, gamePhase } = get();
    if (gamePhase !== 'waiting') {
      get().addLog('Betting is not available right now');
      return false;
    }

    const player = players.find((p) => p.id === playerId);
    if (!player) return false;
    if (amount > player.chips) {
      get().addLog('Insufficient chips');
      return false;
    }
    if (amount <= 0) {
      get().addLog('Bet must be positive');
      return false;
    }

    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId
          ? {
            ...p,
            hands: [{ cards: [], bet: amount, status: 'playing', isDoubled: false, isSplit: false }],
          }
          : p
      ),
    }));
    get().addLog(`${player.name} bet ${amount} chips`);
    playSound('bet');
    return true;
  },

  startRound: () => {
    const { players, gamePhase } = get();
    if (gamePhase !== 'waiting') {
      get().addLog('Cannot start round at this time');
      return;
    }
    const playersWithBets = players.filter((p) => p.hands.length > 0 && p.hands[0].bet > 0);
    if (playersWithBets.length === 0) {
      get().addLog('No players have placed bets');
      return;
    }

    set({ gamePhase: 'betting' });
    get().addLog('Betting locked. Starting round...');

    playersWithBets.forEach((player) => {
      const totalBet = player.hands.reduce((sum, hand) => sum + hand.bet, 0);
      get().updatePlayerChips(player.id, player.chips - totalBet);
    });

    set({ gamePhase: 'dealing' });
    playSound('deal');
    get().dealInitialCards();
  },

  dealInitialCards: () => {
    let newDeck = shuffleDeck(createDeck());
    const { players } = get();
    const activePlayers = players.filter((p) => p.hands.length > 0 && p.hands[0].bet > 0);

    const dealerHand: Card[] = [newDeck.pop()!, { ...newDeck.pop()!, faceDown: true }];

    const updatedPlayers: Player[] = players.map((p) => {
      if (!activePlayers.find((ap) => ap.id === p.id)) return p;
      const hand = p.hands[0];
      return {
        ...p,
        hands: [
          {
            ...hand,
            cards: [newDeck.pop()!, newDeck.pop()!],
          },
        ],
        currentHandIndex: 0,
      };
    });

    const dealtPlayers: Player[] = updatedPlayers.map((player) => {
      if (isBlackjack(player.hands[0].cards)) {
        get().addLog(`${player.name} has Blackjack!`);
        return {
          ...player,
          hands: player.hands.map((hand, i): Hand =>
            i === 0 ? { ...hand, status: 'blackjack' as const } : hand
          ),
        };
      }
      return player;
    });

    const insuranceActive = dealerHand[0].rank === 'A';
    const nextInsuranceIndex = insuranceActive ? getNextInsurancePlayerIndex(dealtPlayers, -1) : -1;
    const nextPlayableIndex = getNextPlayablePlayerIndex(dealtPlayers, -1);
    const shouldDealerPlay = !insuranceActive && nextPlayableIndex === -1;

    set({
      deck: newDeck,
      dealerHand,
      players: dealtPlayers,
      roundNumber: get().roundNumber + 1,
      gamePhase: insuranceActive ? 'insurance' : shouldDealerPlay ? 'dealer-turn' : 'playing',
      currentPlayerIndex: insuranceActive ? nextInsuranceIndex : shouldDealerPlay ? 0 : nextPlayableIndex,
    });

    get().addLog('Cards dealt');

    if (shouldDealerPlay) {
      get().addLog('All active hands are settled. Dealer plays immediately.');
      setTimeout(() => get().dealerPlay(), 500);
    }
  },

  nextPlayer: () => {
    const { players, currentPlayerIndex } = get();
    const activePlayers = getActivePlayers(players);
    const currentPlayer = activePlayers[currentPlayerIndex];

    if (currentPlayer) {
      const nextHandIndex = getNextPlayableHandIndex(currentPlayer, currentPlayer.currentHandIndex ?? -1);
      if (nextHandIndex !== -1) {
        get().setCurrentHandIndex(currentPlayer.id, nextHandIndex);
        return;
      }
    }

    const nextIndex = getNextPlayablePlayerIndex(players, currentPlayerIndex);
    if (nextIndex !== -1) {
      set({ currentPlayerIndex: nextIndex });
      return;
    }

    if (!hasPlayingHands(players)) {
      get().addLog('All hands are resolved. Dealer turn.');
      get().dealerPlay();
    }
  },

  dealerPlay: () => {
    set({ gamePhase: 'dealer-turn' });
    get().addLog('Dealer is playing...');

    const { dealerHand, deck } = get();
    let newDealerHand = dealerHand.map((c) => ({ ...c, faceDown: false }));
    let newDeck = [...deck];

    let { value } = calculateHandValue(newDealerHand);

    while (value < 17) {
      const card = newDeck.pop()!;
      newDealerHand.push({ ...card, faceDown: false });
      const result = calculateHandValue(newDealerHand);
      value = result.value;
    }

    set({ dealerHand: newDealerHand, deck: newDeck });
    playSound('deal');

    if (value > 21) {
      get().addLog(`Dealer busts with ${value}`);
      playSound('dealer');
    } else {
      get().addLog(`Dealer stands with ${value}`);
      playSound('dealer');
    }

    setTimeout(() => {
      get().finishRound();
    }, 1000);
  },

  finishRound: () => {
    const { players, dealerHand } = get();
    const revealedDealerHand = dealerHand.map((card) => ({ ...card, faceDown: false }));
    const dealerValue = calculateHandValue(revealedDealerHand).value;
    const dealerBust = dealerValue > 21;
    const dealerBlackjack = isBlackjack(revealedDealerHand);

    set({ dealerHand: revealedDealerHand });

    const historyEntry: RoundHistory = {
      roundNumber: get().roundNumber,
      players: [],
      dealerHand: revealedDealerHand,
      dealerValue,
    };

    const updatedPlayers = players.map((player) => {
      if (player.hands.length === 0) return player;

      let totalPayout = 0;
      let wins = 0;
      let losses = 0;
      let draws = 0;
      let blackjacks = 0;

      const updatedHands = player.hands.map((hand) => {
        const insuranceAmount = hand.insurance ?? 0;
        const handValue = calculateHandValue(hand.cards).value;
        const playerBust = handValue > 21;
        const playerBlackjack = hand.status === 'blackjack';

        if (hand.status === 'surrender') {
          const payout = Math.floor(hand.bet / 2);
          totalPayout += payout;
          losses++;
          return { ...hand, status: 'lost' as const };
        }

        let result: Hand['status'] = 'lost';
        let payout = 0;

        if (dealerBlackjack) {
          if (playerBlackjack) {
            result = 'push';
            payout = hand.bet + insuranceAmount * 2;
            draws++;
          } else {
            result = 'lost';
            payout = insuranceAmount * 2;
            losses++;
          }
        } else if (playerBust) {
          result = 'bust';
          payout = 0;
          losses++;
        } else if (playerBlackjack) {
          result = 'won';
          payout = hand.bet + Math.floor(hand.bet * 1.5);
          wins++;
          blackjacks++;
        } else if (dealerBust) {
          result = 'won';
          payout = hand.bet * 2;
          wins++;
        } else if (handValue > dealerValue) {
          result = 'won';
          payout = hand.bet * 2;
          wins++;
        } else if (handValue === dealerValue) {
          result = 'push';
          payout = hand.bet;
          draws++;
        } else {
          result = 'lost';
          payout = 0;
          losses++;
        }

        totalPayout += payout;
        return { ...hand, status: result };
      });

      const profit = totalPayout - updatedHands.reduce((sum, h) => sum + h.bet, 0);

      historyEntry.players.push({
        id: player.id,
        name: player.name,
        bet: updatedHands.reduce((sum, h) => sum + h.bet, 0),
        hands: updatedHands,
        result: wins > losses ? 'Won' : losses > wins ? 'Lost' : 'Push',
        payout: totalPayout,
      });

      return {
        ...player,
        chips: player.chips + totalPayout,
        hands: updatedHands,
        stats: {
          ...player.stats,
          totalGames: player.stats.totalGames + 1,
          wins: player.stats.wins + wins,
          losses: player.stats.losses + losses,
          draws: player.stats.draws + draws,
          blackjacks: player.stats.blackjacks + blackjacks,
          totalProfit: player.stats.totalProfit + profit,
          highestChips: Math.max(player.stats.highestChips, player.chips + totalPayout),
        },
      };
    });

    set({
      players: updatedPlayers,
      gamePhase: 'finished',
      roundHistory: [...get().roundHistory, historyEntry],
    });

    get().addLog('Round finished');
    playSound('round-end');
  },

  setCurrentHandIndex: (playerId, handIndex) => {
    set((state) => ({
      players: state.players.map((p) =>
        p.id === playerId
          ? {
            ...p,
            currentHandIndex: Math.max(0, Math.min(handIndex, p.hands.length - 1)),
          }
          : p
      ),
    }));
  },

  placeInsurance: (playerId, handIndex, amount) => {
    const { players, currentPlayerIndex, dealerHand } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return false;

    const hand = player.hands[handIndex];
    const maxInsurance = Math.min(player.chips, Math.floor(hand.bet / 2));
    if (amount < 0 || amount > maxInsurance) {
      get().addLog('Invalid insurance amount');
      return false;
    }

    const updatedPlayers = players.map((p) =>
      p.id === playerId
        ? {
          ...p,
          hands: p.hands.map((h) => ({ ...h, insurance: amount })),
        }
        : p
    );

    get().updatePlayerChips(playerId, player.chips - amount);
    set({ players: updatedPlayers });

    if (amount > 0) {
      get().addLog(`${player.name} takes insurance for ${amount}. Pays 2:1 if dealer has blackjack.`);
    } else {
      get().addLog(`${player.name} declines insurance`);
    }

    const nextInsuranceIndex = getNextInsurancePlayerIndex(updatedPlayers, currentPlayerIndex);
    if (nextInsuranceIndex !== -1) {
      set({ currentPlayerIndex: nextInsuranceIndex });
      return true;
    }

    const dealerBlackjack = isBlackjack(dealerHand);
    if (dealerBlackjack) {
      get().finishRound();
      return true;
    }

    const nextPlayableIndex = getNextPlayablePlayerIndex(updatedPlayers, -1);
    set({
      gamePhase: nextPlayableIndex === -1 ? 'dealer-turn' : 'playing',
      currentPlayerIndex: nextPlayableIndex === -1 ? 0 : nextPlayableIndex,
    });
    return true;
  },

  skipInsurance: () => {
    const { players, currentPlayerIndex, dealerHand } = get();
    const activePlayers = getActivePlayers(players);
    const currentPlayer = activePlayers[currentPlayerIndex];
    if (!currentPlayer) return;

    const updatedPlayers = players.map((p) =>
      p.id === currentPlayer.id
        ? {
          ...p,
          hands: p.hands.map((h) => ({ ...h, insurance: 0 })),
        }
        : p
    );

    set({ players: updatedPlayers });
    get().addLog(`${currentPlayer.name} declines insurance`);

    const nextInsuranceIndex = getNextInsurancePlayerIndex(updatedPlayers, currentPlayerIndex);
    if (nextInsuranceIndex !== -1) {
      set({ currentPlayerIndex: nextInsuranceIndex });
      return;
    }

    const dealerBlackjack = isBlackjack(dealerHand);
    if (dealerBlackjack) {
      get().finishRound();
      return;
    }

    const nextPlayableIndex = getNextPlayablePlayerIndex(updatedPlayers, -1);
    set({
      gamePhase: nextPlayableIndex === -1 ? 'dealer-turn' : 'playing',
      currentPlayerIndex: nextPlayableIndex === -1 ? 0 : nextPlayableIndex,
    });
  },

  resetRound: () => {
    set((state) => ({
      players: state.players.map((p) => ({ ...p, hands: [], currentHandIndex: 0 })),
      dealerHand: [],
      deck: [],
      gamePhase: 'waiting',
      currentPlayerIndex: 0,
    }));
    get().addLog('Round reset');
  },

  hit: (playerId, handIndex) => {
    const { players, deck, gamePhase } = get();
    if (gamePhase !== 'playing') return;

    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return;

    const newDeck = [...deck];
    const card = newDeck.pop()!;
    const updatedHand: Hand = {
      ...player.hands[handIndex],
      cards: [...player.hands[handIndex].cards, card],
    };

    const { value } = calculateHandValue(updatedHand.cards);
    if (value > 21) {
      updatedHand.status = 'bust';
      get().addLog(`${player.name} busts with ${value}`);
      playSound('dealer');
    } else {
      playSound('hit');
    }

    const updatedPlayers = players.map((p) =>
      p.id === playerId
        ? {
          ...p,
          hands: p.hands.map((h, i) => (i === handIndex ? updatedHand : h)),
        }
        : p
    );

    set({
      deck: newDeck,
      players: updatedPlayers,
    });

    if (value > 21) {
      if (!hasPlayingHands(updatedPlayers)) {
        get().dealerPlay();
      } else {
        setTimeout(() => get().nextPlayer(), 500);
      }
    }
  },

  stand: (playerId, handIndex) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return;

    const updatedPlayers: Player[] = players.map((p) =>
      p.id === playerId
        ? {
          ...p,
          hands: p.hands.map((h, i) => (i === handIndex ? { ...h, status: 'stand' as const } : h)),
        }
        : p
    );

    set({ players: updatedPlayers });

    get().addLog(`${player.name} stands`);
    playSound('stand');

    if (!hasPlayingHands(updatedPlayers)) {
      get().dealerPlay();
    } else {
      setTimeout(() => get().nextPlayer(), 500);
    }
  },

  doubleDown: (playerId, handIndex) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return;

    const hand = player.hands[handIndex];
    if (hand.cards.length !== 2) {
      get().addLog('Can only double down on first move');
      return;
    }
    if (player.chips < hand.bet) {
      get().addLog('Insufficient chips to double down');
      return;
    }

    get().updatePlayerChips(playerId, player.chips - hand.bet);

    set({
      players: players.map((p) =>
        p.id === playerId
          ? {
            ...p,
            hands: p.hands.map((h, i) =>
              i === handIndex ? { ...h, bet: h.bet * 2, isDoubled: true } : h
            ),
          }
          : p
      ),
    });

    get().addLog(`${player.name} doubles down`);
    get().hit(playerId, handIndex);
    // Auto-stand after hit only if the hand didn't bust (bust triggers nextPlayer from hit)
    setTimeout(() => {
      const state = get();
      const currentPlayer = state.players.find(p => p.id === playerId);
      const currentHandState = currentPlayer?.hands[handIndex];
      if (currentHandState && currentHandState.status !== 'bust') {
        get().stand(playerId, handIndex);
      }
    }, 600);
  },

  split: (playerId, handIndex) => {
    const { players, deck } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return;

    const hand = player.hands[handIndex];
    if (!canSplit(hand.cards)) {
      get().addLog('Cannot split this hand');
      return;
    }
    if (player.chips < hand.bet) {
      get().addLog('Insufficient chips to split');
      return;
    }

    const newDeck = [...deck];
    const [card1, card2] = hand.cards;
    const cardForFirst = newDeck.pop()!;
    const cardForSecond = newDeck.pop()!;
    const newHands: Hand[] = [
      { cards: [card1, cardForFirst], bet: hand.bet, status: 'playing', isDoubled: false, isSplit: true, insurance: hand.insurance },
      { cards: [card2, cardForSecond], bet: hand.bet, status: 'playing', isDoubled: false, isSplit: true, insurance: hand.insurance },
    ];

    get().updatePlayerChips(playerId, player.chips - hand.bet);

    set({
      deck: newDeck,
      players: players.map((p) =>
        p.id === playerId
          ? {
            ...p,
            hands: [...p.hands.slice(0, handIndex), ...newHands, ...p.hands.slice(handIndex + 1)],
          }
          : p
      ),
    });

    get().addLog(`${player.name} splits hand`);
    playSound('chip');
  },

  surrender: (playerId, handIndex) => {
    const { players } = get();
    const player = players.find((p) => p.id === playerId);
    if (!player || !player.hands[handIndex]) return;

    const hand = player.hands[handIndex];
    if (hand.cards.length !== 2) {
      get().addLog('Can only surrender before first action');
      return;
    }

    const updatedPlayers: Player[] = players.map((p) =>
      p.id === playerId
        ? {
          ...p,
          hands: p.hands.map((h, i) => (i === handIndex ? { ...h, status: 'surrender' as const } : h)),
        }
        : p
    );

    set({ players: updatedPlayers });

    get().addLog(`${player.name} surrenders`);
    if (!hasPlayingHands(updatedPlayers)) {
      get().dealerPlay();
    } else {
      setTimeout(() => get().nextPlayer(), 500);
    }
  },

  addLog: (message) => {
    set((state) => ({
      logs: [...state.logs, `[${new Date().toLocaleTimeString()}] ${message}`],
    }));
  },
  startGuestSession: () => {
    const { currentUser } = get();
    if (!currentUser || currentUser.role !== 'guest') return;
    get().resetTable();
    set({ autoDealerMode: true });
    get().addPlayer(currentUser);
    get().addLog('Guest session started with automatic dealer');
  },
  exitGuestSession: () => {
    get().resetTable();
    set({ autoDealerMode: false });
    get().addLog('Exited guest session');
  },

  clearLogs: () => set({ logs: [] }),

  resetTable: () => {
    set({
      players: [],
      dealerHand: [],
      deck: [],
      gamePhase: 'waiting',
      currentPlayerIndex: 0,
      roundNumber: 0,
      roundHistory: [],
    });
    get().addLog('Table reset');
  },
}));
