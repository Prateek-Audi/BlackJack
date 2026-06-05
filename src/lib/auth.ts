import type { User } from '../types/game';

export const USERS: User[] = [
  {
    email: 'dealer@blackjack.com',
    password: 'Dealer123',
    role: 'dealer',
    id: 'dealer-1',
    name: 'Dealer',
  },
  {
    email: 'player1@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-1',
    name: 'Player 1',
  },
  {
    email: 'player2@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-2',
    name: 'Player 2',
  },
  {
    email: 'player3@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-3',
    name: 'Player 3',
  },
  {
    email: 'player4@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-4',
    name: 'Player 4',
  },
  {
    email: 'player5@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-5',
    name: 'Player 5',
  },
  {
    email: 'player6@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-6',
    name: 'Player 6',
  },
  {
    email: 'player7@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-7',
    name: 'Player 7',
  },
  {
    email: 'player8@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-8',
    name: 'Player 8',
  },
  {
    email: 'player9@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-9',
    name: 'Player 9',
  },
  {
    email: 'player10@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-10',
    name: 'Player 10',
  },
  {
    email: 'player11@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-11',
    name: 'Player 11',
  },
  {
    email: 'player12@blackjack.com',
    password: 'Player123',
    role: 'player',
    id: 'player-12',
    name: 'Player 12',
  },
];

export function authenticateUser(email: string, password: string): User | null {
  const user = USERS.find((u) => u.email === email && u.password === password);
  return user || null;
}
