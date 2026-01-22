# Nexliox Software Requirements Specification (SRS)

## Document Control

| Attribute | Value |
| --- | --- |
| **Product Name** | Nexliox |
| **Product Type** | Next Generation Privacy-First Social Platform |
| **Version** | 1.0 (Complete & Locked) |
| **Status** | Production Ready Requirements Baseline |
| **Ownership** | Nexliox Core Product & Engineering Team |
| **Last Updated** | 2026-01-11 |

### Revision History
| Version | Date | Description | Author |
| :--- | :--- | :--- | :--- |
| 0.1 | 2025-10-01 | Initial Draft & Concept | Product Team |
| 0.5 | 2025-11-15 | Architectural Definition & Microservices | Engineering Lead |
| 0.9 | 2025-12-20 | Full Functional Requirements & UI Flows | Product Owner |
| 1.0 | 2026-01-11 | Production Baseline (Locked) | QA & Governance |

### Approvals
| Role | Name | Signature | Date |
| :--- | :--- | :--- | :--- |
| **Project Sponsor** | Executive Board | ____________________ | ________ |
| **Product Manager** | Head of Product | ____________________ | ________ |
| **Lead Architect** | Principal Eng. | ____________________ | ________ |

---

## 1. Introduction & Product Definition

### 1.1 Purpose
This Software Requirements Specification (SRS) defines the authoritative baseline for the design, development, validation, and deployment of Nexliox, a next-generation modular social ecosystem. It aligns vision, functionality, architecture, and traceability for product stakeholders, engineering, QA, and strategic partners.

### 1.2 Product Overview
Nexliox is a multi-modal, AI-native social operating system that unifies fragmented digital behaviors into a single ecosystem. Each module operates as a mini-app within the Nexliox Shell, sharing identity, privacy, economy, and safety controls.

| Module | Purpose | Inspiration |
| --- | --- | --- |
| Shell (Main App) | Core identity, unified feed, rituals, AI companion, discovery | — |
| QuickCast | Micro posts, threads, real-time interactions | Twitter |
| Questora | Structured Q&A, long-form insights | Quora |
| ProLink | Professional identity, networking, careers | LinkedIn |
| StreamSphere | Video streaming, channels, live | YouTube |
| VisionDesk | Creator analytics, monetization studio | YouTube Studio |
| Pixora | Visual storytelling, reels, immersive content | Instagram |
| Pinglo | Private messaging, encrypted groups | WhatsApp |
| NexMart | Social commerce, marketplace | Amazon |
| HiveSphere | Communities, forums, governance | Reddit |

### 1.3 Product Vision
Nexliox becomes the default digital home for the next generation, enabling expression across formats, community building, structured knowledge sharing, monetization, contextual communication, discovery, and adaptive AI companionship. Key design principles:
- **Modular** mini-apps inside a cohesive shell.
- **AI Native** personalization, moderation, creation.
- **Privacy-Centric** controls, encryption, compliance.
- **Scalable** microservices, event-driven, cloud-native.
- **Future-Proof** extensibility to AR, voice, immersive.

### 1.4 Goals & Target Audience
Goals include unifying digital behaviors, empowering creators/communities, new rituals, safe environments, multi-layered economy, adaptive experiences. Target audiences span everyday users, creators, professionals, community builders, sellers/brands, educators, and hyper-local organizers.

### 1.5 Unique Value Proposition
One account unlocks all expression modes across adaptive feeds, AI creation/companionship, integrated marketplace, and frictionless modularity. Nexliox is a privacy-first social operating system, not a single-purpose app.

### 1.6 Definitions, Acronyms, and Abbreviations
| Term | Definition |
| :--- | :--- |
| **Shell** | The core container application that provides shared services (Auth, Navigation, Notifications) to all hosted Mini-Apps. |
| **Mini-App** | A self-contained functional module (e.g., QuickCast (codename: Pippro), StreamSphere) that runs within the Shell context. |
| **Persona** | A distinct identity profile under a root Account (e.g., "Professional", "Anonymous") with specific privacy and visibility settings. |
| **Root Account** | The unified credentials and billing entity that owns multiple Personas. |
| **Microservice** | An independent backend service responsible for a specific domain (e.g., `auth-service`, `video-service`). |
| **Zero-Algorithm** | A feed mode that displays content strictly chronologically without AI ranking. |
| **View-Once** | Media content that is deleted from the server and device immediately after being viewed. |
| **Ritual** | Synchronized social activities (e.g., "Daily Duo") requiring user participation to unlock content. |
| **DPO** | Data Protection Officer - A specialized admin role with access to compliance and KYC data. |
| **V1** | The first production release version of the product. |
| **SRS** | Software Requirements Specification. |
| **FR / NFR** | Functional Requirement / Non-Functional Requirement. |

### 1.7 References
1.  **IEEE Std 830-1998**: IEEE Recommended Practice for Software Requirements Specifications.
2.  **ISO/IEC/IEEE 29148:2018**: Systems and software engineering — Life cycle processes — Requirements engineering.
3.  **Nexliox API Reference**: `docs/architecture/api-contracts.md` (Internal).
4.  **Nexliox User Data Flows**: `docs/01_SRS/02_User_Flows.md`.
5.  **Nexliox UI/UX Guidelines**: `docs/01_SRS/03_UI_UX_Guidelines.md`.

---

## 2. System Overview & Architecture Scope

### 2.1 High-Level Architecture
Nexliox uses an enterprise-grade monorepo with distinct backend/front-end platforms, 22+ microservices, generated SDKs, and shared packages. Deployment leverages Kubernetes, ArgoCD, Helm, Terraform, and GitOps.

#### System Context Diagram
```mermaid
graph TD
    User((User))
    Admin((Admin))
    
    subgraph "Nexliox Ecosystem (The Shell)"
        Frontend[Mobile & Web Apps]
        Gateway[API Gateway]
        
        subgraph "Mini-Apps"
            QuickCast
            StreamSphere
            ProLink
            HiveSphere
            Others[...]
        end
        
        Frontend -->|Hosts| QuickCast
        Frontend -->|Hosts| StreamSphere
        Frontend -->|Hosts| Others
    end
    
    subgraph "Backend Infrastructure (K8s)"
        Gateway --> Auth[Auth Service]
        Gateway --> Feed[Social Feed Service]
        Gateway --> Media[Video/Media Services]
        Gateway --> UserSvc[User Profile Service]
        Gateway --> TwentyPlus[20+ Other Services...]
        
        Auth --> DB[(Primary DB Cluster)]
        Feed --> Cache[(Redis Cache)]
        Media --> S3[(Object Storage)]
    end

    User -->|Interacts| Frontend
    Admin -->|Manages| Frontend
    Frontend -->|HTTPS/WSS| Gateway
```

```
Nexliox/
├── .githooks/
├── .github/
├── archives/
│   └── security/tools/trivy-bin/contrib/
├── deployment/
│   ├── argocd/*.yaml (per service)
│   ├── helm/<service>/(Chart, templates, values)
│   ├── k8s/(api-gateway, blue-green, network policies)
│   ├── manifests/(observability, policies, collectors, vault)
│   ├── scripts/(deploy, verify; PowerShell & Bash)
│   └── terraform/(dns, eks, iam, rds, redis, vpc, vars)
├── developer instruction/(AI_instruction, Nexliox SRS, features)
├── docker/(backend, frontend/mobile, frontend/web)
├── docs/(architecture, guides)
├── packages/
│   ├── sdk/src/generated/(service SDKs)
│   └── shared/(auth, cache, config, errors, eventbus, logger,
│       middleware, rate-limiter, sdk, security, services,
│       storage, tracing, types, utils)
├── platforms/
│   ├── backend/(domains/<22 services>, infra, schemas, scripts)
│   └── frontend/(apps/mobile, apps/web, shared packages, tools)
├── scripts/
├── root configs (.eslintrc.json, .prettierrc, pnpm, etc.)
└── workspace metadata
```

