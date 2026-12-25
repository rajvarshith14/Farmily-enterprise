# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
npm run dev          # Start frontend (port 3000) and backend (port 4000) concurrently
npm run dev:web      # Start frontend only (Vite)
npm run dev:server   # Start backend only (Node.js)
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # TypeScript type checking
```

### Environment Setup
Create `.env` file with:
```
VITE_GEMINI_API_KEY=your_key_here
VITE_GROQ_API_KEY=your_key_here
```

## Architecture Overview

### Tech Stack
- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS
- **Backend:** Custom Node.js HTTP server (no Express) with JSON file database
- **AI:** Gemini 1.5 Flash (primary) → Groq LLaMA 3.3 70B (fallback)
- **State:** localStorage for auth tokens, user profiles, and AI conversation history

### Project Structure
```
farmily---enterprise-farmer-to-market-ecosystem/
├── App.tsx                    # Single-file main app (~12K lines, state-based routing)
├── backend/
│   ├── server.mjs             # REST API server (auth, marketplace, community, listings)
│   ├── seedData.mjs           # Initial database seed data
│   └── data/db.json           # JSON file database (auto-created)
├── components/                # 50+ React components organized by feature
│   ├── community/             # Farmily Connect social feed
│   ├── dashboard/             # Farmer Health Dashboard
│   ├── delivery/              # Delivery Partner dashboard
│   ├── expert/                # Expert consultation dashboard
│   └── landing/               # Landing page components
├── services/
│   ├── apiService.ts          # Backend API client (fetch wrapper)
│   ├── geminiService.ts       # AI service (50KB, all AI interactions)
│   └── aiProfileStorage.ts    # LocalStorage AI profile management
├── landing page/              # Separate Vite app for landing page
├── contexts/
│   └── LanguageContext.tsx    # i18n for 13 Indian languages
└── types.ts                   # Shared TypeScript types
```

### Key Architectural Patterns

**State-Based Routing:** No React Router. `App.tsx` uses `activeTab` state to control views:
- `'landing'` → Landing page component
- `'home'` → Role-specific dashboard (Farmer/Buyer/Expert/Delivery/Storage)
- `'market'` → Buyer marketplace
- `'sell'` → Farmer sell page
- `'connect'` → Farmily Connect community feed
- `'auth'` → Login/register page

**Role System:** Five user roles with distinct dashboards:
- `farmer` — Full toolkit, sell page, AI companion, health dashboard
- `buyer` — Marketplace with cart/checkout
- `expert` — Consultation triage and case management
- `delivery_partner` — Order acceptance and earnings tracking
- `storage_partner` — Storage facility management

**AI Architecture:** `services/geminiService.ts` + `src/utils/aiWithFallback.js`
- All AI calls route through `callAI()` function
- Gemini 1.5 Flash for text and image (Crop Doctor)
- Automatic fallback to Groq LLaMA 3.3 for text when Gemini fails
- Language-aware error messages (13 Indian languages)

**Authentication Flow:**
1. JWT-like tokens stored in `localStorage.farmily_token`
2. User data in `localStorage.farmily_user`
3. Backend sessions tracked in `db.sessions` array
4. Middleware: `authenticate(req, db)` validates Bearer token

**Data Persistence:**
- Production: JSON file database (`backend/data/db.json`)
- Client-side: localStorage for session, AI profiles, demo state
- Seed data auto-merged on startup via `readDb()`

**i18n System:** `contexts/LanguageContext.tsx`
- 13 Indian languages + English
- Translation keys use dot notation: `t('home.weatherTemp')`
- Language auto-detected from AI profile

### Backend API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/me` | Get current user |
| PUT | `/api/profile` | Update profile |
| GET | `/api/marketplace` | Get products and farmers |
| GET | `/api/listings` | Get farmer listings |
| POST | `/api/listings` | Create listing |
| DELETE | `/api/listings/:id` | Delete listing |
| GET | `/api/community` | Get community feed |
| POST | `/api/community/posts` | Create post |
| POST | `/api/community/posts/:id/like` | Toggle like |
| GET | `/api/learning/content` | Get learning articles |
| GET | `/api/learning/news` | Get market news |
| POST | `/api/orders` | Create order |

### Important Conventions

- **Component naming:** PascalCase with descriptive suffix (e.g., `FarmilyAICompanion.tsx`, `MandiPricesModal.tsx`)
- **AI prompts:** Always specify `responseMimeType: "application/json"` for structured output
- **JSON parsing:** Use `parseAIResponse()` from `geminiService.ts` to handle markdown-wrapped JSON
- **Mandi price caching:** 10-minute cache in `globalMandiCache` object
- **AI profile storage:** Separate from user data in `aiProfileStorage.ts` with `readAIProfile()`/`writeAIProfile()`
