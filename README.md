# GameStore

A full-stack game library management application built with a **React + TypeScript** frontend and a **.NET 10 Minimal API** backend using **Entity Framework Core** and **SQLite**.

---

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Project Structure](#project-structure)
- [Backend — GamestoreApi](#backend--gamestoreapi)
  - [Technology Stack](#technology-stack)
  - [API Endpoints](#api-endpoints)
  - [Data Models](#data-models)
  - [DTOs](#dtos)
  - [Database](#database)
  - [Configuration](#configuration)
- [Frontend — GameStore.React](#frontend--gamestorereact)
  - [Technology Stack](#technology-stack-1)
  - [Pages & Routes](#pages--routes)
  - [Components](#components)
  - [API Clients](#api-clients)
  - [Models](#models)
  - [Theme & Styling](#theme--styling)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Running the Backend](#running-the-backend)
  - [Running the Frontend](#running-the-frontend)
- [Development Notes](#development-notes)
  - [Vite Proxy Configuration](#vite-proxy-configuration)
  - [Migrations](#migrations)

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────┐
│                    Browser (SPA)                             │
│  React 19 + TypeScript + React Router 7 + Bootstrap 5       │
│  Vite Dev Server (port 5173)                                 │
└──────────────────────┬───────────────────────────────────────┘
                       │  /api/* (proxy)
                       ▼
┌──────────────────────────────────────────────────────────────┐
│              .NET 10 Minimal API (port 5107)                 │
│  Entity Framework Core + SQLite                              │
│  Extension Methods for modular endpoint registration         │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────┐
│                     SQLite Database                          │
│                  GameStore.db                                │
└──────────────────────────────────────────────────────────────┘
```

The frontend communicates with the backend via RESTful HTTP calls. During development, Vite proxies `/api` requests to the .NET server, avoiding CORS issues.

---

## Project Structure

```
gameStore/
├── GamestoreApi/                  # .NET 10 Backend
│   ├── Data/
│   │   ├── GameStoreContext.cs     # EF Core DbContext
│   │   ├── DataExtensions.cs      # Extension methods (DB setup, migration)
│   │   └── Migrations/            # EF Core migrations
│   ├── Dtos/                      # Data Transfer Objects
│   │   ├── GameSummaryDto.cs
│   │   ├── GameDetailsDto.cs
│   │   ├── CreateGameDto.cs
│   │   ├── UpdateGameDto.cs
│   │   ├── GameDto.cs
│   │   └── GenreDto.cs
│   ├── Endpoints/
│   │   ├── GamesEndpoints.cs      # CRUD endpoints for games
│   │   └── GenresEndpoints.cs     # List endpoint for genres
│   ├── Models/
│   │   ├── Game.cs                # Game entity
│   │   └── Genre.cs               # Genre entity
│   ├── Properties/
│   │   └── launchSettings.json
│   ├── Program.cs                 # Entry point & middleware
│   ├── appsettings.json           # Configuration
│   ├── appsettings.Development.json
│   ├── GamestoreApi.csproj
│   ├── GameStore.db               # SQLite database file
│   └── games.http                 # HTTP test requests (REST Client)
│
├── GameStore.React/               # React Frontend
│   ├── src/
│   │   ├── clients/
│   │   │   ├── GamesClient.ts     # HTTP client for games API
│   │   │   └── GenresClient.ts    # HTTP client for genres API
│   │   ├── components/
│   │   │   ├── DeleteGameModal.tsx # Delete confirmation modal
│   │   │   ├── NavMenu.tsx        # Top navigation bar
│   │   │   └── ToastContainer.tsx # Toast notification context/provider
│   │   ├── models/
│   │   │   ├── GameSummary.ts
│   │   │   ├── GameDetails.ts
│   │   │   ├── Genre.ts
│   │   │   └── CommandResult.ts
│   │   ├── pages/
│   │   │   ├── Home.tsx           # Game library listing
│   │   │   └── EditGame.tsx       # Create/Edit game form
│   │   ├── App.tsx                # Layout shell (NavMenu + Outlet)
│   │   ├── main.tsx               # Entry point & routing
│   │   ├── index.css              # Global dark theme styles
│   │   └── vite-env.d.ts
│   ├── index.html
│   ├── vite.config.ts
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   ├── tsconfig.node.json
│   └── eslint.config.js
│
├── .gitignore
└── README.md
```

---

## Backend — GamestoreApi

### Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| .NET | 10.0 | Runtime & framework |
| ASP.NET Core Minimal API | 10.0 | HTTP API (no controllers) |
| Entity Framework Core | 10.0 | ORM / data access |
| SQLite | — | Database provider |
| C# | 13 | Language |

### API Endpoints

#### Games

| Method | Route | Description | Response |
|---|---|---|---|
| `GET` | `/games` | List all games | `200` — `List<GameSummaryDto>` |
| `GET` | `/games/{id}` | Get game by ID | `200` — `GameDetailsDto` / `404` |
| `POST` | `/games` | Create a new game | `201` — `GameDetailsDto` |
| `PUT` | `/games/{id}` | Update an existing game | `204` / `404` |
| `DELETE` | `/games/{id}` | Delete a game | `204` |

#### Genres

| Method | Route | Description | Response |
|---|---|---|---|
| `GET` | `/genres` | List all genres | `200` — `List<GenreDto>` |

### Data Models

**Game**
```
Id          int (PK)
Name        string (required, max 50)
GenreId     int (FK → Genres.Id)
Genre       Genre (navigation property)
Price       decimal (range 1–100)
ReleaseDate DateOnly
```

**Genre**
```
Id   int (PK)
Name string (required)
```

### DTOs

| DTO | Direction | Fields |
|---|---|---|
| `GameSummaryDto` | Response (list) | `Id`, `Name`, `Genre` (string), `Price`, `ReleaseDate` |
| `GameDetailsDto` | Response (detail) | `Id`, `Name`, `GenreId`, `Price`, `ReleaseDate` |
| `CreateGameDto` | Request (create) | `Name` [Required, Max 50], `GenreId` [Range 1–50], `Price` [Range 1–100], `ReleaseDate` |
| `UpdateGameDto` | Request (update) | Same as `CreateGameDto` |
| `GenreDto` | Response | `Id`, `Name` |

### Database

- **Provider:** SQLite
- **File:** `GameStore.db` (auto-generated)
- **ORM:** Entity Framework Core (Code-First with migrations)
- **Connection string:** `Data Source=GameStore.db`
- **Migrations:** Auto-applied on startup via `app.MigrateDb()`
- **Seed data:** 5 genres pre-loaded (Fighting, RPGs, Platformers, Racing, Sports)

### Configuration

**`appsettings.json`:**
```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning",
      "Microsoft.EntityFrameworkCore.Database.Command": "Warning"
    }
  },
  "AllowedHosts": "*",
  "ConnectionStrings": {
    "GameStore": "Data Source=GameStore.db"
  }
}
```

**Launch profiles:**
- `http` — `http://localhost:5107`
- `https` — `https://localhost:7010`

---

## Frontend — GameStore.React

### Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.1 | UI framework |
| TypeScript | 5.9.3 | Type safety |
| Vite | 7.2.7 | Build tool & dev server |
| React Router DOM | 7.10.1 | Client-side routing |
| Bootstrap | 5.3.8 | CSS framework (navbar, modal, grid) |
| Bootstrap Icons | 1.11.3 | Icon set |
| ESLint | 9.39.1 | Linting |

### Pages & Routes

| Route | Component | Description |
|---|---|---|
| `/` | `Home` | Game library listing with search, sort, and game cards |
| `/editgame` | `EditGame` | Create a new game |
| `/editgame/:id` | `EditGame` | Edit an existing game |

### Components

| Component | Description |
|---|---|
| **NavMenu** | Sticky top navigation bar with branding |
| **ToastContainer** | Context-based toast notification system (success/error/info) with auto-dismiss |
| **DeleteGameModal** | Bootstrap modal for delete confirmation with danger styling |

### API Clients

**GamesClient** (`/api` base URL):
- `getGamesAsync()` → `GET /api/games` → `GameSummary[]`
- `getGameAsync(id)` → `GET /api/games/{id}` → `GameDetails`
- `addGameAsync(game)` → `POST /api/games` → `CommandResult`
- `updateGameAsync(game)` → `PUT /api/games/{id}` → `CommandResult`
- `deleteGameAsync(id)` → `DELETE /api/games/{id}` → `CommandResult`

**GenresClient** (`/api` base URL):
- `getGenresAsync()` → `GET /api/genres` → `Genre[]`

### Models

| Interface | Fields |
|---|---|
| `GameSummary` | `id`, `name`, `genre`, `price`, `releaseDate` |
| `GameDetails` | `id`, `name`, `genreId`, `price`, `releaseDate` |
| `Genre` | `id`, `name` |
| `CommandResult` | `succeeded`, `errors` |

### Theme & Styling

The application uses a custom **dark space theme** defined in `index.css`:

- **Background:** Deep navy/charcoal (`#0a0a1a`, `#12122a`)
- **Cards:** Semi-transparent surfaces (`#1a1a35` with `rgba` overlays)
- **Accents:** Cyan (`#00d4ff`), Purple (`#7c3aed`), Pink (`#ec4899`)
- **States:** Green (`#22c55e`) for success, Red (`#ef4444`) for danger
- **Effects:** Glassmorphism, gradient borders, glow shadows, smooth transitions
- **Typography:** Inter font family (Google Fonts)
- **Icons:** Bootstrap Icons via CDN

---

## Getting Started

### Prerequisites

- [.NET 10.0 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) (v18 or later)
- npm (ships with Node.js)

### Running the Backend

```bash
cd GamestoreApi
dotnet run
```

The API starts on `http://localhost:5107`. On first run, EF Core applies migrations and seeds the genre data automatically.

### Running the Frontend

```bash
cd GameStore.React
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173`. The proxy configuration forwards `/api/*` requests to `http://localhost:5107`.

Open `http://localhost:5173` in your browser to use the application.

---

## Development Notes

### Vite Proxy Configuration

The frontend dev server proxies API calls to avoid CORS:

```ts
// vite.config.ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5107',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, '')
    }
  }
}
```

Example: A frontend request to `/api/games` is proxied to `http://localhost:5107/games`.

### Migrations

To create a new EF Core migration:

```bash
cd GamestoreApi
dotnet ef migrations add <MigrationName>
dotnet ef database update
```

Migrations are applied automatically at application startup via `app.MigrateDb()`.

### Available Scripts

**Backend:**
| Command | Description |
|---|---|
| `dotnet run` | Start the API |
| `dotnet build` | Build the project |
| `dotnet watch` | Start with hot reload |
| `dotnet ef migrations add <name>` | Create a new migration |

**Frontend:**
| Command | Description |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