### 2.2 Key Components
- **Backend Services (22):** ai-gateway, auth-service, chat-calls-service, community-live-service, content-creation-service, creator-studio-analytics-service, ecommerce-service, events-scheduling-service, help-support-service, job-search-service, knowledge-qa-service, monetization-ads-service, payments-orchestration-service, recommendation-engine, search-discovery-service, social-feed-service, social-graph-service, story-status-service, user-notification-service, user-profile-service, user-settings-privacy-service, video-service.
- **Deployment Architecture:** Terraform (IaC), Kubernetes + Helm, ArgoCD GitOps, observability stack (Prometheus, Grafana, Jaeger, Loki).
- **Development Practices:** pnpm monorepo, shared libraries, generated SDKs, environment-specific configs.
- **Tech Stack:** Node.js/TypeScript backend, web/mobile front-end, AWS infra (EKS, RDS, etc.), Docker containers, GitHub CI/CD.
- **Operational Pillars:** 1) GitHub/CI-CD, 2) Backend, 3) Frontend, 4) API orchestration, 5) Deployment.

### 2.3 Shell vs Mini-Apps
The Shell owns identity, privacy, safety, economy, rituals, AI companion, notifications, real-time spaces, hyper-local discovery, moderation, and navigation. Mini-apps (QuickCast, Questora, ProLink, StreamSphere, VisionDesk, Pixora, Pinglo, NexMart, HiveSphere) plug into shell services and must comply with shared rules.

### 2.4 Logical Subsystems (7+1)
1. Identity & Access  
2. Content & Interaction  
3. Media & AI  
4. Feed & Discovery  
5. Real-Time & Communication  
6. Economy & Monetization  
7. Community & Governance  
8. Platform & Infrastructure

### 2.5 Deployment & Technology Scope
- Mobile (Android/iOS) + responsive web.
- REST/GraphQL APIs, auth lifecycle, business logic, WebSockets, background jobs, media handling, AI integration, ML pipelines, data warehousing.

### 2.6 Integration Scope
Abstracted internal services integrate with payments (UPI, Paytm, banks), KYC providers, FCM/APNs, observability stack, optional AI vendors. Domain features never call third parties directly.

### 2.7 Out of Scope (v1)
No full AR/VR worlds, desktop clients, cross-posting, blockchain governance, advanced brand CRM/ads, third-party plugin marketplace.

---

## 3. User Roles & Permissions Model

### 3.1 Identity Structure
The Nexliox identity model decouples the **Root Account** (Authentication/Billing) from the **Persona** (Social Identity). This allows users to maintain multiple context-specific identities under a single login.

---

## 4. Non-Functional Requirements (NFRs)

### 4.1 Performance & Latency
*   **API Response Time:** 95% of read requests must complete within **200ms**. Write requests within **500ms**.
*   **Feed Loading:** Initial "Time to Interactive" (TTI) for the Social Feed must be **< 1.5 seconds** on 4G networks.
*   **Media Streaming:** Video playback start time (buffer) must be **< 1 second**.
*   **Real-Time Messaging:** Message delivery latency (end-to-end) must be **< 100ms**.

### 4.2 Scalability & Availability
*   **Horizontal Scaling:** All microservices must be stateless and capable of auto-scaling based on CPU/Memory/Request pressure.
*   **Uptime SLA:** The platform guarantees **99.95% availability** during business hours.
*   **Concurrency:** System must support **100,000 concurrent socket connections** per gateway cluster node.

### 4.3 Reliability
*   **Data Durability:** Critical data (User Profiles, Financial Ledgers) must have **99.999999999%** durability (Standard S3/RDS guarantees).
*   **Disaster Recovery:** RTO (Recovery Time Objective) of < 1 hour; RPO (Recovery Point Objective) of < 5 minutes.

### 4.4 Internationalization (i18n)
*   **Language Support:** The frontend must support RTL (Right-to-Left) layouts and dynamic resource bundles for 10+ languages.
*   **Timezones:** All dates stored in UTC; displayed in User Local Time.

---

## 5. Global Compliance, Security & Privacy

### 5.1 Privacy-First Architecture
*   **Data Minimization:** Services must only request the minimum data scope required for operation.
*   **Right to be Forgotten:** Automated workflows must exist to purge all user data across all 22 services within 30 days of deletion request (GDPR Art. 17).
*   **E2E Encryption:** Used for `Pinglo` private messages and `Wallet` private keys.

### 5.2 Security Standards
*   **Authentication:** OAuth 2.0 + OIDC for standard auth; FIDO2 (Biometric) support for sensitive actions.
*   **Rate Limiting:** Adaptive rate limiting per IP/User to prevent DDoS and scraping.
*   **Secret Management:** No credentials in code. All secrets managed via Vault/K8s Secrets.

### 5.3 Audit & Logging
*   **Immutable Logs:** All financial transactions and security setting changes must be logged to a Write-Once-Read-Many (WORM) compliant storage.
*   **PII Masking:** Logs must strictly exclude PII (Personally Identifiable Information).

---

## 6. Constraints & Assumptions

```mermaid
erDiagram
    ACCOUNT ||--|{ PERSONA : owns
    ACCOUNT {
        string id PK
        string email
        string phone
        string password_hash
        string kyc_status
    }
    PERSONA ||--o{ POST : creates
    PERSONA ||--o{ INTERACTION : performs
    PERSONA {
        string id PK
        string handle
        enum type "Public, Close, Anon"
        boolean is_invisible
    }
```

- **Account (root):** Auth credentials, settings, billing, personas.
- **Persona:** Configurable identity layer (public, close-circle, anonymous). Includes profile attributes, visibility, allowed surfaces.
- **Session Identity:** Active persona + context (Shell/Mini-app). All actions tagged to persona.

### 3.2 User Roles
- **General User:** Create/manage personas, browse feeds, create content, use AI tools, join communities/chats, manage privacy, earn coins.
- **Creator:** Access VisionDesk, monetization, channels/series, advanced AI tools, creator analytics.
- **Seller/Merchant:** Manage storefronts, pricing, inventory, payouts, merchant dashboard.
- **Community Owner/Moderator:** Manage communities, membership, rules, moderation, governance.
- **Skill Room Host:** Schedule paid sessions, track attendance, distribute materials.

### 3.3 Admin Roles
- **Global Moderator/Safety Operator:** Platform-wide enforcement, overrides, investigations.
- **Support Agent:** Limited metadata access, account recovery support.
- **System Administrator:** Config management, observability, service keys, background jobs.
- **Data Protection Officer (DPO):** KYC vault access, data export/deletion approvals, compliance oversight.

### 3.4 Permissions Matrix (High Level)
- Content & Interaction: General users create/manage own content; creators add monetization/analytics; community moderators moderate locally; global moderators override.
- Identity & Privacy: All users manage personas; admins override only in severe cases; DPO accesses encrypted compliance data.
- Economy & Payouts: General earn/spend coins; creators/sellers withdraw; system admins configure providers.
- Moderation & Safety: Users block/report; moderators enforce; global moderators handle escalations.
- AI Systems/Safety Layer/Functions: Controlled via internal tooling (details in technical docs).

---

## 4. Assumptions, Constraints & Design Principles

### 4.1 Assumptions
- **User/Device:** Majority on Android, including 2 GB RAM devices; variable networks (2G–5G) requiring offline caching and graceful degradation; frequent persona switching; privacy-first expectations; cross mini-app continuity.
- **Platform:** All mini-apps run inside shell; all content follows global rules (expiry, view-once, watermarking, download permissions, moderation, persona visibility); AI features are assistive.
- **Business:** Creator-first economy, coins→INR payouts at launch (India), NexMart initial focus on digital/lightweight goods, communities drive retention.

