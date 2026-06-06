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
    email: 'mohitsoni@blackjack.com',
    password: 'Mohit123',
    role: 'player',
    id: 'player-1',
    name: 'Mohit Soni',
  },
  {
    email: 'monil@blackjack.com',
    password: 'Monil123',
    role: 'player',
    id: 'player-2',
    name: 'Monil',
  },
  {
    email: 'sunil@blackjack.com',
    password: 'Sunil123',
    role: 'player',
    id: 'player-3',
    name: 'Sunil',
  },
  {
    email: 'ayush@blackjack.com',
    password: 'Ayush123',
    role: 'player',
    id: 'player-4',
    name: 'Ayush',
  },
  {
    email: 'pratyaksh@blackjack.com',
    password: 'Pratyaksh123',
    role: 'player',
    id: 'player-5',
    name: 'Pratyaksh',
  },
  {
    email: 'Hhmanshu@blackjack.com',
    password: 'Himanshu123',
    role: 'player',
    id: 'player-6',
    name: 'Himanshu',
  },
  {
    email: 'tushar@blackjack.com',
    password: 'Tushar123',
    role: 'player',
    id: 'player-7',
    name: 'Tushar',
  },
  {
    email: 'pramod@blackjack.com',
    password: 'Pramod123',
    role: 'player',
    id: 'player-8',
    name: 'Pramod',
  },
  {
    email: 'love@blackjack.com',
    password: 'Love123',
    role: 'player',
    id: 'player-9',
    name: 'Love',
  },
  {
    email: 'rajveer@blackjack.com',
    password: 'Rajveer123',
    role: 'player',
    id: 'player-10',
    name: 'Rajveer',
  },
  {
    email: 'vaibhav@blackjack.com',
    password: 'Vaibhav123',
    role: 'player',
    id: 'player-11',
    name: 'Vaibhav',
  },
  {
    email: 'mandeep@blackjack.com',
    password: 'Mandeep123',
    role: 'player',
    id: 'player-12',
    name: 'Mandeep',
  },
];

export function authenticateUser(email: string, password: string): User | null {
  const user = USERS.find((u) => u.email === email && u.password === password);
  return user || null;
}

export function createGuestUser(name = 'Guest'): User {
  const id = `guest-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  return {
    email: `${id}@guest.blackjack`,
    password: '',
    role: 'guest',
    id,
    name: name || 'Guest',
  };
}
