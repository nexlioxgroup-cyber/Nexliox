# Frontend Architecture

The Nexliox frontend architecture is designed to support a scalable, modular, and high-performance superapp experience. It employs a micro-frontend approach for the web and a modular mini-app architecture for mobile platforms.

**References**
- User flows and routing: `docs/01_SRS/02_User_Flows.md`
- Design system and mini-app UI specs: `docs/01_SRS/03_UI_UX_Guidelines.md`

## Web Architecture (Micro-Frontends)

### Overview
To accommodate the diverse range of services (Social, E-Commerce, Video, etc.) without building a monolithic frontend, Nexliox uses a Micro-Frontend architecture. This allows independent teams to develop, test, and deploy features autonomously.

### Core Components

#### 1. App Shell (The Host)
- **Technology**: React.js / Next.js
- **Responsibilities**:
  - Global Navigation (Sidebar, Topbar)
  - User Authentication & Session Management
  - Routing & Deep Linking orchestration
  - Global State (Theme, User Preferences)
  - Layout Management

#### 2. Micro-Frontends (Remotes)
Each major domain is a separate remote application exposed via Module Federation (Webpack 5).

- **Social Feed MFE**: Timeline, Posting, Stories
- **Commerce MFE**: Product Listing, Cart, Checkout
- **Video MFE**: Player, Streaming, Upload Studio
- **Creator Studio MFE**: Analytics, Dashboard, Payouts
- **Chat MFE**: Messaging, Audio/Video Calls (WebRTC)

### Integration Pattern
- **Module Federation**: Dynamic runtime loading of remote modules.
- **Shared Libraries**: Core UI Kit (Components, Design Tokens), Utilities (Date, Formatters).
- **Communication**: Custom Event Bus / Window Events for cross-MFE communication (e.g., "Add to Cart" from Video MFE).

### Technology Stack
- **Framework**: Next.js 14+ with React 18 (App Router)
- **State Management**: TanStack Query (Server State), Zustand (Client State)
- **Styling**: Tailwind CSS (Utility-first), Framer Motion (Animations)
- **Build Tooling**: Webpack 5 (Module Federation), Turborepo (Monorepo management)
- **Deployment**: Vercel (optimized for Next.js)

## Frontend Infrastructure

### Deployment Strategy
- **CDN**: Vercel / Cloudflare Pages for edge delivery.
- **CI/CD**: GitHub Actions pipelines for each MFE.
- **Feature Flags**: LaunchDarkly / Unleash for gradual rollouts.

### Performance Optimization
- **SSG/ISR**: Static generation for marketing pages.
- **Lazy Loading**: Route-based code splitting.
- **Image Optimization**: responsive next/image.
- **Service Workers**: PWA capabilities for offline support.

## Design System (NexUI)

A centralized UI library ensures consistency across all micro-frontends.

- **Atomic Design**: Atoms (buttons), Molecules (cards), Organisms (forms).
- **Theming**: Dark/Light mode support via CSS variables.
- **Accessibility**: WCAG 2.1 AA compliance (ARIA labels, keyboard nav).