### 4.2 Constraints
- **Technical:** App ≤ 120 MB, smooth on 4 GB RAM, API latency < 200 ms P95, AES-256 at rest, TLS 1.3 in transit, KYC zero-knowledge vault, high-concurrency real-time features.
- **Legal & Compliance:** Right to delete/export, minimal retention, consent-based permissions, compliance with Indian IT laws & GDPR-like privacy, E2E encryption for private chats, sensitive content, view-once media.
- **Product:** No bypassing privacy dashboard/persona rules/moderation/content expiry; zero-algorithm mode cannot use behavioral tracking; hyper-local discovery must enforce geohash privacy.

### 4.3 Design Principles
- **DP-1 Identity Layered** (public, close-circle, anonymous).
- **DP-2 Privacy Default** (invisible mode, view-once, burn-after-reading, zero tracking in zero-algorithm, live permission enforcement).
- **DP-3 AI Enhances Relationships** (assistive, not addictive).
- **DP-4 Shell-First Architecture** controls shared services.
- **DP-5 Modular Microservices.**
- **DP-6 Event-Driven System** (analytics, moderation, notifications, AI, novelty engine).
- **DP-7 Offline & Low-End Friendly.**
- **DP-8 Living Feed** (mood, energy, time, context, identity).
- **DP-9 Rituals over Reactions.**
- **DP-10 Communities as Micro-Societies.**
- **DP-11 Continuous Novelty.**
- **DP-12 Proactive Safety.**
- **DP-13 Zero-Trust Internal Architecture.**

---

## 5. Functional Requirements (FR)

### 5.0 Architectural Context
Nexliox is implemented as a modular monorepo, designed for scalability, maintainability, and clear separation of concerns. Each functional requirement maps directly to one or more of the following layers:

**1. Backend (platforms/backend/domains)**
Composed of 22+ microservices, each responsible for a distinct domain feature.
*   Examples:
    *   `ai-gateway` → AI inference, captions, toxicity detection.
    *   `auth-service` → Authentication, MFA, persona management.
    *   `social-feed-service` → Adaptive feed, mood‑aware ranking.
    *   `video-service` → Uploads, transcoding, playback.
    *   `payments-orchestration-service` → Coin economy, INR payouts.
    *   `community-live-service` → HiveSphere communities, governance.
    *   `recommendation-engine` → Personalized discovery.
Each service exposes APIs (OpenAPI specs) and is deployed independently with CI/CD pipelines.

**2. Frontend (platforms/frontend)**
Web and Mobile apps built with modular architecture.
Modules include: `auth`, `chat`, `content`, `payments`, `social`, `user`, `video`.
Shared UI packages (components, hooks, utils) ensure consistency across platforms.

**3. Shared Packages (packages/shared)**
Cross‑cutting libraries used by both backend and frontend: `auth`, `cache`, `eventbus`, `logger`, `middleware`, `storage`, `tracing`, `utils`.

**4. Deployment (deployment/)**
Infrastructure automation: ArgoCD, Helm, Kubernetes, Terraform.

**Traceability Rule:** Every Functional Requirement (FR) must explicitly reference the microservice(s), frontend module(s), and shared package(s) responsible.

### 5.0.1 Core Interface & Navigation Architecture (FR-PX1)

**How It Works:**
The "Page Existence" requirement ensures that every screen functions as an independent but integrated node within the application Shell. It enforces the "Sentient Neo-Futuristic" design language while managing strict resource isolation between mini-apps.

**Algorithm & Technical Logic:**
1.  **Routing Algorithm (Shell Router):**
    *   Path Resolution: `nexliox://{mini_app_id}/{page_id}?persona={active_id}`.
    *   Canonical route registry (all pages): `docs/01_SRS/02_User_Flows.md` (Appendix A).
    *   *Dynamic Loading:* On navigation, check `ModuleCache`. If missing, fetch the specific bundle for the requested Mini-App (Lazy Loading).
2.  **Context Injection:**
    *   The Shell injects global context objects (`AuthUser`, `ThemeConfig`, `PrivacySettings`) into the Mini-App's root component at runtime.
3.  **State Rehydration:**
    *   When returning to a page, `StateRestore` service retrieves the last known scroll position and form data from `LocalStore` to prevent data loss.
    *   *Constraint:* If Persona has changed since last visit, clear state to prevent data leakage.
4.  **Performance Enforcer:**
    *   Monitoring loop checks FPS. If FPS < 30 for 2 seconds, disable blur effects and high-fidelity animations automatically (`LowPowerMode`).

### 5.1 Mini-App Page Sets
Each list is mandatory.

#### 5.1.1 QuickCast (Twitter-style) — 36 Pages (FR-PIP1)
Home (For You/Following); Explore; Notifications; Messages (DM Inbox); Bookmarks; Lists; Communities; Profile (own); Profile (other user); More Menu; Tweet Detail; Thread View; Compose Tweet; Media Viewer; Poll View; Spaces (Host); Spaces (Listener); Search Results; Trending Topic; Hashtag; Topic; Account Settings; Privacy & Safety; Notification Settings; Security Settings; Monetization/Premium; Ads Dashboard; Analytics; DM Conversation; Group DM; Message Requests; Login; Signup; Password Reset; Error/Suspended Account; Help & Support.

#### 5.1.2 StreamSphere (YouTube-style) — 52 Pages (FR-STR1)
Home; Shorts; Subscriptions; Library; History; Watch Later; Liked Videos; Your Channel; Channel (other); Explore; Trending; Video Watch; Shorts Viewer; Live Stream Watch; Premiere Watch; Playlist View; Playlist Editor; Miniplayer; Picture-in-Picture; Search Results; Search Filters; Topic/Category; Hashtag; Comments Section; Replies Thread; Community Post View; Community Post Creation; Poll View; Account Settings; Privacy Settings; Notification Settings; Playback Settings; Language/Region; Subscriptions Management; Purchases & Memberships; StreamSphere Studio Dashboard; Content (Videos List); Video Upload; Video Details Editor; Analytics (Channel); Comments Moderation; Monetization; Copyright/Content ID; Customization (Branding/Layout); Audio Library; Notifications Inbox; Login; Signup; Password Recovery; Restricted/Age-Gated; Error; Help & Support.

#### 5.1.3 HiveSphere (Reddit-style) — 51 Pages (FR-HIV1)
Home (Best/Hot/New); Popular; All; Explore; Custom Feeds; Saved; History; Profile (own); Profile (other); Communities List; Create Community; Post Detail; Post Creation; Comment Thread; Media Viewer (Image/Video/GIF); Poll View; Crosspost View; Awards & Reactions; Search Results; Search Filters; Subreddit Page; Subreddit Wiki; Subreddit Rules; Flair Selection; Hashtag/Topic Page; Notifications Inbox; Messages (DM); Chat (Live); Message Requests; User Settings; Profile Settings; Privacy & Safety; Notification Settings; Content Preferences; Account Security; Premium (Reddit Gold style); Coins & Awards; Connected Apps; Moderator Dashboard; Mod Queue; User Moderation; Content Moderation; Automod Configuration; Reports & Insights; Login; Signup; Password Reset; Age-Restricted/Quarantined Subreddit; Banned/Suspended Account; Error; Help & Support.

#### 5.1.4 ProLink (LinkedIn-style) — 60 Pages (FR-PRO1)
Home; My Network; Jobs; Messaging; Notifications; Profile (own); Profile (other); Company Pages; Groups; Events; Post Detail; Create Post; Article Reader; Article Editor; Newsletter View; Media Viewer (Image/Video/Document); Poll View; Reactions & Comments View; Search Results; Search Filters; Hashtag Page; Topic/Skill Page; People Directory; Companies Directory; Jobs Discovery; Salary Insights; Job Detail; Job Application Flow; Saved Jobs; Job Alerts; Resume Builder; Interview Prep; Message Inbox; Chat Conversation; Group Messages; Message Requests; ProLink Learning; Course Player; Creator Mode Dashboard; Analytics (Creator); Newsletter Management; Live Events Dashboard; Ads Manager; Campaign Creation; Analytics (Ads); Billing & Payments; Lead Gen Forms; Account Settings; Privacy & Visibility; Notification Settings; Security Settings; Language & Region; Premium Subscriptions; Connections Management; Login; Signup; Password Reset; Restricted/Limited Account; Error; Help & Support.

