# 🎬 Lynx Movies

### Discover movies. Explore series. Find your next watch.

Lynx Movies is a modern cinematic discovery platform designed to bring movies, television series, and anime into one immersive browsing experience.

Built with a modern web stack, Lynx Movies combines rich entertainment metadata, intelligent discovery integrations, and a cinematic user interface to make exploring entertainment easier and more enjoyable.

---

## ✨ Features

### 🎞️ Cinematic Discovery
- Explore movies and television series.
- Browse detailed title pages.
- Discover trending and popular entertainment.
- Search across a rich entertainment catalog.
- Explore genres, artwork, and title information.

### 🔎 Intelligent Recommendations
- Discover similar movies and television series.
- Explore related titles through recommendation integrations.
- Find new entertainment based on existing interests.

### 📺 Television Discovery
- Explore television series and episode information.
- Discover upcoming episodes.
- Navigate between seasons and episodes.

### 🌍 Streaming Availability
- Explore streaming availability information.
- Discover platforms associated with supported titles and regions.

### ▶️ Playback Architecture
- Playback-oriented frontend architecture.
- Support for modern adaptive streaming technologies.
- Designed to accommodate independent playback integrations.

*Full-length playback depends on the availability and integration of compatible content providers.*

### 🎨 Modern User Experience
- Cinematic dark interface.
- Responsive layouts.
- Interactive title browsing.
- Smooth transitions and animations.
- Rich visual presentation.

---

## 🧰 Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| UI Components | Radix UI |
| Animation | Motion |
| Routing | React Router |
| State Management | Zustand |
| Data Fetching | TanStack Query |
| Backend Connectivity | Convex |
| Authentication | OIDC / Hercules Auth |
| Streaming Technologies | HLS.js, dash.js |
| Testing | Vitest, Testing Library |
| Containerization | Docker |
| Web Server | Nginx |

---

## 🏗️ Architecture

Lynx Movies follows a modular frontend architecture with integrations for external entertainment data services and application infrastructure.

```mermaid
flowchart TD
    A[User] --> B[Lynx Movies Interface]

    B --> C[React + TypeScript]
    C --> D[Movie Discovery]
    C --> E[Series Discovery]
    C --> F[Search & Recommendations]
    C --> G[Playback Interface]

    D --> H[TMDB]
    E --> H
    E --> I[TVmaze]
    F --> J[TasteDive]
    D --> K[Watchmode]

    C --> L[Convex]
    C --> M[Authentication]

    G --> N[HLS.js / dash.js]
    N --> O[Compatible Playback Sources]
```

---

## 🐳 Containerized Deployment

Lynx Movies includes a multi-stage Docker build.

The production image uses:

- Node.js for building the frontend.
- Nginx Unprivileged for serving the production application.
- A lightweight Alpine-based runtime environment.

This separates the frontend build environment from the production web server.

---

## 🧪 Development

The project uses a standard modern JavaScript development workflow.

```bash
npm install
npm run dev
```

Build the production frontend:

```bash
npm run build
```

Run the test suite:

```bash
npm run test
```

Run lint checks:

```bash
npm run lint
```

---

## 📌 Project Status

Lynx Movies is an evolving entertainment discovery platform.

Its architecture is designed to support additional discovery services, application integrations, and independent playback providers as development progresses.

---

## ⚖️ Third-Party Services

Lynx Movies integrates with third-party services to provide entertainment metadata, recommendations, authentication, and related functionality.

All third-party services remain subject to their respective terms, licensing requirements, and attribution policies.

Lynx Movies is an independent project and is not affiliated with or endorsed by the third-party services it integrates with.
