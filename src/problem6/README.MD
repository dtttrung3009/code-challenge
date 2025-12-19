# Real-Time Leaderboard API Service

## Overview

This module is a backend API service responsible for managing a real-time leaderboard (scoreboard) that displays the top 10 users by score.  
The service supports secure score updates triggered by user actions on the frontend website and enables live updates to all connected clients viewing the scoreboard.

Key goals:
- Securely update user scores upon completion of authorized actions.
- Provide real-time broadcasting of leaderboard changes to connected clients.
- Efficiently serve the current top 10 leaderboard.
- Prevent unauthorized or malicious score manipulations.

## Features

- **Authenticated score submission** via REST API.
- **Real-time leaderboard updates** using WebSockets.
- **Top 10 leaderboard retrieval** with efficient querying.
- **Security** against cheating (authentication + basic anti-abuse measures).
- **High performance** for concurrent updates and broadcasts.

## Technology Stack Recommendations

- **Language/Framework**: Node.js with Express.js (or NestJS for better structure).
- **Database**: PostgreSQL (primary for persistent user scores) + Redis (for fast leaderboard ranking using Sorted Sets).
- **Real-time**: Socket.io (or native WebSockets) for bi-directional communication.
- **Authentication**: JWT (JSON Web Tokens) passed in Authorization header for REST and in WebSocket connection query/handshake.
- **Validation**: Zod or Joi for input validation.
- **Rate Limiting**: express-rate-limit or Redis-based to prevent abuse.
- **Logging/Monitoring**: Winston + Prometheus/Grafana (optional).

## API Endpoints

### 1. Submit Score Update (REST)
**POST** `/api/score/submit`

Auth: Required (JWT Bearer token)

Request Body:
```json
{
  "points": 50,                // Positive integer: points to add (action-specific)
  "actionId": "level_complete" // Optional string: identifier for the action type
}
```
Success Response (200 OK):
```json
{
  "success": true,
  "newScore": 1250,
  "rank": 8
}
```

Error Responses:

- 401 Unauthorized
- 400 Bad Request (invalid points)
- 429 Too Many Requests (rate limited)

### 2. Get Current Leaderboard (REST)
**GET** `/api/leaderboard/top10`
Auth: Optional (public access allowed if no sensitive user data)
Response (200 OK):
```json
{
  "leaderboard": [
    {
      "userId": "uuid-123",
      "username": "Player1",
      "score": 5000,
      "rank": 1
    },
    // ... up to 10 entries
  ],
  "updatedAt": "2025-12-19T10:00:00Z"
}
```

## Real-Time WebSocket Events
Clients connect to: wss://api.example.com/socket (or same origin /socket)

- Connection: Pass JWT in query string, e.g., ?token=eyJ...
Event emitted by server: leaderboard_update
- Payload:
```json
{
  "leaderboard": [ /* same as GET response */ ],
  "updatedAt": "ISO timestamp",
  "changedUserId": "uuid-123"  // optional: highlights who changed
}
```
- No client-to-server events required beyond connection (score updates via REST).

##  Data Flow Summary

- User completes action → Frontend calls POST /api/score/submit with JWT.
- Server authenticates → validates → atomically adds points in DB + updates Redis sorted set.
- If user's rank enters/changes in top 10 → fetch new top 10 from Redis.
- Server emits leaderboard_update to all connected WebSocket clients.
- Frontend receives event → updates scoreboard instantly.

## Security Considerations

- All score submissions require valid JWT.
- Points must be positive integers; action-specific validation can be added later.
- Rate limiting per user (e.g., max 10 submissions/minute).
- Server-side only score calculation — never trust client-provided current score.
- Use HTTPS/WSS exclusively.

## Database Schema (Simplified)
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  score BIGINT DEFAULT 0
);
```
Redis: Sorted Set leaderboard with member = userId, score = current score.