#### 5.1.5 VisionDesk (YouTube Studio-style) — 52 Pages (FR-VIS1)
Dashboard; Content (Videos List); Shorts; Live Streaming; Posts (Community); Playlists; Podcasts; Analytics; Comments; Subtitles; Copyright; Video Upload; Video Details Editor; Visibility & Scheduling; Monetization Setup; Audience Settings (Made for Kids/Age Restriction); End Screens Editor; Cards Editor; Chapters Editor; Thumbnail Uploader; Overview Analytics; Content Analytics; Audience Analytics; Revenue Analytics; Real-Time Analytics; Advanced Analytics; Comments Moderation; Held-for-Review; Mentions & Replies; Community Settings; Subtitles List; Add/Edit Subtitles; Auto-Generated Captions; Copyright Claims; Content ID Matches; Dispute Management; Monetization Status; Ad Suitability; Channel Customization; Branding (Logo/Banner); Basic Info; Feature Eligibility; Upload Defaults; Permissions (Managers/Editors); Notifications Inbox; Tasks & Alerts; Payouts & Earnings; Payment Settings; Tax Information; Login (Google Account); Error/Restricted Features; Help & Feedback.

#### 5.1.6 NexMart (Amazon-style) — 77 Pages (FR-NEX1)
Home; Category Navigation; Deals & Today’s Deals; New Releases; Best Sellers; Prime Hub; Gift Cards; Customer Service; Sell on NexMart; Registry; Search Results; Search Filters; Category Listing; Brand Storefront; Recommendations; Recently Viewed; Product Detail; Image Gallery/Media Viewer; Product Comparison; Questions & Answers; Customer Reviews; Seller Information; Add to Cart; Buy Now; Cart; Saved for Later; Checkout – Address; Checkout – Delivery Options; Checkout – Payment; Checkout – Review Order; Order Confirmation; Orders List; Order Detail; Track Shipment; Cancel Order; Return/Replace Item; Refund Status; Your Account; Login & Security; Addresses; Payment Methods; Prime Membership Management; Subscriptions; Your Recommendations; Browsing History; Help Center; Contact Customer Service; Chat Support; Return Support Flow; Report an Issue; NexMart Pay; NexMart Fresh/Grocery; NexMart Pantry; NexMart Music; NexMart Prime Video; Kindle/Books; Audible; Alexa & Devices; Seller Central Dashboard; Product Listing Management; Inventory Management; Orders (Seller); Advertising Console; Seller Analytics; Brand Registry; Preferences; Notifications; Language & Region; Tax Settings; Privacy & Cookies; Terms & Policies; Login; Signup; Password Recovery; CAPTCHA/Verification; Restricted/Suspended Account; Error Page.

#### 5.1.7 Pixora (Instagram-style) — 56 Pages (FR-PIX1)
Home; Explore; Reels; Messages (Inbox); Profile (own); Profile (other); Notifications; Create (+) Menu; Post Detail; Feed Post Viewer; Carousel Viewer; Reels Viewer; Stories Viewer; Live Video Viewer; Media Viewer; Comments Thread; Likes & Reactions; Save/Collections; Create Post; Photo Editor; Video Editor; Reel Editor; Story Editor; Live Setup; Drafts; Search Results; Search Filters; Hashtag Page; Audio/Music Page; Location Page; Chat Conversation; Group Chat; Message Requests; Vanish Mode; Account Settings; Privacy & Security; Notification Settings; Ads & Promotions; Monetization/Badges; Creator/Professional Dashboard; Insights/Analytics; Linked Accounts; Ads Manager; Campaign Creation; Business Profile Settings; Shopping; Product Tagging; Orders & Payments; Login; Signup; Password Reset; Two-Factor Authentication; Restricted/Disabled Account; Error; Help Center; Support & Reporting.

#### 5.1.8 Pinglo (WhatsApp-style) — 51 Pages (FR-PIN1)
Chats List; Updates/Status; Calls; Communities; Archived Chats; Linked Devices; One-to-One Chat; Group Chat; Community Chat; Broadcast List; Message Info; Media, Links & Docs Viewer; Voice Message Player; Stickers & GIF Picker; Voice Call Screen; Video Call Screen; Call History; Group Call; Status Viewer; Status Creation; Photo Capture; Video Capture; Media Gallery; Profile (Own); Contact Profile; New Chat/Contacts List; Blocked Contacts; Business Profile; Catalog; Product Detail; Cart; Orders; Quick Replies; Settings Home; Account; Privacy; Security; Chats Settings; Notifications; Storage & Data; Linked Devices Management; Backup & Restore; Message Requests; Verification/OTP; Backup Progress; Phone Number Entry; OTP Verification; Profile Setup; Terms & Privacy; Error/Banned Account; Help & Support.

#### 5.1.9 Questora (Quora-style)
Home (For You); Following; Answer Requests; Spaces; Notifications; Profile (own); Profile (other); Bookmarks; Drafts; Question Detail; Answer Editor; Answer View; Answer Comments; Answer Suggestions; Anonymous Posting; Related Questions; Search Results; Search Filters; Topic Page; Topic Hierarchy; Trending Questions; Spaces Discovery; Space Home; Space Posts; Space Members; Space Admin Dashboard; Space Moderation; Ask a Question; Create a Post; Draft Management; Post Editor; Account Settings; Privacy Settings; Notification Settings; Content Preferences; Blocked Users; Connected Accounts; Monetization (Quora+/Payouts); Writer Stats; Earnings Dashboard; Ad Settings; Login; Signup; Password Reset; Restricted/Collapsed Content Page; Error Page; Help & Support.

### 5.2 Adaptive, Mood-Aware Feed (FR-MF1–FR-MF7)

**How It Works:**
The feed is not a static list but a living stream that adapts to the user's current emotional state. The Mood Inference Engine runs locally on the device (for privacy) or processes anonymized telemetry on the edge to detect if a user is bored, stressed, or curious, adjusting the content mix in real-time.

**Algorithm & Technical Logic:**
1.  **Data Collection (Input Node):**
    *   Capture telemetry: `scroll_velocity` (pixels/sec), `dwell_time_ms`, `micro_interactions` (likes, abrupt stops), and `session_time`.
    *   *Constraint:* No PII is attached; inputs are normalized vectors.
2.  **Inference Cycle (MoodNet):**
    *   Run lightweight classifier: `f(telemetry_vector) -> {MoodState, ConfidenceScore}`.
    *   *States:* `Bored` (high scroll speed, low dwell), `Stressed` (erratic scrolling, quick exits from high-noise content), `Curious` (deep dwell on text), `Neutral`.
3.  **Re-Ranking Logic:**
    *   Fetch `Batch_B` of 50 candidate items.
    *   Apply weights based on `MoodState`:
        *   *If Bored:* `Weight_Interactive = 1.8`, `Weight_Live = 1.5` (Prioritize novelty).
        *   *If Stressed:* `Weight_Calming = 2.0`, `Weight_HighContrast/Loud = 0.0` (Filter unnecessary noise).
    *   Sort `Batch_B` by `FinalScore`.
4.  **Override Mechanism:**
    *   If user manually selects "Chill Mode" via UI, set `MoodState = Manual_Chill` and lock for Session Duration.

### 5.3 Bond-Building Social Rituals (FR-SR1–FR-SR8)

**How It Works:**
"Daily Duo" and similar rituals enforce synchronized participation. Users cannot consume content until they contribute, breaking the passive scrolling loop.

