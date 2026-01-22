# Nexliox System Description - Post-Development State

This document describes the Nexliox system as it will exist after full development and implementation of the Software Requirements Specification (SRS).

## 1. High-Level System Overview

**Nexliox** is a comprehensive "Social Operating System" that unifies disparate digital behaviors—social networking, professional networking, content streaming, and e-commerce—into a single, privacy-first superapp ecosystem.

The system allows users to maintain multiple distinct identities (Personas) under a single root account, enabling them to switch contexts seamlessly (e.g., from a professional job seeker to an anonymous political commentator) without logging into different apps.

The system is built as a **modular superapp**:
*   **The Shell**: A host environment providing shared utilities like Authentication, Wallet, Notifications, and Navigation.
*   **Mini-Apps**: Specialized modules that plug into the Shell. Users perceive these as distinct "apps" within the ecosystem (e.g., *Pixora* for photos, *StreamSphere* for video, *ProLink* for careers).

---

## 2. User Experience & Flows

### The Shell Paradigm
The user interface is unified by the *Sentient Neo-Futuristic Cognitive Glass* design system.
*   **Navigation**: Users navigate via a persistent Shell dock that switches between active Mini-Apps.
*   **Unified Feed**: A centralized "Home" feed aggregates content from all mini-apps, using AI to rank a mix of videos, job posts, and social updates based on the active Persona's interests.

### Identity Management
*   **Root Account**: Handles login (Phone/OTP + MFA), billing, and security settings.
*   **Personas**: Users successfully separate their lives using Personas. A user might have a "Professional" persona for *ProLink* (real name, public) and a "Gamer" persona for *StreamSphere* (pseudonym, open access). Data leakage between personas is strictly prevented.

### Key User Journeys
1.  **Content Creation**: A shared media pipeline allows users to upload content once and remix it across apps (e.g., turn a *StreamSphere* video highlight into a *QuickCast* GIF).
2.  **Universal Search**: A single search bar queries across the entire ecosystem—finding jobs, videos, products, and communities simultaneously.
3.  **Cross-App Economy**: A unified "Wallet" allows creators to earn revenue in *StreamSphere* and spend it immediately in *NexMart*.

---

## 3. Key Services & Functionalities

The backend is composed of 22 specialized microservices:

### Core Platform Services
*   **Auth Service**: Central identity provider handling OTP login, MFA, and JWT issuance.
*   **User Profile Service**: Manages Persona profiles, KYC verification levels, and bank account linking.
*   **User Settings & Privacy Service**: Controls global privacy toggles, GDPR/DSR compliance, and OAuth links.
*   **User Notification Service**: Central gateway for Push, Email, and SMS notifications with "Do Not Disturb" scheduling.
*   **AI Gateway**: A proxy for all LLM interactions, handling prompt engineering, PII redaction, and cost management.
*   **Help & Support Service**: Manages support tickets and an AI-driven Knowledge Base.

### Social & Graph
*   **Social Graph Service**: The source of truth for relationships (Follows, Blocks, Mutes) across all personas.
*   **Social Feed Service**: Manages the "Fan-out" of posts to user timelines and aggregates the unified home feed.
*   **Chat & Calls Service (Pinglo)**: Real-time messaging hub supporting E2EE private chats, group chats, and WebRTC audio/video calls.
*   **Community & Live Service**: Manages groups/forums and orchestrates live audio/video rooms.

### Content & Media
*   **Video Service**: Enterprise-grade video processing pipeline (transcoding, HLS/DASH, DRM, copyright fingerprinting).
*   **Content Creation Service**: Asset management for creators, handling drafts, templates, and version control.
*   **Story & Status Service**: Manages ephemeral 24-hour content with strict TTL enforcement.
*   **Search & Discovery Service**: Powered by Elasticsearch to provide full-text, semantic, and geospatial search.
*   **Recommendation Service**: Machine Learning engine driving the personalized feeds, using signals like dwell time and interactions.

### Commerce & Economy
*   **E-Commerce Service**: Full marketplace backend for *NexMart*, handling catalogs, inventory, and order fulfillment.
*   **Payments Orchestration Service**: Manages the double-entry ledger, processes payments (Stripe integration), and handles creator payouts.
*   **Monetization & Ads Service**: Real-Time Bidding (RTB) ad server and creator revenue sharing management.

### Specialized Domain Services
*   **Job Search Service**: Backend for *ProLink*, managing job listings, applications tracking, and resume parsing.
*   **Events Scheduling Service**: Manages ticketing, RSVPs, and calendar integration for virtual and physical events.
*   **Knowledge QA Service**: Backend for *Questora*, utilizing AI to summarize answers and manage reputation scores.
*   **Creator Studio Service**: Provides analytics dashboards and scheduling tools for professional creators.

---

## 4. Architecture

### Frontend Architecture
*   **Web**: Micro-Frontend architecture using Webpack Module Federation. Each Mini-App is deployed independently but rendered into a shared App Shell.
*   **Mobile**: "Super App" architecture using Flutter. The host app manages native bridges (camera, biometric auth), while Mini-Apps are dynamically loaded bundles.

### Backend Infrastructure
*   **Compute**: Kubernetes (EKS) clusters with auto-scaling Node groups (General, Memory-Optimized, GPU for AI/Video).
*   **Event-Driven**: Services communicate asynchronously via Apache Kafka (e.g., `OrderPlaced` event triggers `NotificationService` and `InventoryService`).
*   **Data Persistence**: Polyglot persistence strategy:
    *   **PostgreSQL**: Transactional data (Auth, Ledger, Orders).
    *   **Cassandra**: High-volume write data (Chat logs, Feed timelines).
    *   **ClickHouse**: OLAP analytics (Ad impressions, Video views).
    *   **Redis**: High-speed caching and ephemeral state (Presence, Rate limits).
    *   **Elasticsearch**: Search indexing.

---

## 5. Quality & Security Aspects

### Security Strategy
*   **Zero Trust**: All services require mutual TLS (mTLS) and strict JWT validation via the API Gateway.
*   **Data Privacy**: PII is encrypted at rest and redacted by the AI Gateway before leaving the boundary.
*   **Compliance**: Built-in GDPR "Right to be Forgotten" workflows that orchestrate data deletion across all 22 microservices.
*   **Content Safety**: Automated moderation (text/image analysis) filters harmful content before it reaches the feed.

### Testing & Quality
*   **Testing Pyramid**: Heavy reliance on Unit Tests (60%), followed by Integration Tests (30%) and critical path E2E Tests (10%).
*   **Observability**: Full tracing with OpenTelemetry, metrics via Prometheus/Grafana, and centralized logging.
*   **Resiliency**: Circuit breakers prevent cascading failures (e.g., if AI Gateway fails, the system falls back to basic heuristics without crashing).
