export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
  faceDown?: boolean;
}

export interface Hand {
  cards: Card[];
  bet: number;
  status: 'playing' | 'stand' | 'bust' | 'blackjack' | 'surrender' | 'won' | 'lost' | 'push';
  isDoubled: boolean;
  isSplit: boolean;
  insurance?: number;
}

export interface Player {
  id: string;
  email: string;
  name: string;
  chips: number;
  hands: Hand[];
  currentHandIndex: number;
  stats: PlayerStats;
}

export interface PlayerStats {
  totalGames: number;
  wins: number;
  losses: number;
  draws: number;
  blackjacks: number;
  totalProfit: number;
  highestChips: number;
}

export interface RoundHistory {
  roundNumber: number;
  players: {
    id: string;
    name: string;
    bet: number;
    hands: Hand[];
    result: string;
    payout: number;
  }[];
  dealerHand: Card[];
  dealerValue: number;
}

export type GamePhase = 'waiting' | 'betting' | 'dealing' | 'insurance' | 'playing' | 'dealer-turn' | 'finished';

export type UserRole = 'dealer' | 'player' | 'guest';

export interface User {
  email: string;
  password: string;
  role: UserRole;
  id: string;
  name: string;
}