**Algorithm & Technical Logic:**
1.  **Trigger Event (Scheduler):**
    *   `CronJob` runs at random time `T` for specific time zones.
    *   Select User Pair `(U_A, U_B)` based on `EdgeRank` (interaction frequency).
2.  **Notification & State Machine:**
    *   Send Push Notification: "Daily Duo Time!".
    *   Initialize State: `Ritual_{ID} = {UserA: PENDING, UserB: PENDING, Locked: TRUE}`.
3.  **Submission Flow:**
    *   `U_A` uploads content. Store in `Ritual_Bucket` with metadata `visibility=hidden`.
    *   Update State: `Ritual_{ID}.UserA = COMPLETED`.
    *   Check Lock: `if (UserA == COMPLETED && UserB == COMPLETED) -> Unlock`.
    *   *Feedback:* `U_A` sees "Waiting for U_B..." blurred placeholder.
4.  **Unlock & Expiry:**
    *   Once `Locked == FALSE`, trigger push to `U_A` and `U_B`. Reveal content.
    *   Start `TTL_Timer` (24 hours). On expiry, hard delete content from DB.
5.  **Memory Thread Aggregation:**
    *   Event Listener: On `Ritual_Completed` or `Interaction_High`, trigger `Thread_Builder`.
    *   Action: Append ItemID to `User_Memory_Thread` sorted set. Chronicle interactions without public counters.
6.  **Ping Moment Handling:**
    *   Action: User sends "Warmth" ping.
    *   Delivery: Immediate push notification to recipient.
    *   *Constraint:* Do not increment public counters. Log for internal `EdgeRank` only.

### 5.4 Identity Layers (FR-ID1–FR-ID6)

**How It Works:**
The system decouples "Account" (login) from "Persona" (identity). A user can switch contexts instantly. The backend must isolate data so actions in one persona never bleed into another.

**Algorithm & Technical Logic:**
1.  **Request Decoration:**
    *   Client Header: `x-nexliox-persona-id: {UUID}`.
    *   Gateway Middleware: Verify that `persona_id` belongs to `user_id` (from JWT). If valid, inject `persona_ctx` into request scope.
2.  **Data Isolation (Repository Layer):**
    *   *Read/Write Rule:* All database queries must include a `WHERE persona_id = ?` clause.
    *   *Graph Separation:* The Neo4j/GraphDB stores edges as `(PersonaA)-[:FOLLOWS]->(PersonaB)`. There is no edge between `AccountA` and `AccountB`.
3.  **Context Switching (O(1) Complexity):**
    *   Client caches tokens for all active personas.
    *   On Switch UI action: Swap active `auth_token` and `persona_id` in local storage.
    *   Trigger `FeedRefresh` with new `persona_id`.
    *   *Latency:* Zero network calls required for the switch itself.

### 5.5 Modular Content Formats (FR-CF1–FR-CF6)

**How It Works:**
Posts are not static assets but modular containers (Mini-Apps). Collaborative posts allow multi-user state synchronization.

**Algorithm & Technical Logic:**
1.  **Structure Definition:**
    *   Post Object: `{ id, type: 'COLLAB_BOARD', modules: [ {type: 'canvas', data: ...}, {type: 'chat', data: ...} ] }`.
2.  **Concurrency Control (for Collaborative Posts):**
    *   Use **Operational Transformation (OT)** or **CRDTs (Conflict-free Replicated Data Types)** to merge edits from multiple users.
    *   *Flow:* User A draws line -> Send Vector Delta -> Server broadcasts Delta -> User B applies Delta.
3.  **Versioning:**
    *   Store snapshots every N operations.
    *   If conflict detected (e.g., deleted object modified), generally "Last Writer Wins" or merge logic applies based on module type.

### 5.6 Real-Time Social Spaces (FR-RS1–FR-RS7)

**How It Works:**
Ephemeral digital rooms for debates, co-watching, or hanging out. Prioritizes low latency and synchronization.

**Algorithm & Technical Logic:**
1.  **Matchmaking (Pop-up Debates):**
    *   Queue users subscribing to `Topic_X`.
    *   Algorithm: `FindMatch(U_A)` -> Search for `U_B` where `Abs(U_A.Elo - U_B.Elo) < Threshold` AND `U_B.Status == Ready`.
    *   Create `Room_{UUID}`. Assign generic WebSocket namespace.
2.  **Synchronization (Co-Watching):**
    *   Host sends `Event: {Action: PLAY, Timestamp: T_Media, WallClock: T_Server}`.
    *   Server broadcasts to peers.
    *   Peer Client: Calculate `Lag = Now - T_Server`. Seek to `T_Media + Lag`.
3.  **Time-Boxing:**
    *   Redis Key `Room_{UUID}_Expiry` set to 5 minutes.
    *   On Expiry: Server terminates WS connections and archives summary stats.
4.  **Local Hangout Visibility:**
    *   Query: `SearchRooms(Location, Radius)`.
    *   Filter: Exclude if `Room.Privacy == PRIVATE` or `User not in Room.AllowedGroups`.
    *   Privacy: Location data is fuzzed before query.
5.  **Dynamic Room Trigger:**
    *   Monitor: If `Local_Activity_High` in Region X.
    *   Action: System auto-creates "Trending: Region X" room and notifies nearby eligible users.

### 5.7 Hyper-Local Discovery (FR-HD1–FR-HD6)

**How It Works:**
Allows users to discover content/events nearby without revealing their precise coordinate location to the server or other users.

**Algorithm & Technical Logic:**
1.  **Privacy Fuzzing (Geo-Obfuscation):**
    *   Input: Real GPS `(lat, lon)`.
    *   Process: Snap to grid (Geohash precision 6, ~1.2km) OR add random vector `(dx, dy)` within Radius R.
    *   Store `Fuzzed_Location`.
2.  **Radius Query (Geospatial Index):**
    *   Query: `SELECT * FROM Events WHERE ST_DWithin(location, user_fuzzed_loc, 5000_meters)`.
3.  **Persona Filtering:**
    *   Filter results: `Remove if Result.Owner is in User.BlockedList` OR `Result.Visibility != 'PUBLIC'`.
4.  **Display:**
    *   Show "Within 5km" label rather than "At 123 Main St" unless explicitly tagged as a public venue.

### 5.8 AI Social Companion (FR-AC1–FR-AC6)

**How It Works:**
An assistive AI interprets social context to suggest conversation starters or mediate conflicts, acting as a "wingman" rather than a bot.

**Algorithm & Technical Logic:**
1.  **Context Analysis:**
    *   Trigger: User opens empty DM with new connection.
    *   Input: Common interests (from bio/public tags), recent shared community activities.
    *   LLM Prompt: "Generate 3 icebreakers based on shared interest: 'Retro Gaming'. Tone: Casual."
2.  **Response Guardrails:**
    *   Pipeline: `Raw_Output -> Toxicity_Filter -> Personal_Data_Scrubber -> User_UI`.
    *   *Rule:* AI suggestions are *never* auto-sent. User must tap to populate and send.
3.  **Artifact Generation:**
    *   Periodically summarize chat (local processing): "You both discussed hiking." -> Update `Relation_Memory` node (encrypted).

### 5.9 Gamified Growth (FR-GG5)

**How It Works:**
Users earn cosmetics and feature unlocks through quests, driving engagement without predatory patterns.

**Algorithm & Technical Logic:**
1.  **Event Stream Processor:**
    *   Listen to events: `POST_CREATED`, `ROOM_HOSTED`, `STREAK_MAINTAINED`.
2.  **Quest Engine:**
    *   Check Rule: `If Event == POST_CREATED AND Count(Posts) == 10 AND Quest_Active('Novice Creator')`:
        *   Grant Reward: `Badge_Creator_Lv1`.
        *   Unlock Feature: `Custom_Profile_Themes`.
3.  **Inventory System:**
    *   Store unlocks in `User_Inventory` table.
    *   Frontend queries inventory to toggle specific CSS/UI modules.

