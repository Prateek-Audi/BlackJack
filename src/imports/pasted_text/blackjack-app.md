# Build a Complete Multiplayer Blackjack Web Application

Create a complete, production-quality Multiplayer Blackjack Web Application with a premium casino-style interface.

The application must be fully functional without any backend or external APIs. All logic, authentication, multiplayer simulation, chip management, betting, card distribution, game state, payouts, and statistics should be handled entirely on the client side.

The final project should be immediately runnable using:

```bash
npm install
npm run dev
```

---

# Technology Stack

* React.js (Latest Version)
* TypeScript
* Vite
* Zustand or Context API for state management
* Tailwind CSS
* Framer Motion for animations
* Fully responsive design
* No backend
* No APIs
* No database
* Local dummy data only

---

# Authentication

Implement role-based login using hardcoded credentials.

## Dealer (Admin)

Email:
[dealer@blackjack.com](mailto:dealer@blackjack.com)

Password:
Dealer123

Role:
Dealer

---

## Player Accounts

Player 1

Email:
[player1@blackjack.com](mailto:player1@blackjack.com)

Password:
Player123

Role:
Player

---

Player 2

Email:
[player2@blackjack.com](mailto:player2@blackjack.com)

Password:
Player123

Role:
Player

---

Player 3

Email:
[player3@blackjack.com](mailto:player3@blackjack.com)

Password:
Player123

Role:
Player

---

Player 4

Email:
[player4@blackjack.com](mailto:player4@blackjack.com)

Password:
Player123

Role:
Player

---

Player 5

Email:
[player5@blackjack.com](mailto:player5@blackjack.com)

Password:
Player123

Role:
Player

---

Player 6

Email:
[player6@blackjack.com](mailto:player6@blackjack.com)

Password:
Player123

Role:
Player

---

# Game Configuration

## Table Capacity

* Minimum Players: 1 Player + Dealer
* Maximum Players: 6 Players + Dealer

## Dealer Responsibilities

Dealer can:

* Assign chips
* Remove chips
* Start round
* Reset round
* Reset table
* View all player hands
* View bets
* View statistics
* View round history

Dealer DOES NOT manually deal cards.

Card dealing must be automatic.

---

# Initial Chips Management

Dealer can assign chips before a round begins.

Examples:

* Player 1 = 1000 chips
* Player 2 = 1000 chips
* Player 3 = 1000 chips

Dealer controls:

* Add Chips
* Remove Chips
* Reset Chips
* Reset All Players

---

# Deck & Card System

Implement a realistic Blackjack deck.

Requirements:

* Standard 52-card deck
* Random shuffle before every round
* Random card dealing
* Automatic reshuffle when round restarts

Card Values:

* 2-10 = Face Value
* Jack = 10
* Queen = 10
* King = 10
* Ace = 1 or 11 (automatically optimized)

---

# Blackjack Rules

Implement standard casino Blackjack.

## Initial Deal

Dealer receives:

* 2 cards
* One face up
* One face down

Each player receives:

* 2 cards

---

## Player Actions

Players can:

### Hit

Receive one additional card.

### Stand

End turn.

### Double Down

Requirements:

* Allowed only on first move
* Bet is doubled
* Exactly one additional card
* Turn ends automatically

### Split

Requirements:

* Only available when first two cards are equal rank
* Creates two separate hands
* Each hand receives a new card
* Requires matching additional bet

### Surrender

Requirements:

* Allowed before first action
* Lose only half bet
* Round ends for that player

---

# Dealer Rules

Dealer must:

* Hit on 16 or below
* Stand on 17 or above

Dealer actions occur automatically after all players finish.

---

# Betting System

Before each round:

Players can place bets.

Requirements:

* Bet cannot exceed available chips
* Bet cannot be zero
* Bet must be positive
* Bet deducted when round starts

Dealer can:

* Lock betting
* Start game

---

# Hand Value Logic

Correctly calculate:

* Soft hands
* Hard hands
* Ace conversion (11 → 1)
* Blackjack detection
* Bust detection

---

# Winning Logic

Implement complete result calculation.

## Player Wins

When:

* Dealer busts and player does not
* Player total > Dealer total
* Player has Blackjack and dealer does not

Result:

WIN

---

## Player Loses

