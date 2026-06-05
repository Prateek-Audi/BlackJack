# Multiplayer Blackjack Casino

A premium, fully-functional multiplayer Blackjack web application with a luxurious casino interface. Built with React, TypeScript, and Zustand.

## Features

### Complete Game Implementation
- **Standard Blackjack Rules**: Hit, Stand, Double Down, Split, Surrender
- **Automatic Card Dealing**: Shuffled deck, automatic dealing, dealer AI
- **Smart Hand Value Calculation**: Soft/hard hands, automatic Ace conversion
- **Multiplayer Support**: Up to 6 players + dealer
- **Role-Based Authentication**: Dealer (admin) and Player roles
- **Chip Management**: Dealer can assign/remove chips, players can bet
- **Statistics Tracking**: Win/loss records, blackjacks, total profit/loss
- **Round History**: Complete history of all rounds played
- **Proper Payouts**: Standard wins (1:1), Blackjack (3:2), Push, Surrender (50% return)

### Premium Casino Interface
- **Dark Casino Theme**: Green felt table, gold accents, elegant typography
- **Animated Card Dealing**: Smooth card animations with motion
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Updates**: Live game state across all dashboards
- **Professional Typography**: Playfair Display for headings, Inter for UI

### Dealer Dashboard
- Add/remove players from the table
- Assign/remove chips to players
- Start and reset rounds
- View all player hands and bets
- Access statistics and round history
- Monitor game log in real-time

### Player Dashboard
- Place bets with quick bet buttons
- View cards with animated dealing
- Take actions (Hit, Stand, Double Down, Split, Surrender)
- See other players at the table
- View personal statistics
- Real-time turn indicator

## Getting Started

### Installation

```bash
npm install
```

Or if using pnpm:

```bash
pnpm install
```

### Running the Application

```bash
npm run dev
```

The application will start at `http://localhost:5173/`

## Login Credentials

### Dealer Account
- **Email**: dealer@blackjack.com
- **Password**: Dealer123
- **Role**: Dealer (Full table control)

### Player Accounts
All players use the same password: `Player123`

- **Player 1**: player1@blackjack.com
- **Player 2**: player2@blackjack.com
- **Player 3**: player3@blackjack.com
- **Player 4**: player4@blackjack.com
- **Player 5**: player5@blackjack.com
- **Player 6**: player6@blackjack.com

## How to Play

### For Dealers

1. **Login** as dealer using dealer@blackjack.com
2. **Add Players**: Use the "Player Management" panel to add players to the table
3. **Assign Chips**: Select a player and add chips (e.g., 1000 chips each)
4. Wait for players to place bets (they must login separately)
5. **Start Round**: Click "Start Round" once players have placed bets
6. Cards are automatically dealt
7. Players take turns automatically
8. Dealer plays automatically after all players finish
9. Payouts are calculated and applied automatically
10. **Reset Round** to start a new round

### For Players

1. **Login** as a player (player1@blackjack.com, etc.)
2. Wait for dealer to add you to the table and assign chips
3. **Place Bet**: Use quick bet buttons (10, 25, 50, 100) or enter a custom amount
4. Wait for dealer to start the round
5. When it's your turn, choose your action:
   - **Hit**: Take another card
   - **Stand**: Keep your current hand
   - **Double Down**: Double your bet and take exactly one more card
   - **Split**: Split matching cards into two hands (requires additional bet)
   - **Surrender**: Give up and lose only half your bet
6. View results when the round finishes
7. Check your statistics to track performance

## Game Rules

### Card Values
- **2-10**: Face value
- **J, Q, K**: 10 points
- **Ace**: 1 or 11 (automatically optimized)

### Winning Conditions
- **Blackjack**: Ace + 10-value card on initial deal (pays 3:2)
- **Win**: Higher value than dealer without busting
- **Push**: Same value as dealer (bet returned)
- **Lose**: Lower value than dealer or bust (over 21)

### Dealer Rules
- Dealer must hit on 16 or below
- Dealer must stand on 17 or above

### Payout Examples
- **Normal Win**: Bet 100 → Return 200 (profit: 100)
- **Blackjack**: Bet 100 → Return 250 (profit: 150)
- **Push**: Bet 100 → Return 100 (profit: 0)
- **Lose**: Bet 100 → Return 0 (loss: 100)
- **Surrender**: Bet 100 → Return 50 (loss: 50)

## Tech Stack

- **React 18.3** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Zustand** - State management
- **Tailwind CSS** - Styling
- **Motion** (Framer Motion) - Animations
- **Lucide React** - Icons
- **Sonner** - Toast notifications

## Architecture

### State Management
All game state is managed in a Zustand store (`src/store/gameStore.ts`):
- Player management
- Game flow (betting, dealing, playing, finishing)
- Card dealing and hand values
- Chip management
- Statistics tracking
- Round history

### Components
- `LoginScreen`: Authentication interface
- `DealerDashboard`: Dealer control panel
- `PlayerDashboard`: Player game interface
- `PlayingCard`: Animated card component
- `Statistics`: Player stats and leaderboard
- `RoundHistory`: Historical round data

### Game Engine
- Deck creation and shuffling (`src/lib/deck.ts`)
- Card value calculation
- Blackjack detection
- Hand validation

## Features Breakdown

### ✅ Fully Implemented
- Role-based authentication
- Multiplayer simulation (no backend needed)
- Complete Blackjack rules
- Chip management system
- Betting system
- Card dealing with animations
- Player actions (Hit, Stand, Double Down, Split, Surrender)
- Dealer AI
- Win/loss calculation
- Payout system
- Statistics tracking
- Round history
- Leaderboard
- Responsive design
- Dark mode casino theme

### 🎨 Visual Features
- Premium casino aesthetic
- Green felt table background
- Gold accent colors
- Animated card dealing
- Smooth transitions
- Professional typography
- Mobile-responsive layout

## Development Notes

- No backend required - all logic runs client-side
- No external APIs or databases
- Uses local storage patterns through Zustand
- Fully TypeScript typed
- Production-ready code structure
- Modular and maintainable architecture

## License

This project is for educational and demonstration purposes.