### 5.10 Radical Privacy & Control (FR-RP1–FR-RP5)

**How It Works:**
Privacy is granular and controls the visibility of metrics and data ingests.

**Algorithm & Technical Logic:**
1.  **Zero-Algorithm Mode (Toggle):**
    *   User Action: Enable "Chronological Only".
    *   Backend: Bypass `Recommender_Service`. Execute `SELECT * FROM Posts WHERE Author IN (Followed_Users) ORDER BY CreatedAt DESC LIMIT 20`.
    *   *Side Effect:* Stop sending telemetry events to `Analytics_Pipeline` for this session.
2.  **Invisible Mode:**
    *   Set Flag: `User.Discovery_Mode = INVISIBLE`.
    *   Search Service: `If Query matches User AND Discovery_Mode == INVISIBLE -> Return Empty`.
    *   Recommendation Engine: Exclude User ID from any "Suggested Users" list.
3.  **Metric Obfuscation (No Public Likes):**
    *   API Response: `Post_Object { content: "...", stats: { likes: null } }` for public viewers.
    *   *Owner View:* returns actual count.
4.  **Temporary Identity Lifecycle:**
    *   Create: Generate ephemeral `PersonaID` linked to Account but with `TTL = Session`.
    *   Cleanup: On logoff or expiry, hard delete all `Interaction_Nodes` tagged with this `PersonaID`.
5.  **AI Data Gating:**
    *   Check: Before `AI_Training_Job` reads data, verify `User_Settings.Allow_AI_Learning == TRUE`.
    *   If False: Skip user data block entirely.

### 5.11 Novelty Engine (FR-NE1–FR-NE5)

**How It Works:**
Keeps the platform fresh by rotating features and UI themes dynamically.

**Algorithm & Technical Logic:**
1.  **Feature Flag Management:**
    *   Config File (Remote config): `{"Week_42_Theme": "Cyberpunk", "Active_MiniGame": "PixelHunt"}`.
2.  **Rollout Strategy:**
    *   Algorithm: `Hash(UserID) % 100 < Rollout_Percentage`.
3.  **Seasonal Triggers:**
    *   Scheduler activates specific CSS variables and assets for "Halloween Mode" automatically at `Start_Date`.
4.  **Surprise Event Scheduler:**
    *   Trigger: `Random() < P` or Admin Command.
    *   Action: Activate `Flash_Challenge_Mode` globally. Push "Hidden Room Open" notification.
    *   Expiry: Auto-close after `T` minutes.
5.  **Content Format Injection:**
    *   Mechanism: Client fetches `Format_Definition` (JSON) from CDN.
    *   Rendering: `DynamicComponentLoader` renders new "HologramPost" type without app update.

### 5.12 Account & Identity Base (FR-A1–FR-A4)

**How It Works:**
Manages the lifecycle of the root account and its child personas.

**Algorithm & Technical Logic:**
1.  **TTL (Time-To-Live) Deletion:**
    *   User sets "Delete Account" -> Status = `SOFT_DELETED`. `Deletion_Date = Now + 30 Days`.
    *   Cron Job (Daily): `DELETE FROM All_Tables WHERE account_id IN (SELECT id FROM Accounts WHERE Deletion_Date < Now)`.
    *   *Cascading:* Ensure strictly consistent deletion across distributed shards (User Service -> Post Service -> Comment Service).
2.  **PDF Signing:**
    *   Before final wipe, aggregate key memories.
    *   Generate PDF. Apply Server-Side Digital Signature. Email to user.

### 5.13 Privacy Base (FR-P1–FR-P3)

**How It Works:**
Foundational privacy settings that override app-level features.

**Algorithm & Technical Logic:**
1.  **Permission Cascade:**
    *   Check `Global_Privacy_Settings` first.
    *   If `Global.Allow_Tagging == FALSE`, then `Post_Service` rejects tag attempts even if `Community_Rules` allow it.
2.  **Data Inventory Tracker:**
    *   Log every data access: `{Service: "AdTech", Data: "Location", Timestamp: T}`.
    *   Display in Privacy Dashboard for transparency.
3.  **Immediate Enforcement:**
    *   State Change: User toggles `Allow_Location = FALSE` in Redis Config.
    *   Client Sided: App immediately unregisters GPS listeners.
    *   Server Sided: Gateway rejects any incoming request with `geo` payload for that user.

### 5.14 Content Lifecycle (FR-C1–FR-C5)

**How It Works:**
Manages the birth and death of content types (Text, Image, Video).

**Algorithm & Technical Logic:**
1.  **Upload Pipeline:**
    *   Client -> (Presigned URL) -> Object Storage (S3).
    *   Trigger Lambda/Worker: `Virus_Scan` -> `Compression` -> `Thumbnail_Gen`.
2.  **Expiry Daemon:**
    *   For `View_Once` or `timed` posts:
    *   Redis Key: `Post_{ID}_Expiry`.
    *   On Key Expiry event: Call `DeletePost(ID)`.
    *   *Cleanup:* Remove metadata from SQL/NoSQL DB and verify deletion from CDN edge cache via invalidation.
3.  **Download & Watermarking:**
    *   Request: User requests download.
    *   Process: `FFmpeg` or `ImageMagick` overlay: `Watermark_Text = "User: " + Requester_ID`.
    *   Output: Serve processed file.
    *   Constraint: If `Allow_Download == FALSE`, return 403.

### 5.15 Media & AI Tools (FR-M1–FR-M4)

**How It Works:**
On-device or edge-based AI enhancement for media.

**Algorithm & Technical Logic:**
1.  **Enhancement Pipeline:**
    *   Input: `Raw_Image`.
    *   Process: `Auto_Level_Histogram` + `Noise_Reduction_Filter`.
    *   AI Tagging (Computer Vision): Detect objects `["Cat", "Beach"]` for accessibility Alt-Text and search indexing.
2.  **Opt-Out Logging:**
    *   If `User_Privacy.AI_Training == FALSE`, do not store image hash in `Training_Dataset`.
3.  **Cinematic Generator:**
    *   Input: Static Image.
    *   Process: Depth map estimation (AI) -> Parallax effect generation -> Encode MP4 (3s loop).
4.  **Caption Service:**
    *   Trigger: Media Upload.
    *   Async Job: `SpeechToText.Transcribe(AudioTrack)`.
    *   Output: Store VTT file and index key phrases for search.

### 5.16 Feed & Discovery Base (FR-F1–FR-F3)

**How It Works:**
The underlying engine for retrieving content, irrespective of the ranking algorithm.

**Algorithm & Technical Logic:**
1.  **Candidate Generation:**
    *   Fan-out on write: When User A posts, push ID to `Feedlists` of followers (for fast retrieval).
    *   Fan-out on read: Retrieve `Feedlist` + Query `Trending_Index`.
2.  **Deduplication:**
    *   Maintain `BloomFilter` of recently seen IDs for the current session.
    *   Filter candidates: `if BloomFilter.contains(PostID) -> Skip`.

### 5.17 Monetization & Economy (FR-E1–FR-E3)

**How It Works:**
Secure handling of virtual currency and real-money conversions.

**Algorithm & Technical Logic:**
1.  **Transaction Ledger (Double-Entry):**
    *   Action: User buys item.
    *   DB Transaction (ACID):
        *   `UPDATE Wallets SET Balance = Balance - Price WHERE User = A`
        *   `UPDATE System_Revenue SET Balance = Balance + Commision`
        *   `UPDATE Creator_Wallet SET Balance = Balance + (Price - Commision)`
        *   `INSERT INTO Audit_Log ...`
2.  **Fraud Detection:**
    *   Rule: If `Transaction_Volume_1h > Threshold`, trigger `Account_Freeze` and alert Admin.
3.  **Earning Trigger:**
    *   Event: `SuperChat_Received` or `Milestone_Reached`.
    *   Action: `Credit_Wallet(CreatorID, Amount * 0.95, "EARNING")`.
