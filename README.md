<div align="center">
   <img width="180" alt="Farmily logo" src="public/logos/Farmily.png" />
</div>

# Farmily

### Empower every link in the farm-to-market journey.

**Farmily is a farmer-first, multi-stakeholder agriculture platform prototype.** It brings farm planning, AI-assisted guidance, produce discovery, and partner workflows together—so farmers, customers, experts, delivery partners, and storage partners can take part in one connected journey.

> 🌱 **Our motivation:** Useful information and market access should be easier to reach, whatever your role in agriculture.

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)](https://vite.dev/)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)
![Project status](https://img.shields.io/badge/status-prototype-orange)

---

## Contents

- [Why Farmily?](#why-farmily)
- [The Farmily journey](#the-farmily-journey)
- [Who Farmily helps](#who-farmily-helps)
- [Features at a glance](#features-at-a-glance)
- [How it works](#how-it-works)
- [Research behind the project](#research-behind-the-project)
- [Technology](#technology)
- [Get started](#get-started)
- [Available commands](#available-commands)
- [Project structure](#project-structure)
- [Backend API](#backend-api)
- [Data, AI, and security notes](#data-ai-and-security-notes)
- [Where we want to go next](#where-we-want-to-go-next)
- [Contributing](#contributing)
- [License](#license)

## Why Farmily?

Agriculture is a shared journey, but the people who grow, buy, advise on, transport, and store food often use disconnected tools. Farmily explores a more joined-up experience: a farmer can plan and list a crop; a customer can discover produce; and experts and supply-chain partners have dedicated spaces for their part of the process.

Farmily is being built around three ideas:

- **One journey, many roles:** give each participant tools designed for their needs, while connecting their work to a wider farm-to-market flow.
- **Practical access:** bring planning, market discovery, learning, and support into one approachable product.
- **Human-centered technology:** use AI as an assistant—not a replacement for farmers' knowledge, trusted data, or qualified experts.

Farmily aims to help people make better-informed decisions and find one another more easily. It does not guarantee crop outcomes, prices, sales, delivery, or professional diagnoses.

## The Farmily journey

<div align="center">
   <img src="docs/farmily-journey.svg" alt="The Farmily journey connecting farmers, customers, delivery partners, experts, storage partners, learning, and community" width="100%" />
</div>

*This diagram describes the product vision and prototype workflows; it is not a promise that every hand-off is already connected to a live service.*

## Who Farmily helps

<details open>
<summary><strong>🌾 Farmers — plan, learn, and reach the market</strong></summary>

The farmer experience brings crop and farm-planning utilities, weather and mandi context, AI-assisted price guidance, image-based crop questions, learning resources, community, and produce listings together. The goal is to help farmers explore options, prepare for key decisions, and become easier for customers to discover—without suggesting that software can guarantee a better price or harvest.

</details>

<details>
<summary><strong>🧺 Customers and buyers — discover produce and order</strong></summary>

Buyers can browse marketplace items and farmer information, search and explore categories, use a cart, and follow the prototype order flow. The intended benefit is a clearer path from discovering produce to learning who is offering it, while helping customers explore local agricultural supply.

</details>

<details>
<summary><strong>🧑‍🔬 Agricultural experts — organize farmer support</strong></summary>

The expert workspace explores triage, case management, consultation, scheduling, field intelligence, knowledge resources, prescription records, analytics, and community. It is intended to help experts organize requests and context so that support can be easier to coordinate. Several expert views currently use mock or sample data; the workspace is not a substitute for validated professional practice.

</details>

<details>
<summary><strong>🚚 Delivery partners — manage delivery work</strong></summary>

The delivery dashboard prototype includes shift planning, an online/offline state, order acceptance, active-order status, pickup and delivery verification flows, incident reporting, earnings, and performance views. It explores how delivery work might fit into the produce journey. Order alerts and operational data are simulated or mocked in parts of the current prototype.

</details>

<details>
<summary><strong>🏬 Storage partners — respond to storage requests</strong></summary>

Storage partners can review sample requests that include crop, quantity, and duration, then move a request through accepted and completed states. This explores a way for farmers to find storage support and for facilities to manage requests. Current request handling is prototype-level and uses browser storage rather than a production storage-booking service.

</details>

## Features at a glance

| Experience | What the prototype includes | Why it can be useful |
| --- | --- | --- |
| **Farm planning and soil** | Crop calendar and care, harvest planning, crop rotation, irrigation planning, fertilizer and seed-rate calculators, and soil-health tracking. | Helps organize crop-cycle decisions and common field-planning questions in one place. Recommendations should be checked against local conditions and expert advice. |
| **Crop support** | Crop Doctor / Crop Clinic image-assisted questions, AI follow-up, and expert-request pathways. | Gives farmers a starting point for investigating visible crop concerns and finding support; it is not a confirmed diagnosis. |
| **Market and farm finances** | Mandi prices, price trends, AI Price Advisor, middleman offer checks, profit and opportunity analysis, and a loan calculator. | Helps users compare context and think through options; shown prices, estimates, and AI-generated values must be independently verified. |
| **Marketplace and customer discovery** | Farmer produce listings, buyer search and categories, nearby-farmer discovery, product views, cart, and an order flow. Buyer views also include mandi, weather, and crop-calendar widgets. | Brings discovery and seller information closer together for customers, while giving farmers a place to present available produce. |
| **Weather, maps, and location** | Weather-focused tools, location-aware views, and an interactive state-level agriculture challenges map. | Helps users consider local context while planning; data availability and map indicators depend on their configured source. |
| **Learning and community** | Learning content, market news, calendar content, community posts, and post interactions. | Makes it easier to explore information, learn from content, and share experiences. |
| **Support and everyday tools** | Government-scheme discovery, emergency and SOS entry points, guided tutorials, profile tools, and an AI companion. | Surfaces possible support pathways and helps users get oriented in the application. Availability and outcomes are not guaranteed. |
| **Expert workspace** | Triage, case management, consultation, scheduling, field intelligence, knowledge resources, prescription records, analytics, and community. | Helps experts explore ways to organize farmer requests and supporting context. Several views currently use mock or sample data. |
| **Delivery workspace** | Shift planning, online/offline toggle, order acceptance, active orders, pickup/delivery verification, incident reporting, earnings, and performance views. | Demonstrates tools that may help a delivery partner organize work; current order and payout flows are not live logistics services. |
| **Storage workspace** | Review sample storage requests with crop, quantity, and duration, then update request status. | Demonstrates a potential farmer-to-facility request flow; it is not a live capacity, booking, or inventory system. |
| **Language and usability** | In-app English, Hindi, and Telugu translations, plus guided onboarding and voice-related UI features. | Moves toward a more accessible, familiar experience; language coverage and assistive behavior vary by feature. |

### AI assistance

The app integrates Google Gemini for text and image-enabled assistance. Text requests can fall back to Groq if Gemini is unavailable. AI behavior depends on API keys, provider access, connectivity, and provider limits. AI responses can be wrong; treat them as suggestions to verify, not as authoritative agronomic, medical, legal, or financial advice.

> **Prototype honesty:** The interface demonstrates a broad product direction, but some dashboards and workflows use seeded examples, mock data, simulated actions, or browser-local persistence. See [Data, AI, and security notes](#data-ai-and-security-notes) before deploying or relying on it.

## How it works

1. The React application presents a dashboard tailored to the selected user role.
2. The frontend calls the local Node.js API for account, profile, marketplace, listing, order, learning, and community data.
3. During development, Vite forwards `/api` requests to the backend.
4. The backend persists prototype data in a local JSON database and can initialize it from seed data.
5. AI features call the configured AI providers from the browser in the current prototype architecture.

## Research behind the project

Farmily is accompanied by a research paper available through IEEE Xplore. The paper provides research context for the project alongside this working prototype.

📄 **[Read the Farmily research paper on IEEE Xplore](https://ieeexplore.ieee.org/abstract/document/11594224)**

The paper and the software serve different purposes: the paper presents research, while this repository contains an evolving implementation. Please consult the publication itself for its exact title, authors, methods, and findings.

## Technology

- **Frontend:** React 19, TypeScript, and Vite
- **Backend:** Node.js HTTP server using built-in modules (no Express dependency)
- **Prototype persistence:** JSON file database in `backend/data/` and browser `localStorage`
- **AI providers:** Google Gemini, with Groq fallback for text requests
- **UI and visualization:** Tailwind CSS via CDN, Framer Motion, Chart.js, Leaflet, and Three.js ecosystem libraries

## Get started

### Prerequisites

- Node.js 18 or newer (Node.js 20 LTS is a good choice)
- npm
- API keys for the AI features you want to use

### 1. Clone and install

```bash
git clone https://github.com/rajvarshith14/farmily-enterprise.git
cd farmily-enterprise
npm install
```

### 2. Configure environment variables

Create a `.env` file in the repository root. Add the keys for the providers you want to enable:

```dotenv
VITE_GEMINI_API_KEY=your_gemini_api_key
VITE_GROQ_API_KEY=your_groq_api_key
```

The Vite configuration also reads `GEMINI_API_KEY` for Gemini integrations that use the compatibility variable. If a feature that uses that path needs it, add:

```dotenv
GEMINI_API_KEY=your_gemini_api_key
```

Do not commit `.env` or real API keys. The application can be explored without configuring AI keys, but AI-powered features will not work correctly.

### 3. Start the application

```bash
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:3000`). The development script starts both the frontend and backend. The API normally listens on port `4000`.

To run either process separately, use two terminals:

```bash
npm run dev:server
```

```bash
npm run dev:web
```

The Vite development server proxies `/api` to `http://localhost:4000`.

## Available commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the frontend and backend together. |
| `npm run dev:web` | Start the Vite frontend only. |
| `npm run dev:server` | Start the Node.js API server only. |
| `npm run build` | Build the frontend for production. |
| `npm run preview` | Preview the built frontend locally. |
| `npm run lint` | Run the TypeScript compiler check (`tsc --noEmit`). |
| `npm run start:server` | Start the backend server. |

## Project structure

```text
.
├── App.tsx                 # Main application and role-based view orchestration
├── components/             # Feature UI and dashboards
├── contexts/               # Shared React contexts, including language support
├── data/                   # Frontend data and static resources
├── backend/
│   ├── server.mjs          # REST API server
│   ├── seedData.mjs        # Initial prototype data
│   └── data/               # Runtime JSON database (created/updated locally)
├── services/               # API and AI service integrations
├── src/utils/              # Shared AI fallback utilities
├── landing page/           # Landing-page source and components
├── translations.ts         # In-app translation strings
├── types.ts                # Shared TypeScript types
├── scripts/dev.mjs         # Starts frontend and backend together
└── package.json            # Dependencies and npm scripts
```

## Backend API

The local API includes the following routes:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Check backend availability. |
| `POST` | `/api/auth/register` | Register an account. |
| `POST` | `/api/auth/login` | Sign in. |
| `GET` | `/api/me` | Get the current authenticated user. |
| `PUT` | `/api/profile` | Update the user profile. |
| `GET` | `/api/marketplace` | Get marketplace products and farmer information. |
| `GET` | `/api/listings` | Browse farmer listings. |
| `POST` | `/api/listings` | Create a listing. |
| `DELETE` | `/api/listings/:id` | Delete a listing. |
| `GET` | `/api/community` | Get community posts. |
| `POST` | `/api/community/posts` | Create a community post. |
| `POST` | `/api/community/posts/:id/like` | Toggle a post like. |
| `GET` | `/api/learning/content` | Get learning content. |
| `GET` | `/api/learning/news` | Get market news. |
| `GET` | `/api/learning/calendar` | Get learning/calendar data. |
| `POST` | `/api/orders` | Create an order. |

## Data, AI, and security notes

- **Prototype storage:** The JSON database and browser `localStorage` are for local prototyping, not production-scale or multi-user deployment. Do not store real customer or farm data in a public deployment without replacing them with appropriate production services.
- **Browser API keys:** Variables prefixed with `VITE_` are embedded in client-side code and are visible to users. The current AI integration is designed for a prototype. For a public or production deployment, route provider requests through a secured server, keep secrets server-side, and apply suitable authentication, quotas, and monitoring.
- **AI output:** AI suggestions may be inaccurate, incomplete, or out of date. Check important crop-health, pesticide, financial, and market decisions with trusted local sources or qualified professionals. Image-based suggestions are not a laboratory diagnosis.
- **Market and weather information:** Availability and accuracy depend on the data source and prototype configuration. Do not treat sample or generated values as verified live data.
- **Accounts:** The app includes prototype authentication and session flows. Review and harden authentication, authorization, password handling, and data protection before using it with real users.

## Where we want to go next

**This is not the final version of Farmily.** The current repository is a foundation and a way to explore the product direction. We want to keep learning from farmers and every partner in the journey, then improve the product with their real-world needs at the center.

| Next area to explore | Who it should help | What better could look like |
| --- | --- | --- |
| **Listen and test with stakeholders** | Farmers, customers, experts, delivery and storage partners | Pilot with real users, learn where tasks are confusing, and prioritize changes based on evidence rather than assumptions. |
| **More dependable market and weather data** | Farmers and customers | Clearly sourced, timestamped information that users can understand and verify. |
| **A secure, scalable foundation** | Everyone using the platform | Replace prototype persistence with an appropriate production database, robust access controls, privacy protections, and reliable operational monitoring. |
| **Connected order and logistics workflows** | Farmers, customers, delivery and storage partners | Explore transparent order status, practical hand-offs, and partner workflows that work beyond simulated data. |
| **More inclusive access** | Farmers and customers across regions and abilities | Improve language coverage, accessibility, low-bandwidth behavior, mobile usability, and voice support through user testing. |
| **Responsible AI and expert collaboration** | Farmers and agricultural experts | Make AI limitations visible, improve evaluation with domain experts, and make it easier to escalate questions to qualified people. |
| **Clearer trust and outcomes** | All stakeholders | Help users understand where information comes from and evaluate whether the platform is genuinely useful to them. |

These are directions to investigate—not shipped features or fixed promises. The best next version should be shaped with the people who will use it.

> 🌱 **The long-term hope:** Farmily grows from a helpful set of prototype tools into a trusted, accessible ecosystem where the people who grow, advise, buy, move, and store food can work together with greater clarity.

## Contributing

Contributions, bug reports, and practical suggestions are welcome.

1. Open an issue describing the problem or proposed change.
2. Fork the repository and create a focused feature branch.
3. Make your change and run `npm run lint` and `npm run build`.
4. Open a pull request with a clear summary, screenshots for UI changes, and any relevant test or manual verification details.

Please avoid including credentials, private user information, or real farm data in issues, commits, or pull requests.

## License

Farmily is distributed under the [Apache License 2.0](LICENSE). Third-party packages and external assets may have their own licenses and terms.

---

<div align="center">
   <sub>Built to explore a more connected, accessible digital experience for agriculture.</sub>
</div>
