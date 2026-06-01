# Pickleball Open Play Management System

Real-time 5-court pickleball open play control center with admin PIN protection, queue-based matchmaking, and Socket.io live updates.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [XAMPP](https://www.apachefriends.org/) with MySQL running

## Database Setup (XAMPP)

1. Start **Apache** and **MySQL** in the XAMPP Control Panel.
2. Open **phpMyAdmin** at http://localhost/phpmyadmin
3. Import or run the SQL file: [`server/sql/schema.sql`](server/sql/schema.sql)
   - Creates database `pickleball_open_play`
   - Creates tables and seeds 5 courts
4. If upgrading an existing database, also run [`server/sql/migration-v2.sql`](server/sql/migration-v2.sql)

## Backend Setup

```bash
cd server
cp .env.example .env   # edit DB credentials if needed
npm install
npm run dev
```

Server runs at **http://localhost:3001**

Default admin PIN: **1234** (set in `server/.env`)

## Frontend Setup

```bash
cd client
npm install
npm run dev
```

Dashboard runs at **http://localhost:5173**

## Features

- **Admin-only** — no player logins; PIN-protected registration and match control
- **Winner / Loser queues only** — new players join Winner queue; manual court assignment by admin
- **Teammate shuffling** — previous partners are split onto opposing teams when possible
- **Rating system (%)** — beating stronger opponents increases rating more; losing to weaker opponents decreases more
- **Daily & monthly leaderboards** with historical months
- **All-time leaderboard** — wins, losses, win rate, rating
- **Match history** — scores, courts, rating changes per match
- **Calendar** — pick a day to see matches and daily rankings

## API Routes

| Method | Route | PIN | Description |
|--------|-------|-----|-------------|
| POST | `/api/players` | Yes | Register player → winner queue |
| DELETE | `/api/players/:id` | Yes | Permanently delete player from database |
| POST | `/api/match/remove-player` | Yes | Remove from active match only (stays registered) |
| GET | `/api/players` | No | List active players |
| GET | `/api/players/:id/stats` | No | Full player stats + match history |
| GET | `/api/courts` | No | Courts with current matches |
| GET | `/api/queues` | No | Winner / loser queues |
| GET | `/api/leaderboard` | No | All-time (default) |
| GET | `/api/leaderboard/daily?date=` | No | Daily rankings |
| GET | `/api/leaderboard/monthly?year=&month=` | No | Monthly rankings |
| GET | `/api/calendar?date=` | No | Day matches + daily leaderboard |
| GET | `/api/history/matches` | No | Match history (optional `date`, `limit`) |
| POST | `/api/match/assign` | Yes | Manually assign 4 players to a court |
| POST | `/api/match/end` | Yes | End match → WAITING_RESULT |
| POST | `/api/match/finish` | Yes | Confirm result + ratings + auto-assign |
| GET | `/api/health` | No | DB connectivity check |

Admin PIN is sent via header: `x-admin-pin`

## Match Flow

1. **Add Player** (admin) → **Winner queue**
2. **Assign 4 players** to an empty court (Courts tab → Assign 4 Players)
3. **End Match** → enter score → confirm result
4. Winners → **Winner queue**, losers → **Loser queue**
5. Court stays **empty** until admin assigns again (no auto-fill)

## Socket.io Events

- `state_sync` — full snapshot on connect
- `player_added`, `match_started`, `match_waiting_result`
- `match_finished`, `court_available`, `queue_updated`, `player_assigned`

## Manual Test Walkthrough

1. Start MySQL, import schema, run server + client.
2. Open http://localhost:5173 — confirm **Live Connected** badge.
3. Set admin PIN when prompted (use `1234`).
4. Add 12 players: `Alice`, `Bob`, `Carol`, `Dave`, `Eve`, `Frank`, `Grace`, `Henry`, `Ivy`, `Jack`, `Kate`, `Leo`.
5. Verify **3 courts** go LIVE (4 players each) and queues update.
6. On Court 1, click **End Match** → modal opens.
7. Enter scores `11` / `7`, select **Team A**, click **Confirm Result**.
8. Verify Court 1 resets, winners appear in **Winner Queue**, losers in **Loser Queue**.
9. Check **Leaderboard** for updated W/L.
10. Add more players and confirm empty courts auto-fill.

## Project Structure

```
Pickleball/
├── server/          # Express + MySQL + Socket.io
├── client/          # React + Vite + Tailwind
└── README.md
```
