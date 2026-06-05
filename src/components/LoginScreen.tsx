import { useState } from 'react';
import { authenticateUser } from '../lib/auth';
import type { User } from '../types/game';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = authenticateUser(email, password);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid credentials');
    }
  };

  const quickLogin = (userEmail: string, userPassword: string) => {
    const user = authenticateUser(userEmail, userPassword);
    if (user) {
      onLogin(user);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-5xl mb-2">Blackjack</h1>
          <p className="text-muted-foreground">Premium Multiplayer Casino</p>
        </div>

        <div className="bg-secondary/50 backdrop-blur-sm rounded-lg border border-border p-8 mb-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-input-background border border-border rounded px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="player@blackjack.com"
              />
            </div>
            <div>
              <label className="block text-sm mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-input-background border border-border rounded px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="••••••••"
              />
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
            <button
              type="submit"
              className="w-full bg-primary text-primary-foreground rounded px-4 py-2.5 font-medium hover:opacity-90 transition-opacity"
            >
              Login
            </button>
          </form>
        </div>

        <div className="space-y-3">
          <p className="text-sm text-muted-foreground text-center">Quick Login</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => quickLogin('dealer@blackjack.com', 'Dealer123')}
              className="bg-primary/20 border border-primary/40 rounded px-4 py-2 text-sm hover:bg-primary/30 transition-colors"
            >
              Dealer
            </button>
            <button
              onClick={() => quickLogin('player1@blackjack.com', 'Player123')}
              className="bg-card/50 border border-border rounded px-4 py-2 text-sm hover:bg-card/70 transition-colors"
            >
              Player 1
            </button>
            <button
              onClick={() => quickLogin('player2@blackjack.com', 'Player123')}
              className="bg-card/50 border border-border rounded px-4 py-2 text-sm hover:bg-card/70 transition-colors"
            >
              Player 2
            </button>
            <button
              onClick={() => quickLogin('player3@blackjack.com', 'Player123')}
              className="bg-card/50 border border-border rounded px-4 py-2 text-sm hover:bg-card/70 transition-colors"
            >
              Player 3
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