4.  **Skill Room Access:**
    *   Gate: Check `User.Purchases` contains `Room_Ticket`.
    *   If valid: Allow WebSocket connection.
    *   Payout: On session end, transfer held funds to Host wallet.
5.  **Payout Execution (INR):**
    *   Request: Creator requests payout (e.g., 1000 coins).
    *   Validation: Check `KYC_Status == VERIFIED` and `Balance >= Threshold`.
    *   Processing: Call `Payment_Gateway.Transfer(Account, Amount - Commission)`.
    *   Ledger: Debit Wallet, Credit Payout_Pending -> Payout_Success.

### 5.18 Moderation & Safety (FR-S1–FR-S3)

**How It Works:**
A layered safety net using AI and community signals.

**Algorithm & Technical Logic:**
1.  **Toxicity Scoring (Pre-Post):**
    *   User clicks "Send".
    *   Text -> `Toxicity_Model` -> Score (0-1).
    *   Logic:
        *   If `Score > 0.9`: Block post. Show error "Violates Community Standards".
        *   If `Score > 0.6`: Show "Are you sure?" Nudge (FR-S2).
2.  **Screenshot Detection (Review/Privacy):**
    *   OS Callback `onTakeScreenshot`.
    *   App Logic: If `Screen == Encypted_Chat` -> Trigger `Send_System_Msg("User took a screenshot")` to chat.

### 5.19 Security & Data Handling (FR-Sec1–FR-Sec3)
**How It Works:**
Ensures data is unreadable to unauthorized parties and compliant with regulations.

**Algorithm & Technical Logic:**
1.  **Encryption Strategy:**
    *   Data at Rest: DB volumes encrypted with AES-256 (KMS managed keys).
    *   Sensitive Fields (e.g., Medical info, if any): Column-level encryption.
2.  **Key Management:**
    *   Rotate keys every 90 days.
    *   Master Key stored in Hardware Security Module (HSM).

---

## 6. Non-Functional Requirements (NFR)

### 6.1 Scalability & Availability (NFR-SC1–NFR-SC3)
- Scale to 10M MAU without redesign; microservices, horizontal scaling, stateless services; load tests with 100k concurrent users.
- Availability 99.95%; multi-zone, auto-failover, health checks.
- Graceful degradation offline: cached feeds, queued messages, auto-retry uploads.

### 6.2 Security & Privacy (NFR-SEC1–NFR-SEC5)
Encryption at rest (AES-256); TLS 1.3 transport; MFA + biometric unlock; data minimization; zero-knowledge KYC vault.

### 6.3 Maintainability & Observability (NFR-MNT1–NFR-MNT3)
Prometheus/Grafana metrics (latency, errors, CPU/memory, queue depth, room concurrency); automated CI/CD with canary + rollback; modular codebase ensuring mini-app isolation.

### 6.4 Usability (NFR-UX1–NFR-UX3)
Onboarding < 60 seconds; WCAG AA accessibility; smooth on 4 GB devices (tested also on 2 GB).

### 6.5 Internationalization (NFR-I18N1–NFR-I18N2)
English/Hindi/Bengali at launch with runtime switching; feed ranks local-language content when persona prefers it.

### 6.6 Size & Resource Constraints (NFR-SIZE1, NFR-MEM1)
APK ≤ 120 MB; memory usage ≤ 300 MB on 4 GB devices (optimize assets, dynamic feature modules, resource compression).

---

## 7. Security, Privacy & Compliance
Applies to shell, all mini-apps, backend services, data flows, and interactions.

### 7.1 Security Architecture
- **Zero-Trust Model:** Authenticated/authorized API calls, short-lived JWTs/mTLS, strict RBAC, MFA for admins.
- **Encryption Standards:** AES-256 rest, TLS 1.3 transit, E2E for private chats, sensitive media, view-once/burn-after-reading content.
- **Secure Storage Zones:** General (posts/comments), Sensitive (messages/view-once/rituals with persona keys), KYC Vault (DPO only).
- **DRM & Anti-Abuse:** Ephemeral media tokens, watermarking, anti-screenshot mode, rate limits (login, API, reporting, messaging).

### 7.2 Privacy Controls
- **Privacy Dashboard:** Permissions, timestamps, ingestion modules, real-time toggles.
- **Persona Privacy:** Independent visibility/search/discoverability per persona.
- **Invisible Profile Mode:** Unsearchable, hidden from recommendations & discovery, accessible via invite code only.
- **Data Minimization:** Collect minimum necessary data, zero behavioral tracking in zero-algorithm mode, maintained data inventory.
- **Consent & Transparency:** Explicit consent for each data category, immediate cessation upon revocation.

### 7.3 Compliance
- **Legal:** Indian IT laws, GDPR-like principles, rights to delete/export, minimal retention.
- **Data Retention/Deletion:** Account TTL, auto-deletion, signed PDF summary, ephemeral content enforcement.
- **Audit Trails:** Immutable logging of admin/moderation actions without sensitive content bodies.
- **KYC Compliance:** Encrypted vault, DPO access only, logging, required for high-value payouts/sellers/Skill Rooms.

### 7.4 Threat Modeling
- **Threat Actors:** Malicious users, spam bots, insiders, compromised devices, nation states, social engineering.
- **Attack Vectors:** Account takeover, token theft, replay, DDoS, SQLi, XSS, CSRF, scraping, API abuse, fake KYC.
- **Mitigations:** MFA/biometrics, device binding, rate limiting, bot detection, suspicious login alerts, IP reputation, content hashing, AI spam detection.

### 7.5 Moderation & Safety Compliance
- AI toxicity detection (FR-S1), rewrite suggestions (FR-S2), screenshot detection (FR-S3).
- Reporting/appeals workflows (rate-limited, SLA-driven).
- HiveSphere governance with elections, local enforcement, escalations.

### 7.6 Data Governance & Access Control
- Role-based access (User, Creator, Seller, Moderator, Global Moderator, Support, SysAdmin, DPO).
- Internal restrictions (support agents restricted from private content, moderators from KYC, engineers need approvals).
- Immutable data access logs reviewed regularly.

### 7.7 Incident Response & Recovery
- Detection of suspicious logins, breaches, abuse, DDoS via IDS/IPS.
- Incident response plan (containment → investigation → notification → recovery → post-mortem).
- Backups: daily encrypted, geo-replicated; RTO < 1h, RPO < 15m.

---

## 8. Moderation, Governance & Safety

### 8.1 Philosophy
Safety is proactive (AI detection), community-first governance (HiveSphere moderators/elections), transparent enforcement (clear reasons + appeals).

### 8.2 Moderation Layers
1. User self-control (block/mute, persona visibility, anti-screenshot, filters).  
2. AI auto-moderation (toxicity scoring, spam detection, auto-flagging).  
3. Community moderation (local moderators handle community scope).  
4. Global moderation (platform safety team for escalations/severe cases).

### 8.3 AI Safety Systems
Toxicity meter, rewrite suggestions, screenshot detection, spam/bot detection, harmful content detection (harassment, hate, self-harm, child sexual content, violent extremism, misinformation).

### 8.4 Community Governance
Roles: Owner, Moderator, Elected Moderator, Member, Visitor. Capabilities: approvals, removals, warnings/mutes/bans, rule config, escalations. Elections (FR-G3) and rule configuration required.

### 8.5 Workflows
Reporting across all content types; routing by severity; enforcement actions (remove, warn, mute/ban, shadowban, cooldowns); appeals (FR-S5) with 48h SLA (12h high severity).

### 8.6 Real-Time Safety
Live rooms include toxicity detection, auto-mute, host controls. Co-watch restricts harmful/age content. Shared canvases auto-blur inappropriate drawings.

### 8.7 Persona-Aware Safety
Persona-level enforcement; severe violations escalate to account-level bans. Persona reputation scores influence visibility, cooldowns, AI review.

