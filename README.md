# EduWatch AI

AI-powered academic session monitoring for Tanzanian universities. Tracks teacher check-ins, verifies venue GPS proximity, and runs a multi-agent pipeline for delay/missed/venue-mismatch alerts.

## Stack

- **Next.js 16** (App Router) + React 19
- JSON file database (`eduwatch-data.json`) — no external DB required
- JWT cookie auth · bcrypt passwords
- Multi-agent pipeline: Detection → Venue → Risk → Decision

## Quick start

```bash
npm install
npm run seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@eduwatch.ac.tz` | `password123` |
| Teacher | `fatma.hassan@udsm.ac.tz` | `password123` |
| Head of Department | `joseph.makundi@udsm.ac.tz` | `password123` |

## Features

- **Admin / HoD dashboard** — live sessions, alerts, analytics charts, AI agent log, campus map
- **Teacher portal** — today's schedule, GPS check-in, history, punctuality score
- **AI agents** — automatic alert creation on check-in with confidence scores
- **Venue verification** — Haversine distance vs venue geofence radius

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run seed` | Reset and reseeds demo data |
