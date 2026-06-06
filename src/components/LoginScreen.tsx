import { useState } from 'react';
import { authenticateUser, createGuestUser } from '../lib/auth';
import type { User } from '../types/game';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [guestName, setGuestName] = useState('Guest');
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

  const handleGuestLogin = () => {
    const user = createGuestUser(guestName.trim() || 'Guest');
    onLogin(user);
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

        <div className="bg-card/40 border border-border rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-3">Play as a guest</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Get 50,000 chips for the session. If you lose them, exit and rejoin to reset your balance.
          </p>
          <div className="space-y-4">
            <div>
              <label className="block text-sm mb-2">Name</label>
              <input
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="w-full bg-input-background border border-border rounded px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Guest name"
              />
            </div>
            <button
              type="button"
              onClick={handleGuestLogin}
              className="w-full bg-secondary text-secondary-foreground rounded px-4 py-2.5 font-medium hover:opacity-90 transition-opacity"
            >
              Play as Guest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