When:

* Player busts
* Dealer total > Player total
* Dealer Blackjack and player does not

Result:

LOSE

---

## Draw

When:

* Player total equals dealer total
* Both have Blackjack

Result:

PUSH

---

# Payout Rules

Implement correct casino payouts.

## Normal Win

Player Bet = 100

Payout:

200 Returned

(Net Profit = 100)

Formula:

Original Bet + Win Amount

---

## Blackjack Win

Player receives Blackjack on initial deal.

Payout:

3:2

Example:

Bet = 100

Return = 250

(Net Profit = 150)

---

## Push (Draw)

Example:

Bet = 100

Return = 100

(Net Profit = 0)

---

## Lose

Example:

Bet = 100

Return = 0

(Net Profit = -100)

---

## Surrender

Example:

Bet = 100

Return = 50

(Net Loss = 50)

---

## Double Down Win

Example:

Initial Bet = 100

Double Down = 200 Total

Return = 400

(Net Profit = 200)

---

## Double Down Lose

Example:

Initial Bet = 100

Double Down = 200 Total

Return = 0

(Net Loss = 200)

---

## Split Hands

Each split hand should be resolved independently.

Example:

Hand A = Win

Hand B = Lose

Apply payouts separately.

---

# Game Flow

1. Dealer logs in
2. Players log in
3. Dealer assigns chips
4. Players place bets
5. Dealer starts round
6. Automatic shuffle
7. Automatic dealing
8. Players take turns sequentially
9. Dealer plays automatically
10. Results calculated
11. Payouts applied
12. Statistics updated
13. New round available

---

# Multiplayer Simulation

Since there is no backend:

Create simulated multiplayer behavior.

Requirements:

* Multiple player seats
* Turn management
* Shared game state
* Active player indicator
* Dealer dashboard
* Player dashboards

Should feel like a real multiplayer blackjack table.

---

# Dealer Dashboard

Display:

* Connected players
* Chips
* Bets
* Current hands
* Current scores
* Dealer cards
* Round controls
* Logs
* Statistics

Actions:

* Start Round
* End Round
* Assign Chips
* Reset Table
* New Round

---

# Player Dashboard

Display:

* Current chips
* Current bet
* Cards
* Hand value
* Available actions
* Win/Loss status
* Turn indicator

Actions:

* Place Bet
* Hit
* Stand
* Double Down
* Split
* Surrender

---

# Statistics System

Track per player:

* Total Games
* Total Wins
* Total Losses
* Total Draws
* Total Blackjacks
* Win Percentage
* Current Chips
* Highest Chip Count
* Total Profit/Loss

Display leaderboard.

---

# Round History

Store and display:

* Round Number
* Bets
* Final Hands
* Winners
* Losers
* Blackjack Wins
* Payouts

Show in a collapsible history panel.

---

# UI / UX Design

Create a premium online casino experience.

Requirements:

* Green Blackjack table
* Circular seating layout
* Dealer at top center
* Players around table
* Realistic cards
* Animated dealing
* Card flip animation
* Chip stacks
* Responsive design
* Mobile support
* Tablet support
* Desktop support
* Smooth transitions
* Modern typography

Visual style should resemble professional online blackjack platforms.

---

# Additional Features

Implement:

* Sound Effects Toggle
* Music Toggle
* Dark Mode
* Leaderboard
* Round History
* Current Turn Highlight
* Dealer Action Log
* Toast Notifications
* Reset Game
* New Game
* Confirm Dialogs

---

# Edge Cases

Handle all scenarios correctly:

* Player Blackjack
* Dealer Blackjack
* Multiple Blackjacks
* Player Bust
* Dealer Bust
* Push
* Double Down
* Split Hands
* Split Aces
* Surrender
* Insufficient Chips
* Empty Table
* Maximum Players Reached
* Minimum Players Not Met
* Simultaneous Winners

---

# Deliverables

Generate:

* Complete React Application
* Production-Ready Folder Structure
* Reusable Components
* Zustand/Context State Management
* Authentication System
* Full Blackjack Engine
* Betting Engine
* Payout Engine
* Statistics Engine
* Round History System
* Responsive Design
* README Documentation

The application should be fully playable immediately after installation with no backend, no APIs, and no additional setup required.