### 8.8 Platform Policies
Zero tolerance for child sexual content, terrorism, trafficking, severe violence, identity theft, large-scale fraud. Age restrictions for under-18 (no monetization, NSFW, late-night rooms). Cross-app enforcement for severe violations.

### 8.9 Transparency & Rights
Enforcement explanations, appeal paths, durations. Privacy dashboard exposes data usage. Communities publish rules, moderator lists, election results, anonymized enforcement logs.

### 8.10 Creator Safety
Tools for harassment filtering, keyword blocking, DM restrictions. Creator safety dashboard with toxicity trends, suspicious accounts, recommended actions.

---

## 9. UX Flows & Screen Mapping

### 9.1 Onboarding & Authentication Flow
1.  **Landing Experience:**
    *   **First Run:** New users are presented with 3 swipeable landing pages explaining the platform's core value.
    *   **Action:** A "CONTINUE" button leads to the Registration/Login Portal.

2.  **Registration/Login Portal:**
    *   **Log In Path:**
        *   Input: Username/Password or Registered SIM/Phone Number.
        *   Verification: OTP Verification (50-second timer).
        *   Success: "Welcome Back" screen → Splash Screen.
    *   **Sign Up Path:**
        *   Input: Username, Phone Number, and Email.
        *   Verification: Dual OTP sent to both Phone and Email.
        *   **KYC (Know Your Customer):** Upload Government ID Number + Front/Back Photos. *Optional: User can skip and do it later.*
        *   **Community Selection:** User selects initial communities to join.
        *   **Follow Suggestion:** User selects recommended users to follow.
        *   **Profile Setup:** User adds Bio, Profile Picture, and additional details.

3.  **Completion:** The flow converges at the Splash Screen.

### 9.2 App Entry (Returning User)
*   **Entry Point:** Launching the app triggers the **Splash Screen**.
*   **Routing:** Auto-redirects to the **Global Home Page**. Note: The registration flow is skipped for logged-in users.

### 9.3 Global Home Page (The Shell)
The central hub acting as the OS for the social ecosystem.

*   **Main Content Source:**
    *   **Vertical Feed:** An infinite scroll containing mixed content "views" from all mini-apps in a non-homogeneous (haphazard) order.
    *   **Interactivity:** Clicking any piece of content redirects the user to the specific Mini-App responsible for that content.

*   **Global Navigation Features:**
    *   **Global Search:** A unified search bar capable of finding content, users, or items across any mini-app.
    *   **Settings Page:** Access to global application preferences.
    *   **Notifications:** A centralized inbox aggregating alerts from all mini-apps and system messages.
    *   **User Profile:** Displays the user's unified profile. *Crucial:* The **Logout** option is exclusively located here. It allows logging out of mini-apps or the entire global session.
    *   **Bottom App Switcher:** A horizontal scrollable bar allowing direct access/switching to specific Mini-Apps.

### 9.4 Mini-App Navigation (Destinations)
The system routes users from the Global Home Page (via content click or app switcher) to the specialized Mini-App interfaces:

| Mini-App | Archetype Reference | Function |
| :--- | :--- | :--- |
| **StreamSphere** | YouTube | Video Streaming & Long-form content |
| **QuickCast** | Twitter | Micro-blogging & Feeds |
| **HiveSphere** | Reddit | Communities & Forums |
| **ProLink** | LinkedIn | Professional Networking |
| **VisionDesk** | Creator Studio | Analytics & Content Management |
| **NexMart** | Amazon | E-commerce & Marketplace |
| **Pixora** | Instagram | Visuals, Reels & Photos |
| **Pinglo** | WhatsApp | Messaging & Calls |
| **Questora** | Quora | Q&A & Knowledge Sharing |

---

## 10. Testing Strategy & Acceptance Criteria

### 10.1 Testing Rationale
Given multiple mini-apps, real-time systems, AI tools, privacy-sensitive content, payments, personas, and governance, testing must be strict, automated, and continuous.

### 10.2 Testing Types
1. **Unit Testing:** ≥90% coverage of business logic (expiry timers, toxicity scoring, persona switching).
2. **Integration Testing:** Validate microservice workflows (e.g., video post triggers media/feed/notification/AI caption services).
3. **End-to-End Testing:** Full journeys (onboarding, posting, rooms, NexMart purchase, persona switching, rituals, payouts).
4. **Performance Testing:** Startup <1s, fast feed loads/uploads, low-latency rooms; load testing with JMeter/Locust (100k concurrent users).
5. **Security Testing:** Pen tests + scanners for encryption, token safety, injection, XSS, CSRF, DDoS, permission bypass.
6. **Privacy Testing:** Ensure permissions enforced (location off, view-once, invisible mode, persona isolation).

### 10.3 Acceptance Criteria
- **AC-1 Content Expiry:** Post set to 10s expires and disappears everywhere; API returns 404; logs show deletion.
- **AC-2 Payout:** Converting 1000 coins triggers SLA-compliant payout to UPI/Paytm, recorded in earnings history with confirmation.
- **AC-3 Toxic Comment Rewrite:** Toxicity > 60 prompts rewrite suggestions before posting.
- **AC-4 Persona Isolation:** Content from Persona A hidden from Persona B unless explicitly shared.

---

## 11. Out-of-Scope & Future Enhancements

### 11.1 Out-of-Scope (V1)
No full AR/VR metaverse, desktop apps, cross-posting to other social platforms, blockchain/DAO governance, advanced brand marketing suites, plugin marketplace, or standalone AI chatbot personalities.

### 11.2 Future Enhancements
AR filters/virtual rooms, creator subscriptions, advanced AI creator tools, paid communities, social graph insights, NexMart logistics partnerships, full desktop experience.

---

## 12. Final Product Vision (Locked)

### 12.1 Social Operating System
Nexliox unifies expression, learning, creation, earning, connection, discovery, community building, and personal growth within an AI-native ecosystem inspired by leading platforms yet reimagined for privacy-first modularity.

### 12.2 Differentiators
- **Identity Layers:** Public/close-circle/anonymous feeds and rules.
- **Mood-Aware Feed:** Dynamic across mood, energy, time, persona, context.
- **Social Rituals:** Daily Duo, Ping Moments, Memory Threads replacing shallow metrics.
- **Creator-First Economy:** 90–95% revenue share, instant payouts, AI editing, Skill Rooms, zero ads/algorithm manipulation.
- **Radical Privacy:** Invisible mode, view-once, burn-after-reading, zero tracking, persona isolation.
- **Real-Time Social Life:** Micro rooms, co-watch, co-create, local hangouts.
- **Micro-Communities:** HiveSphere self-governed, safe, purpose-driven.

### 12.3 Long-Term Goal
Become the default digital home where users feel safe, seen, connected, creative, empowered, and part of something larger—rooted in Indian realities/devices yet built for global reach.

### 12.4 Vision Lock
Future decisions must align with privacy-first, creator-first, community-first, human-first values. Nexliox is a new social paradigm, not a conventional app.

---

## 13. Developer Documentation Standards

To ensure consistency and maintainability across the 22+ microservices, all service documentation files in `docs/02_Services/` must adhere to the following structure:

1.  **Service Overview**: Brief description of role, maintainers, and key responsibilities.
2.  **Infrastructure & Architecture**: Tech stack constraints, assigned port, database choice, and dependencies.
3.  **Data Model**: Definitive schema definitions (SQL Tables or NoSQL Collections) with types and constraints.
4.  **API Specification**: Detailed list of endpoints (`GET`, `POST`, `PATCH`, `DELETE`) with request bodies, response examples, and error codes.
5.  **Event Driven Architecture**: Explicit list of Kafka topics **Published** (events emitted) and **Subscribed** (events consumed).
6.  **Configuration**: Table of required Environment Variables (e.g., `DB_URL`, `API_KEYS`).
7.  **Testing Strategy**: Specific unit, integration, and performance testing requirements.
