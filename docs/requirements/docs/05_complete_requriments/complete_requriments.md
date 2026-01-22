# Nexliox Software Requirements Specification (SRS) 
 
| Attribute | Value | 
| --- | --- | 
| Product Name | Nexliox | 
| Product Type | Next Generation Privacy-First Social Platform | 
| Version | 1.0 (Complete & Locked) | 
| Status | Production Ready Requirements Baseline | 
| Ownership | Nexliox Core Product & Engineering Team | 
| Last Updated | 2026-01-11 | 
 
--- 
 
## Table of Contents 
 
1. [Introduction & Product Definition](#1-introduction--product-definition)    - 1.1 Purpose 
-	1.2 Product Overview 
-	1.3 Product Vision 
-	1.4 Goals & Target Audience 
-	1.5 Unique Value Proposition 
 
2. [System Overview & Architecture Scope](#2-system-overview--architecture-scope) 
-	2.1 High-Level Architecture 
-	2.2 Key Components 
-	2.3 Shell vs Mini-Apps 
-	2.4 Logical Subsystems (7+1) 
-	2.5 Deployment & Technology Scope 
-	2.6 Integration Scope 
-	2.7 Out of Scope (v1) 
 
3. [User Roles & Permissions Model](#3-user-roles--permissions-model) 
-	3.1 Identity Structure 
-	3.2 User Roles 
-	3.3 Admin Roles 
-	3.4 Permissions Matrix (High Level) 
-	3.5 Persona vs Account Permissions 
-	3.6 Role Lifecycle 
 
4. [Assumptions, Constraints & Design 
Principles](#4-assumptions-constraints--design-principles)    - 4.1 Assumptions 
-	4.2 Constraints 
-	4.3 Design Principles 
 
5. [Functional Requirements (FR)](#5-functional-requirements-fr) 
-	5.0 Page Existence Requirement (FR-PX1) 
-	5.1 Mini-App Page Sets 
-	5.2 Adaptive, Mood-Aware Feed (FR-MF1–FR-MF7) 
-	5.3 Bond-Building Social Rituals (FR-SR1–FR-SR8) 
-	5.4 Identity Layers (FR-ID1–FR-ID6) 
-	5.5 Modular Content Formats (FR-CF1–FR-CF6) 
-	5.6 Real-Time Social Spaces (FR-RS1–FR-RS7) 
-	5.7 Hyper-Local Discovery (FR-HD1–FR-HD6) 
-	5.8 AI Social Companion (FR-AC1–FR-AC6) 
-	5.9 Gamified Growth (FR-GG5) 
-	5.10 Radical Privacy & Control (FR-RP1–FR-RP5) 
-	5.11 Novelty Engine (FR-NE1–FR-NE5) 
-	5.12 Account & Identity Base (FR-A1–FR-A4) 
-	5.13 Privacy Base (FR-P1–FR-P3) 
-	5.14 Content Lifecycle (FR-C1–FR-C5) 
-	5.15 Media & AI Tools (FR-M1–FR-M4) 
-	5.16 Feed & Discovery Base (FR-F1–FR-F3) 
-	5.17 Monetization & Economy (FR-E1–FR-E3) 
-	5.18 Moderation & Safety (FR-S1–FR-S3) 
-	5.19 Security & Data Handling (FR-Sec1–FR-Sec3) 
 
6. [Non-Functional Requirements (NFR)](#6-non-functional-requirements-nfr) 
-	6.1 Scalability & Availability (NFR-SC1–NFR-SC3) 
-	6.2 Security & Privacy (NFR-SEC1–NFR-SEC5) 
-	6.3 Maintainability & Observability (NFR-MNT1–NFR-MNT3) 
-	6.4 Usability (NFR-UX1–NFR-UX3) 
-	6.5 Internationalization (NFR-I18N1–NFR-I18N2) 
-	6.6 Size & Resource Constraints (NFR-SIZE1, NFR-MEM1) 
 
7. [Security, Privacy & Compliance](#7-security-privacy--compliance) 
-	7.1 Security Architecture 
-	7.2 Privacy Controls 
-	7.3 Compliance 
-	7.4 Threat Modeling 
-	7.5 Moderation & Safety Compliance 
-	7.6 Data Governance & Access Control 
-	7.7 Incident Response & Recovery 
 
8. [Moderation, Governance & Safety](#8-moderation-governance--safety) 
-	8.1 Philosophy 
-	8.2 Moderation Layers 
-	8.3 AI Safety Systems 
-	8.4 Community Governance 
-	8.5 Workflows 
-	8.6 Real-Time Safety 
-	8.7 Persona-Aware Safety 
-	8.8 Platform Policies 
-	8.9 Transparency & Rights 
-	8.10 Creator Safety 
 
9.	[UX Flows & Screen Mapping](#9-ux-flows--screen-mapping) 
 
10.	[Testing Strategy & Acceptance Criteria](#10-testing-strategy--acceptance-criteria)     - 10.1 Testing Rationale 
-	10.2 Testing Types 
-	10.3 Acceptance Criteria 
 
11. [Out-of-Scope & Future Enhancements](#11-out-of-scope--future-enhancements)     - 11.1 Out-of-Scope (V1) 
    - 11.2 Future Enhancements 
 
12. [Final Product Vision (Locked)](#12-final-product-vision-locked) 
-	12.1 Social Operating System 
-	12.2 Differentiators 
-	12.3 Long-Term Goal 
-	12.4 Vision Lock 
 
## Microservices Features 
 
-	[AI Gateway Service](#features-of-ai-gateway-service) 
-	[Auth Service](#features-of-auth-service) 
-	[Chat & Calls Service](#features-of-chat--calls-service) 
-	[Community & Live Service](#features-of-community--live-service) 
-	[Content Creation Service](#features-of-content-creation-service) 
-	[Creator Studio & Analytics Service](#creator-studio--analytics-service-features) 
-	[E-Commerce Service](#e-commerce-service-features) 
-	[Events & Scheduling Service](#events--scheduling-service-features) 
 
--- 
 
## 1. Introduction & Product Definition 
 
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
-	**Modular** mini-apps inside a cohesive shell. 
-	**AI Native** personalization, moderation, creation. 
-	**Privacy-Centric** controls, encryption, compliance. 
-	**Scalable** microservices, event-driven, cloud-native. 
-	**Future-Proof** extensibility to AR, voice, immersive. 
 
### 1.4 Goals & Target Audience 
Goals include unifying digital behaviors, empowering creators/communities, new rituals, safe environments, multi-layered economy, adaptive experiences. Target audiences span everyday users, creators, professionals, community builders, sellers/brands, educators, and hyper-local organizers. 
 
### 1.5 Unique Value Proposition 
One account unlocks all expression modes across adaptive feeds, AI creation/companionship, integrated marketplace, and frictionless modularity. Nexliox is a privacy-first social operating system, not a single-purpose app. 
 
--- 
 
## 2. System Overview & Architecture Scope 
 
### 2.1 High-Level Architecture 
Nexliox uses an enterprise-grade monorepo with distinct backend/front-end platforms, 22+ microservices, generated SDKs, and shared packages. Deployment leverages Kubernetes, ArgoCD, Helm, Terraform, and GitOps. 
 
``` 
Nexliox/ 
├── .githooks/ 
├── .github/ 
├── archives/ 
│   └── security/tools/trivy-bin/contrib/ 
├── assect/ (assets, includes full user flow PNG) 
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
-	**Backend Services (22):** ai-gateway, auth-service, chat-calls-service, community-live-service, content-creation-service, creator-studio-analytics-service, ecommerce-service, events-scheduling-service, help-support-service, job-search-service, knowledge-qa-service, monetization-ads-service, payments-orchestration-service, recommendation-engine, search-discovery-service, social-feed-service, social-graph-service, story-status-service, user-notification-service, user-profile-service, user-settings-privacy-service, video-service. 
-	**Deployment Architecture:** Terraform (IaC), Kubernetes + Helm, ArgoCD GitOps, observability stack (Prometheus, Grafana, Jaeger, Loki). 
-	**Development Practices:** pnpm monorepo, shared libraries, generated SDKs, environment-specific configs. 
-	**Tech Stack:** Node.js/TypeScript backend, web/mobile front-end, AWS infra (EKS, RDS, etc.), Docker containers, GitHub CI/CD. 
-	**Operational Pillars:** 1) GitHub/CI-CD, 2) Backend, 3) Frontend, 4) API orchestration, 5) Deployment. 
 
### 2.3 Shell vs Mini-Apps 
The Shell owns identity, privacy, safety, economy, rituals, AI companion, notifications, real-time spaces, hyper-local discovery, moderation, and navigation. Mini-apps (QuickCast, Questora, ProLink, StreamSphere, VisionDesk, Pixora, Pinglo, NexMart, HiveSphere) plug into shell services and must comply with shared rules. 
 
### 2.4 Logical Subsystems (7+1) 
1.	Identity & Access   
2.	Content & Interaction   
3.	Media & AI   
4.	Feed & Discovery   
5.	Real-Time & Communication   
6.	Economy & Monetization   
7.	Community & Governance   
8.	Platform & Infrastructure 
 
### 2.5 Deployment & Technology Scope - Mobile (Android/iOS) + responsive web. - REST/GraphQL APIs, auth lifecycle, business logic, WebSockets, background jobs, media handling, AI integration, ML pipelines, data warehousing. 
 
### 2.6 Integration Scope 
Abstracted internal services integrate with payments (UPI, Paytm, banks), KYC providers, FCM/APNs, observability stack, optional AI vendors. Domain features never call third parties directly. 
 
### 2.7 Out of Scope (v1) 
No full AR/VR worlds, desktop clients, cross-posting, blockchain governance, advanced brand CRM/ads, third-party plugin marketplace. 
 
--- 
 
## 3. User Roles & Permissions Model 
 
### 3.1 Identity Structure 
-	**Account (root):** Auth credentials, settings, billing, personas. 
-	**Persona:** Configurable identity layer (public, close-circle, anonymous). Includes profile attributes, visibility, allowed surfaces. 
-	**Session Identity:** Active persona + context (Shell/Mini-app). All actions tagged to persona. 
 
### 3.2 User Roles 
-	**General User:** Create/manage personas, browse feeds, create content, use AI tools, join communities/chats, manage privacy, earn coins. 
-	**Creator:** Access VisionDesk, monetization, channels/series, advanced AI tools, creator analytics. 
-	**Seller/Merchant:** Manage storefronts, pricing, inventory, payouts, merchant dashboard. 
-	**Community Owner/Moderator:** Manage communities, membership, rules, moderation, governance. 
-	**Skill Room Host:** Schedule paid sessions, track attendance, distribute materials. 
 
### 3.3 Admin Roles 
-	**Global Moderator/Safety Operator:** Platform-wide enforcement, overrides, investigations. 
-	**Support Agent:** Limited metadata access, account recovery support. 
-	**System Administrator:** Config management, observability, service keys, background jobs. 
-	**Data Protection Officer (DPO):** KYC vault access, data export/deletion approvals, compliance oversight. 
 
### 3.4 Permissions Matrix (High Level) 
-	Content & Interaction: General users create/manage own content; creators add monetization/analytics; community moderators moderate locally; global moderators override. 
-	Identity & Privacy: All users manage personas; admins override only in severe cases; DPO accesses encrypted compliance data. 
-	Economy & Payouts: General earn/spend coins; creators/sellers withdraw; system admins configure providers. 
-	Moderation & Safety: Users block/report; moderators enforce; global moderators handle escalations. 
-	AI Systems/Safety Layer/Functions: Controlled via internal tooling (details in technical docs). 
 
### 3.5 Persona vs Account Permissions 
Persona controls: visibility, surfaces, block lists, styling. Account controls: auth, MFA, global privacy, KYC, account lifetime/deletion, data export. Persona cannot exceed account privileges (e.g., no payouts without account KYC). 
 
### 3.6 Role Lifecycle 
-	User → Creator: enable monetization/thresholds met (verified contact, KYC if required). 
-	User → Seller: create storefront or paid Skill Room. 
-	User → Community Moderator/Owner: community creation or election. 
-	Moderator → Global Moderator/Admin roles: manual assignment with logging. 
 
--- 
 
## 4. Assumptions, Constraints & Design Principles 
 
### 4.1 Assumptions 
-	**User/Device:** Majority on Android, including 2 GB RAM devices; variable networks (2G–5G) requiring offline caching and graceful degradation; frequent persona switching; privacy-first expectations; cross mini-app continuity. 
-	**Platform:** All mini-apps run inside shell; all content follows global rules (expiry, view-once, watermarking, download permissions, moderation, persona visibility); AI features are assistive. 
-	**Business:** Creator-first economy, coins→INR payouts at launch (India), NexMart initial focus on digital/lightweight goods, communities drive retention. 
 
### 4.2 Constraints 
-	**Technical:** App ≤ 120 MB, smooth on 4 GB RAM, API latency < 200 ms P95, AES-256 at rest, TLS 1.3 in transit, KYC zero-knowledge vault, high-concurrency real-time features. - **Legal & Compliance:** Right to delete/export, minimal retention, consent-based permissions, compliance with Indian IT laws & GDPR-like privacy, E2E encryption for private chats, sensitive content, view-once media. 
-	**Product:** No bypassing privacy dashboard/persona rules/moderation/content expiry; zero-algorithm mode cannot use behavioral tracking; hyper-local discovery must enforce geohash privacy. 
 
### 4.3 Design Principles 
-	**DP-1 Identity Layered** (public, close-circle, anonymous). 
-	**DP-2 Privacy Default** (invisible mode, view-once, burn-after-reading, zero tracking in zero-algorithm, live permission enforcement). 
-	**DP-3 AI Enhances Relationships** (assistive, not addictive). 
-	**DP-4 Shell-First Architecture** controls shared services. 
-	**DP-5 Modular Microservices.** 
-	**DP-6 Event-Driven System** (analytics, moderation, notifications, AI, novelty engine). 
-	**DP-7 Offline & Low-End Friendly.** 
-	**DP-8 Living Feed** (mood, energy, time, context, identity). 
-	**DP-9 Rituals over Reactions.** 
-	**DP-10 Communities as Micro-Societies.** 
-	**DP-11 Continuous Novelty.** 
-	**DP-12 Proactive Safety.** 
-	**DP-13 Zero-Trust Internal Architecture.** 
 
--- 
 
## 5. Functional Requirements (FR) 
All FRs map to backend services (platforms/backend/domains/*), frontend modules (platforms/frontend/apps/*), shared packages (packages/shared/*), deployment components (deployment/*) and infrastructure (platforms/backend/infra). Every FR must trace to implementation and tests. 
 
### 5.0 Core Interface & Navigation Architecture (FR-PX1) 
 
**How It Works:** 
The "Page Existence" requirement ensures that every screen functions as an independent but integrated node within the application Shell. It enforces the "Sentient Neo-Futuristic" design language while managing strict resource isolation between mini-apps. 
 
**Algorithm & Technical Logic:** 
1.  **Routing Algorithm (Shell Router):** 
*	Path Resolution: `nexliox://{mini_app_id}/{page_id}?persona={active_id}`. 
*	*Dynamic Loading:* On navigation, check `ModuleCache`. If missing, fetch the specific bundle for the requested Mini-App (Lazy Loading). 
2.  **Context Injection:** 
    *   The Shell injects global context objects (`AuthUser`, `ThemeConfig`, `PrivacySettings`) into the Mini-App's root component at runtime. 
3.  **State Rehydration:** 
*	When returning to a page, `StateRestore` service retrieves the last known scroll position and form data from `LocalStore` to prevent data loss. 
*	*Constraint:* If Persona has changed since last visit, clear state to prevent data leakage. 
4.  **Performance Enforcer:** 
    *   Monitoring loop checks FPS. If FPS < 30 for 2 seconds, disable blur effects and high-fidelity animations automatically (`LowPowerMode`). 
 
### 5.1 Mini-App Page Sets Each list is mandatory. 
 
#### 5.1.1 Pippro (Twitter-style) — 36 Pages (FR-PIP1) 
Home (For You/Following); Explore; Notifications; Messages (DM Inbox); Bookmarks; Lists; 
Communities; Profile (own); Profile (other user); More Menu; Tweet Detail; Thread View; 
Compose Tweet; Media Viewer; Poll View; Spaces (Host); Spaces (Listener); Search Results; 
Trending Topic; Hashtag; Topic; Account Settings; Privacy & Safety; Notification Settings; 
Security Settings; Monetization/Premium; Ads Dashboard; Analytics; DM Conversation; Group DM; Message Requests; Login; Signup; Password Reset; Error/Suspended Account; Help & Support. 
 
#### 5.1.2 StreamSphere (YouTube-style) — 52 Pages (FR-STR1) 
Home; Shorts; Subscriptions; Library; History; Watch Later; Liked Videos; Your Channel; 
Channel (other); Explore; Trending; Video Watch; Shorts Viewer; Live Stream Watch; 
Premiere Watch; Playlist View; Playlist Editor; Miniplayer; Picture-in-Picture; Search 
Results; Search Filters; Topic/Category; Hashtag; Comments Section; Replies Thread; 
Community Post View; Community Post Creation; Poll View; Account Settings; Privacy 
Settings; Notification Settings; Playback Settings; Language/Region; Subscriptions 
Management; Purchases & Memberships; StreamSphere Studio Dashboard; Content (Videos 
List); Video Upload; Video Details Editor; Analytics (Channel); Comments Moderation; 
Monetization; Copyright/Content ID; Customization (Branding/Layout); Audio Library; Notifications Inbox; Login; Signup; Password Recovery; Restricted/Age-Gated; Error; Help & Support. 
 
#### 5.1.3 HiveSphere (Reddit-style) — 51 Pages (FR-HIV1) 
Home (Best/Hot/New); Popular; All; Explore; Custom Feeds; Saved; History; Profile (own); 
Profile (other); Communities List; Create Community; Post Detail; Post Creation; Comment Thread; Media Viewer (Image/Video/GIF); Poll View; Crosspost View; Awards & Reactions;
Search Results; Search Filters; Subreddit Page; Subreddit Wiki; Subreddit Rules; Flair 
Selection; Hashtag/Topic Page; Notifications Inbox; Messages (DM); Chat (Live); Message 
Requests; User Settings; Profile Settings; Privacy & Safety; Notification Settings; Content 
Preferences; Account Security; Premium (Reddit Gold style); Coins & Awards; Connected 
Apps; Moderator Dashboard; Mod Queue; User Moderation; Content Moderation; Automod 
Configuration; Reports & Insights; Login; Signup; Password Reset; 
Age-Restricted/Quarantined Subreddit; Banned/Suspended Account; Error; Help & Support. 
 
#### 5.1.4 ProLink (LinkedIn-style) — 60 Pages (FR-PRO1) 
Home; My Network; Jobs; Messaging; Notifications; Profile (own); Profile (other); Company 
Pages; Groups; Events; Post Detail; Create Post; Article Reader; Article Editor; Newsletter 
View; Media Viewer (Image/Video/Document); Poll View; Reactions & Comments View; 
Search Results; Search Filters; Hashtag Page; Topic/Skill Page; People Directory; Companies 
Directory; Jobs Discovery; Salary Insights; Job Detail; Job Application Flow; Saved Jobs; Job 
Alerts; Resume Builder; Interview Prep; Message Inbox; Chat Conversation; Group 
Messages; Message Requests; ProLink Learning; Course Player; Creator Mode Dashboard; 
Analytics (Creator); Newsletter Management; Live Events Dashboard; Ads Manager; 
Campaign Creation; Analytics (Ads); Billing & Payments; Lead Gen Forms; Account Settings; 
Privacy & Visibility; Notification Settings; Security Settings; Language & Region; Premium Subscriptions; Connections Management; Login; Signup; Password Reset; Restricted/Limited Account; Error; Help & Support. 
 
#### 5.1.5 VisionDesk (YouTube Studio-style) — 52 Pages (FR-VIS1) 
Dashboard; Content (Videos List); Shorts; Live Streaming; Posts (Community); Playlists; 
Podcasts; Analytics; Comments; Subtitles; Copyright; Video Upload; Video Details Editor; 
Visibility & Scheduling; Monetization Setup; Audience Settings (Made for Kids/Age 
Restriction); End Screens Editor; Cards Editor; Chapters Editor; Thumbnail Uploader; 
Overview Analytics; Content Analytics; Audience Analytics; Revenue Analytics; Real-Time Analytics; Advanced Analytics; Comments Moderation; Held-for-Review; Mentions & 
Replies; Community Settings; Subtitles List; Add/Edit Subtitles; Auto-Generated Captions; 
Copyright Claims; Content ID Matches; Dispute Management; Monetization Status; Ad 
Suitability; Channel Customization; Branding (Logo/Banner); Basic Info; Feature Eligibility; 
Upload Defaults; Permissions (Managers/Editors); Notifications Inbox; Tasks & Alerts; Payouts & Earnings; Payment Settings; Tax Information; Login (Google Account); Error/Restricted Features; Help & Feedback. 
 
#### 5.1.6 NexMart (Amazon-style) — 77 Pages (FR-NEX1) 
Home; Category Navigation; Deals & Today’s Deals; New Releases; Best Sellers; Prime Hub; 
Gift Cards; Customer Service; Sell on NexMart; Registry; Search Results; Search Filters; 
Category Listing; Brand Storefront; Recommendations; Recently Viewed; Product Detail; 
Image Gallery/Media Viewer; Product Comparison; Questions & Answers; Customer Reviews; Seller Information; Add to Cart; Buy Now; Cart; Saved for Later; Checkout – Address; Checkout – Delivery Options; Checkout – Payment; Checkout – Review Order; 
Order Confirmation; Orders List; Order Detail; Track Shipment; Cancel Order; 
Return/Replace Item; Refund Status; Your Account; Login & Security; Addresses; Payment 
Methods; Prime Membership Management; Subscriptions; Your Recommendations; 
Browsing History; Help Center; Contact Customer Service; Chat Support; Return Support 
Flow; Report an Issue; NexMart Pay; NexMart Fresh/Grocery; NexMart Pantry; NexMart 
Music; NexMart Prime Video; Kindle/Books; Audible; Alexa & Devices; Seller Central 
Dashboard; Product Listing Management; Inventory Management; Orders (Seller); 
Advertising Console; Seller Analytics; Brand Registry; Preferences; Notifications; Language & Region; Tax Settings; Privacy & Cookies; Terms & Policies; Login; Signup; Password Recovery; CAPTCHA/Verification; Restricted/Suspended Account; Error Page. 
 
#### 5.1.7 Pixora (Instagram-style) — 56 Pages (FR-PIX1) 
Home; Explore; Reels; Messages (Inbox); Profile (own); Profile (other); Notifications; Create 
(+) Menu; Post Detail; Feed Post Viewer; Carousel Viewer; Reels Viewer; Stories Viewer; Live 
Video Viewer; Media Viewer; Comments Thread; Likes & Reactions; Save/Collections; Create 
Post; Photo Editor; Video Editor; Reel Editor; Story Editor; Live Setup; Drafts; Search Results; 
Search Filters; Hashtag Page; Audio/Music Page; Location Page; Chat Conversation; Group 
Chat; Message Requests; Vanish Mode; Account Settings; Privacy & Security; Notification 
Settings; Ads & Promotions; Monetization/Badges; Creator/Professional Dashboard; 
Insights/Analytics; Linked Accounts; Ads Manager; Campaign Creation; Business Profile 
Settings; Shopping; Product Tagging; Orders & Payments; Login; Signup; Password Reset; Two-Factor Authentication; Restricted/Disabled Account; Error; Help Center; Support & Reporting. 
 
#### 5.1.8 Pinglo (WhatsApp-style) — 51 Pages (FR-PIN1) 
Chats List; Updates/Status; Calls; Communities; Archived Chats; Linked Devices; One-to-One 
Chat; Group Chat; Community Chat; Broadcast List; Message Info; Media, Links & Docs 
Viewer; Voice Message Player; Stickers & GIF Picker; Voice Call Screen; Video Call Screen; 
Call History; Group Call; Status Viewer; Status Creation; Photo Capture; Video Capture; Media 
Gallery; Profile (Own); Contact Profile; New Chat/Contacts List; Blocked Contacts; Business 
Profile; Catalog; Product Detail; Cart; Orders; Quick Replies; Settings Home; Account; 
Privacy; Security; Chats Settings; Notifications; Storage & Data; Linked Devices 
Management; Backup & Restore; Message Requests; Verification/OTP; Backup Progress; Phone Number Entry; OTP Verification; Profile Setup; Terms & Privacy; Error/Banned Account; Help & Support. 
 
#### 5.1.9 Questora (Quora-style) 
Home (For You); Following; Answer Requests; Spaces; Notifications; Profile (own); Profile 
(other); Bookmarks; Drafts; Question Detail; Answer Editor; Answer View; Answer 
Comments; Answer Suggestions; Anonymous Posting; Related Questions; Search Results; Search Filters; Topic Page; Topic Hierarchy; Trending Questions; Spaces Discovery; Space
Home; Space Posts; Space Members; Space Admin Dashboard; Space Moderation; Ask a 
Question; Create a Post; Draft Management; Post Editor; Account Settings; Privacy Settings; 
Notification Settings; Content Preferences; Blocked Users; Connected Accounts; Monetization (Quora+/Payouts); Writer Stats; Earnings Dashboard; Ad Settings; Login; Signup; Password Reset; Restricted/Collapsed Content Page; Error Page; Help & Support. 
 
### 5.2 Adaptive, Mood-Aware Feed (FR-MF1–FR-MF7) 
 
**How It Works:** 
The feed is not a static list but a living stream that adapts to the user's current emotional state. The Mood Inference Engine runs locally on the device (for privacy) or processes anonymized telemetry on the edge to detect if a user is bored, stressed, or curious, adjusting the content mix in real-time. 
 
**Algorithm & Technical Logic:** 
1.  **Data Collection (Input Node):** 
*	Capture telemetry: `scroll_velocity` (pixels/sec), `dwell_time_ms`, `micro_interactions` (likes, abrupt stops), and `session_time`. 
*	*Constraint:* No PII is attached; inputs are normalized vectors. 
2.  **Inference Cycle (MoodNet):** 
    *   Run lightweight classifier: `f(telemetry_vector) -> {MoodState, ConfidenceScore}`.     *   *States:* `Bored` (high scroll speed, low dwell), `Stressed` (erratic scrolling, quick exits from high-noise content), `Curious` (deep dwell on text), `Neutral`. 
3.  **Re-Ranking Logic:** 
*	Fetch `Batch_B` of 50 candidate items. 
*	Apply weights based on `MoodState`: 
*	*If Bored:* `Weight_Interactive = 1.8`, `Weight_Live = 1.5` (Prioritize novelty).         *   *If Stressed:* `Weight_Calming = 2.0`, `Weight_HighContrast/Loud = 0.0` (Filter unnecessary noise). 
*	Sort `Batch_B` by `FinalScore`. 
4.  **Override Mechanism:** 
    *   If user manually selects "Chill Mode" via UI, set `MoodState = Manual_Chill` and lock for Session Duration. 
 
### 5.3 Bond-Building Social Rituals (FR-SR1–FR-SR8) 
 
**How It Works:** 
"Daily Duo" and similar rituals enforce synchronized participation. Users cannot consume content until they contribute, breaking the passive scrolling loop. 
 
**Algorithm & Technical Logic:** 
1.  **Trigger Event (Scheduler):** 
*	`CronJob` runs at random time `T` for specific time zones. 
*	Select User Pair `(U_A, U_B)` based on `EdgeRank` (interaction frequency). 
2.  **Notification & State Machine:** 
*	Send Push Notification: "Daily Duo Time!". 
*	Initialize State: `Ritual_{ID} = {UserA: PENDING, UserB: PENDING, Locked: TRUE}`. 
3.  **Submission Flow:** 
*	`U_A` uploads content. Store in `Ritual_Bucket` with metadata `visibility=hidden`. 
*	Update State: `Ritual_{ID}.UserA = COMPLETED`. 
*	Check Lock: `if (UserA == COMPLETED && UserB == COMPLETED) -> Unlock`. 
*	*Feedback:* `U_A` sees "Waiting for U_B..." blurred placeholder. 
4.  **Unlock & Expiry:** 
*	Once `Locked == FALSE`, trigger push to `U_A` and `U_B`. Reveal content. 
*	Start `TTL_Timer` (24 hours). On expiry, hard delete content from DB. 
 
### 5.4 Identity Layers (FR-ID1–FR-ID6) 
 
**How It Works:** 
The system decouples "Account" (login) from "Persona" (identity). A user can switch contexts instantly. The backend must isolate data so actions in one persona never bleed into another. 
 
**Algorithm & Technical Logic:** 
1.  **Request Decoration:** 
*	Client Header: `x-nexliox-persona-id: {UUID}`. 
*	Gateway Middleware: Verify that `persona_id` belongs to `user_id` (from JWT). If valid, inject `persona_ctx` into request scope. 
2.  **Data Isolation (Repository Layer):** 
*	*Read/Write Rule:* All database queries must include a `WHERE persona_id = ?` clause. 
*	*Graph Separation:* The Neo4j/GraphDB stores edges as 
`(PersonaA)-[:FOLLOWS]->(PersonaB)`. There is no edge between `AccountA` and `AccountB`. 
3.  **Context Switching (O(1) Complexity):** 
*	Client caches tokens for all active personas. 
*	On Switch UI action: Swap active `auth_token` and `persona_id` in local storage. 
*	Trigger `FeedRefresh` with new `persona_id`. 
*	*Latency:* Zero network calls required for the switch itself. 
 
### 5.5 Modular Content Formats (FR-CF1–FR-CF6) 
 
**How It Works:** 
Posts are not static assets but modular containers (Mini-Apps). Collaborative posts allow multi-user state synchronization. 
 
**Algorithm & Technical Logic:** 
1.  **Structure Definition:** 
    *   Post Object: `{ id, type: 'COLLAB_BOARD', modules: [ {type: 'canvas', data: ...}, {type: 
'chat', data: ...} ] }`. 
2.  **Concurrency Control (for Collaborative Posts):** 
*	Use **Operational Transformation (OT)** or **CRDTs (Conflict-free Replicated Data Types)** to merge edits from multiple users. 
*	*Flow:* User A draws line -> Send Vector Delta -> Server broadcasts Delta -> User B applies Delta. 
3.  **Versioning:** 
*	Store snapshots every N operations. 
*	If conflict detected (e.g., deleted object modified), generally "Last Writer Wins" or merge logic applies based on module type. 
 
### 5.6 Real-Time Social Spaces (FR-RS1–FR-RS7) 
 
**How It Works:** 
Ephemeral digital rooms for debates, co-watching, or hanging out. Prioritizes low latency and synchronization. 
 
**Algorithm & Technical Logic:** 
1.  **Matchmaking (Pop-up Debates):** 
*	Queue users subscribing to `Topic_X`. 
*	Algorithm: `FindMatch(U_A)` -> Search for `U_B` where `Abs(U_A.Elo - U_B.Elo) < Threshold` AND `U_B.Status == Ready`. 
*	Create `Room_{UUID}`. Assign generic WebSocket namespace. 
2.  **Synchronization (Co-Watching):** 
*	Host sends `Event: {Action: PLAY, Timestamp: T_Media, WallClock: T_Server}`. 
*	Server broadcasts to peers. 
*	Peer Client: Calculate `Lag = Now - T_Server`. Seek to `T_Media + Lag`. 
3.  **Time-Boxing:** 
*	Redis Key `Room_{UUID}_Expiry` set to 5 minutes. 
*	On Expiry: Server terminates WS connections and archives summary stats. 
 
### 5.7 Hyper-Local Discovery (FR-HD1–FR-HD6) 
 
**How It Works:** 
Allows users to discover content/events nearby without revealing their precise coordinate location to the server or other users. 
 
**Algorithm & Technical Logic:** 1.  **Privacy Fuzzing (Geo-Obfuscation):**     *   Input: Real GPS `(lat, lon)`. 
*	Process: Snap to grid (Geohash precision 6, ~1.2km) OR add random vector `(dx, dy)` within Radius R. 
*	Store `Fuzzed_Location`. 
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
*	Trigger: User opens empty DM with new connection. 
*	Input: Common interests (from bio/public tags), recent shared community activities. 
*	LLM Prompt: "Generate 3 icebreakers based on shared interest: 'Retro Gaming'. Tone: 
Casual." 
2.  **Response Guardrails:** 
*	Pipeline: `Raw_Output -> Toxicity_Filter -> Personal_Data_Scrubber -> User_UI`. 
*	*Rule:* AI suggestions are *never* auto-sent. User must tap to populate and send. 
3.  **Artifact Generation:** 
    *   Periodically summarize chat (local processing): "You both discussed hiking." -> Update `Relation_Memory` node (encrypted). 
 
### 5.9 Gamified Growth (FR-GG5) 
 
**How It Works:** 
Users earn cosmetics and feature unlocks through quests, driving engagement without predatory patterns. 
 
**Algorithm & Technical Logic:** 
1.  **Event Stream Processor:** 
    *   Listen to events: `POST_CREATED`, `ROOM_HOSTED`, `STREAK_MAINTAINED`. 
2.  **Quest Engine:** 
*	Check Rule: `If Event == POST_CREATED AND Count(Posts) == 10 AND Quest_Active('Novice Creator')`: 
*	Grant Reward: `Badge_Creator_Lv1`. 
*	Unlock Feature: `Custom_Profile_Themes`. 
3.  **Inventory System:** 
*	Store unlocks in `User_Inventory` table. 
*	Frontend queries inventory to toggle specific CSS/UI modules. 
 
### 5.10 Radical Privacy & Control (FR-RP1–FR-RP5) 
 
**How It Works:** 
Privacy is granular and controls the visibility of metrics and data ingests. 
 
**Algorithm & Technical Logic:** 
1.  **Zero-Algorithm Mode (Toggle):** 
*	User Action: Enable "Chronological Only". 
*	Backend: Bypass `Recommender_Service`. Execute `SELECT * FROM Posts WHERE Author IN (Followed_Users) ORDER BY CreatedAt DESC LIMIT 20`. 
*	*Side Effect:* Stop sending telemetry events to `Analytics_Pipeline` for this session. 
2.  **Invisible Mode:** 
*	Set Flag: `User.Discovery_Mode = INVISIBLE`. 
*	Search Service: `If Query matches User AND Discovery_Mode == INVISIBLE -> Return Empty`. 
*	Recommendation Engine: Exclude User ID from any "Suggested Users" list. 
 
### 5.11 Novelty Engine (FR-NE1–FR-NE5) 
 
**How It Works:** 
Keeps the platform fresh by rotating features and UI themes dynamically. 
 
**Algorithm & Technical Logic:** 1.  **Feature Flag Management:** 
*	Config File (Remote config): `{"Week_42_Theme": "Cyberpunk", "Active_MiniGame": "PixelHunt"}`. 
2.  **Rollout Strategy:** 
    *   Algorithm: `Hash(UserID) % 100 < Rollout_Percentage`. 
3.  **Seasonal Triggers:** 
    *   Scheduler activates specific CSS variables and assets for "Halloween Mode" automatically at `Start_Date`. 
 
### 5.12 Account & Identity Base (FR-A1–FR-A4) 
 
**How It Works:** 
Manages the lifecycle of the root account and its child personas. 
 
**Algorithm & Technical Logic:** 
1.  **TTL (Time-To-Live) Deletion:** 
*	User sets "Delete Account" -> Status = `SOFT_DELETED`. `Deletion_Date = Now + 30 Days`. 
*	Cron Job (Daily): `DELETE FROM All_Tables WHERE account_id IN (SELECT id FROM Accounts WHERE Deletion_Date < Now)`. 
*	*Cascading:* Ensure strictly consistent deletion across distributed shards (User Service -> Post Service -> Comment Service). 
2.  **PDF Signing:** 
*	Before final wipe, aggregate key memories. 
*	Generate PDF. Apply Server-Side Digital Signature. Email to user. 
 
### 5.13 Privacy Base (FR-P1–FR-P3) 
 
**How It Works:** 
Foundational privacy settings that override app-level features. 
 
**Algorithm & Technical Logic:** 
1.  **Permission Cascade:** 
*	Check `Global_Privacy_Settings` first. 
*	If `Global.Allow_Tagging == FALSE`, then `Post_Service` rejects tag attempts even if `Community_Rules` allow it. 
2.  **Data Inventory Tracker:** 
*	Log every data access: `{Service: "AdTech", Data: "Location", Timestamp: T}`. 
*	Display in Privacy Dashboard for transparency. 
 
### 5.14 Content Lifecycle (FR-C1–FR-C5) 
 
**How It Works:** 
Manages the birth and death of content types (Text, Image, Video). 
 
**Algorithm & Technical Logic:** 
1.  **Upload Pipeline:** 
*	Client -> (Presigned URL) -> Object Storage (S3). 
*	Trigger Lambda/Worker: `Virus_Scan` -> `Compression` -> `Thumbnail_Gen`. 2.  **Expiry Daemon:** 
*	For `View_Once` or `timed` posts: 
*	Redis Key: `Post_{ID}_Expiry`. 
*	On Key Expiry event: Call `DeletePost(ID)`. 
*	*Cleanup:* Remove metadata from SQL/NoSQL DB and verify deletion from CDN edge cache via invalidation. 
 
### 5.15 Media & AI Tools (FR-M1–FR-M4) 
 
**How It Works:** 
On-device or edge-based AI enhancement for media. 
 
**Algorithm & Technical Logic:** 1.  **Enhancement Pipeline:**     *   Input: `Raw_Image`. 
*	Process: `Auto_Level_Histogram` + `Noise_Reduction_Filter`. 
*	AI Tagging (Computer Vision): Detect objects `["Cat", "Beach"]` for accessibility Alt-Text and search indexing. 
2.  **Opt-Out Logging:** 
    *   If `User_Privacy.AI_Training == FALSE`, do not store image hash in `Training_Dataset`. 
 
### 5.16 Feed & Discovery Base (FR-F1–FR-F3) 
 
**How It Works:** 
The underlying engine for retrieving content, irrespective of the ranking algorithm. 
 
**Algorithm & Technical Logic:** 
1.  **Candidate Generation:** 
*	Fan-out on write: When User A posts, push ID to `Feedlists` of followers (for fast retrieval). 
*	Fan-out on read: Retrieve `Feedlist` + Query `Trending_Index`. 
2.  **Deduplication:** 
*	Maintain `BloomFilter` of recently seen IDs for the current session. 
*	Filter candidates: `if BloomFilter.contains(PostID) -> Skip`. 
 
### 5.17 Monetization & Economy (FR-E1–FR-E3) 
 
**How It Works:** 
Secure handling of virtual currency and real-money conversions. 
 
**Algorithm & Technical Logic:** 
1.  **Transaction Ledger (Double-Entry):**     *   Action: User buys item. 
*	DB Transaction (ACID): 
*	`UPDATE Wallets SET Balance = Balance - Price WHERE User = A` 
*	`UPDATE System_Revenue SET Balance = Balance + Commision` 
*	`UPDATE Creator_Wallet SET Balance = Balance + (Price - Commision)` 
*	`INSERT INTO Audit_Log ...` 
2.  **Fraud Detection:** 
    *   Rule: If `Transaction_Volume_1h > Threshold`, trigger `Account_Freeze` and alert Admin. 
 
### 5.18 Moderation & Safety (FR-S1–FR-S3) 
 
**How It Works:** 
A layered safety net using AI and community signals. 
 
**Algorithm & Technical Logic:** 1.  **Toxicity Scoring (Pre-Post):**     *   User clicks "Send". 
*	Text -> `Toxicity_Model` -> Score (0-1). 
*	Logic: 
*	If `Score > 0.9`: Block post. Show error "Violates Community Standards". 
*	If `Score > 0.6`: Show "Are you sure?" Nudge (FR-S2). 2.  **Screenshot Detection (Review/Privacy):**     *   OS Callback `onTakeScreenshot`. 
*	App Logic: If `Screen == Encypted_Chat` -> Trigger `Send_System_Msg("User took a screenshot")` to chat. 
 
### 5.19 Security & Data Handling (FR-Sec1–FR-Sec3) 
**How It Works:** 
Ensures data is unreadable to unauthorized parties and compliant with regulations. 
 
**Algorithm & Technical Logic:** 
1.  **Encryption Strategy:** 
*	Data at Rest: DB volumes encrypted with AES-256 (KMS managed keys). 
*	Sensitive Fields (e.g., Medical info, if any): Column-level encryption. 
2.  **Key Management:** 
*	Rotate keys every 90 days. 
*	Master Key stored in Hardware Security Module (HSM). 
  
--- 
 
## 6. Non-Functional Requirements (NFR) 
 
### 6.1 Scalability & Availability (NFR-SC1–NFR-SC3) 
-	Scale to 10M MAU without redesign; microservices, horizontal scaling, stateless services; load tests with 100k concurrent users. 
-	Availability 99.95%; multi-zone, auto-failover, health checks. 
-	Graceful degradation offline: cached feeds, queued messages, auto-retry uploads. 
 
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
-	**Zero-Trust Model:** Authenticated/authorized API calls, short-lived JWTs/mTLS, strict RBAC, MFA for admins. 
-	**Encryption Standards:** AES-256 rest, TLS 1.3 transit, E2E for private chats, sensitive media, view-once/burn-after-reading content. 
-	**Secure Storage Zones:** General (posts/comments), Sensitive 
(messages/view-once/rituals with persona keys), KYC Vault (DPO only). 
-	**DRM & Anti-Abuse:** Ephemeral media tokens, watermarking, anti-screenshot mode, rate limits (login, API, reporting, messaging). 
 
### 7.2 Privacy Controls 
-	**Privacy Dashboard:** Permissions, timestamps, ingestion modules, real-time toggles. 
-	**Persona Privacy:** Independent visibility/search/discoverability per persona. - **Invisible Profile Mode:** Unsearchable, hidden from recommendations & discovery, accessible via invite code only. 
-	**Data Minimization:** Collect minimum necessary data, zero behavioral tracking in zero-algorithm mode, maintained data inventory. 
-	**Consent & Transparency:** Explicit consent for each data category, immediate cessation upon revocation. 
 
### 7.3 Compliance 
-	**Legal:** Indian IT laws, GDPR-like principles, rights to delete/export, minimal retention. 
-	**Data Retention/Deletion:** Account TTL, auto-deletion, signed PDF summary, ephemeral content enforcement. 
-	**Audit Trails:** Immutable logging of admin/moderation actions without sensitive content bodies. 
-	**KYC Compliance:** Encrypted vault, DPO access only, logging, required for high-value payouts/sellers/Skill Rooms. 
 
### 7.4 Threat Modeling 
-	**Threat Actors:** Malicious users, spam bots, insiders, compromised devices, nation states, social engineering. 
-	**Attack Vectors:** Account takeover, token theft, replay, DDoS, SQLi, XSS, CSRF, scraping, API abuse, fake KYC. 
-	**Mitigations:** MFA/biometrics, device binding, rate limiting, bot detection, suspicious login alerts, IP reputation, content hashing, AI spam detection. 
 
### 7.5 Moderation & Safety Compliance 
-	AI toxicity detection (FR-S1), rewrite suggestions (FR-S2), screenshot detection (FR-S3). 
-	Reporting/appeals workflows (rate-limited, SLA-driven). 
-	HiveSphere governance with elections, local enforcement, escalations. 
 
### 7.6 Data Governance & Access Control 
-	Role-based access (User, Creator, Seller, Moderator, Global Moderator, Support, SysAdmin, DPO). 
-	Internal restrictions (support agents restricted from private content, moderators from KYC, engineers need approvals). 
-	Immutable data access logs reviewed regularly.
 
### 7.7 Incident Response & Recovery 
-	Detection of suspicious logins, breaches, abuse, DDoS via IDS/IPS. 
-	Incident response plan (containment → investigation → notification → recovery → post-mortem). 
-	Backups: daily encrypted, geo-replicated; RTO < 1h, RPO < 15m. 
 
--- 
 
## 8. Moderation, Governance & Safety 
 
### 8.1 Philosophy 
Safety is proactive (AI detection), community-first governance (HiveSphere moderators/elections), transparent enforcement (clear reasons + appeals). 
 
### 8.2 Moderation Layers 
1.	User self-control (block/mute, persona visibility, anti-screenshot, filters).   
2.	AI auto-moderation (toxicity scoring, spam detection, auto-flagging).   3. Community moderation (local moderators handle community scope).   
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
Enforcement explanations, appeal paths, durations. Privacy dashboard exposes data usage. 
Communities publish rules, moderator lists, election results, anonymized enforcement logs. 
 
### 8.10 Creator Safety 
Tools for harassment filtering, keyword blocking, DM restrictions. Creator safety dashboard with toxicity trends, suspicious accounts, recommended actions. 
 
--- 
 
## 9. UX Flows & Screen Mapping 
-	End-to-end user flow diagram stored in **`assect/`** (PNG). Reference `C:\Nexliox\assect\<flow-diagram>.png` for the complete flow. 
-	Screens described in Section 5 align with shell + mini-app journeys. Routes map to front-end modules (platforms/frontend/apps/mobile|web) and backend domains. 
 
--- 
 
## 10. Testing Strategy & Acceptance Criteria 
 
### 10.1 Testing Rationale 
Given multiple mini-apps, real-time systems, AI tools, privacy-sensitive content, payments, personas, and governance, testing must be strict, automated, and continuous. 
 
### 10.2 Testing Types 
1.	**Unit Testing:** ≥90% coverage of business logic (expiry timers, toxicity scoring, persona switching). 
2.	**Integration Testing:** Validate microservice workflows (e.g., video post triggers media/feed/notification/AI caption services). 
3.	**End-to-End Testing:** Full journeys (onboarding, posting, rooms, NexMart purchase, persona switching, rituals, payouts). 
4.	**Performance Testing:** Startup <1s, fast feed loads/uploads, low-latency rooms; load testing with JMeter/Locust (100k concurrent users). 
5.	**Security Testing:** Pen tests + scanners for encryption, token safety, injection, XSS, CSRF, DDoS, permission bypass. 
6.	**Privacy Testing:** Ensure permissions enforced (location off, view-once, invisible mode, persona isolation). 
 
### 10.3 Acceptance Criteria 
-	**AC-1 Content Expiry:** Post set to 10s expires and disappears everywhere; API returns 404; logs show deletion. 
-	**AC-2 Payout:** Converting 1000 coins triggers SLA-compliant payout to UPI/Paytm, recorded in earnings history with confirmation. 
-	**AC-3 Toxic Comment Rewrite:** Toxicity > 60 prompts rewrite suggestions before posting. 
-	**AC-4 Persona Isolation:** Content from Persona A hidden from Persona B unless explicitly shared. 
 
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
-	**Identity Layers:** Public/close-circle/anonymous feeds and rules. 
-	**Mood-Aware Feed:** Dynamic across mood, energy, time, persona, context. - **Social Rituals:** Daily Duo, Ping Moments, Memory Threads replacing shallow metrics. 
-	**Creator-First Economy:** 90–95% revenue share, instant payouts, AI editing, Skill Rooms, zero ads/algorithm manipulation. 
-	**Radical Privacy:** Invisible mode, view-once, burn-after-reading, zero tracking, persona isolation. 
-	**Real-Time Social Life:** Micro rooms, co-watch, co-create, local hangouts. 
-	**Micro-Communities:** HiveSphere self-governed, safe, purpose-driven. 
 
### 12.3 Long-Term Goal 
Become the default digital home where users feel safe, seen, connected, creative, empowered, and part of something larger—rooted in Indian realities/devices yet built for global reach. 
 
### 12.4 Vision Lock 
Future decisions must align with privacy-first, creator-first, community-first, human-first values. Nexliox is a new social paradigm, not a conventional app. 
  
--- 
 
# Part II: Microservices Architecture 
 
This section details the functional specifications for the 22 core microservices of the Nexliox platform. 
 
**Microservices Inventory:** 
1.	[AI Gateway Service](#ai-gateway-service) 
2.	[Auth Service](#auth-service) 
3.	[Chat & Calls Service](#chat--calls-service) 
4.	[Community & Live Service](#community--live-service) 
5.	[Content Creation Service](#content-creation-service) 
6.	[Creator Studio & Analytics Service](#creator-studio--analytics-service) 
7.	[E-Commerce Service](#e-commerce-service) 
8.	[Events & Scheduling Service](#events--scheduling-service) 
9.	[Help & Support Service](#help--support-service) 
10.	[Job Search Service](#job-search-service) 
11.	[Knowledge QA Service](#knowledge-qa-service) 
12.	[Monetization & Ads Service](#monetization--ads-service) 
13.	[Payments Orchestration Service](#payments-orchestration-service) 
14.	[Recommendation Engine](#recommendation-engine) 
15.	[Search & Discovery Service](#search--discovery-service) 
16.	[Social Feed Service](#social-feed-service) 
17.	[Social Graph Service](#social-graph-service) 
18.	[Story & Status Service](#story--status-service) 
19.	[User Notification Service](#user-notification-service) 
20.	[User Profile Service](#user-profile-service) 
21.	[User Settings Privacy Service](#user-settings-privacy-service) 
22.	[Video Service](#video-service) 
 
--- 
 
# AI Gateway Service 
 
The AI Gateway is a centralized orchestration layer for all AI-powered services in the Nexliox platform. It provides a unified interface for accessing various AI capabilities while implementing robust observability, security, and compliance features. 
 
## API Endpoints 
 
### AI Service Endpoints 
 
#### POST /ai/moderate 
Content moderation using OpenAI's moderation API to detect inappropriate content. - **Purpose**: Analyze text content for potentially harmful, offensive, or policy-violating material. 
-	**Implementation Details**: Uses circuit breaker pattern to prevent cascading failures. Implements PII masking to protect user privacy. Tracks costs and model performance metrics. 
-	**Request Body**: `{ "content": "string" }` 
-	**Response**: `{ "score": number, "labels": string[], "confidence": number }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: OpenAI API, ModelService, FeatureFlagService, 
CircuitBreakerManager 
 
#### POST /ai/moderate/batch 
Batch content moderation for processing multiple content items efficiently. 
-	**Purpose**: Process large volumes of content for moderation in a single request. - **Implementation Details**: Parallel processing of content items with configurable batch size limits. Implements retry mechanisms for failed items. 
-	**Request Body**: `{ "contents": ["string"] }` 
-	**Response**: `{ "results": [{ "score": number, "labels": string[], "confidence": number }] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: OpenAI API, ModelService, FeatureFlagService 
 
#### POST /ai/embeddings 
Generate text embeddings for semantic search and similarity comparisons. 
-	**Purpose**: Convert text into numerical vectors that represent semantic meaning. - **Implementation Details**: Supports multiple AI providers (OpenAI, Cohere) with automatic fallback. Implements caching to reduce costs and improve performance. Tracks embedding dimensions and usage metrics. 
-	**Request Body**: `{ "text": "string" }` 
-	**Response**: `{ "vectorRef": "string", "vectorMeta": object }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers (OpenAI, Cohere), EmbeddingCacheRepository 
 
#### POST /ai/embeddings/batch 
Generate embeddings for multiple text items in batch. 
-	**Purpose**: Efficiently process large volumes of text for embedding generation. - **Implementation Details**: Optimized batching with configurable size limits. Parallel processing with error isolation for individual items. 
-	**Request Body**: `{ "texts": ["string"] }` 
-	**Response**: `{ "vectors": [{ "vectorRef": "string", "vectorMeta": object }] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers, EmbeddingCacheRepository 
 
#### POST /ai/rank 
Rank candidate items based on contextual relevance. 
-	**Purpose**: Sort items (content, products, recommendations) based on their relevance to a given context. 
-	**Implementation Details**: Uses machine learning models to evaluate contextual relevance. Supports customizable ranking algorithms based on feature flags. 
-	**Request Body**: `{ "candidates": [any], "context": any }` 
-	**Response**: `{ "rankedList": [any] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### POST /ai/caption 
Generate captions and transcripts for media content. 
-	**Purpose**: Automatically generate descriptive text for images, videos, and audio files. - **Implementation Details**: Integrates with media processing pipelines. Supports multiple caption languages and formats. Implements content-aware captioning. 
-	**Request Body**: `{ "mediaRef": "string" }` 
-	**Response**: `{ "captions": ["string"], "transcripts": ["string"] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Media processing services 
 
#### POST /ai/summarize 
Generate concise summaries of longer text content. 
-	**Purpose**: Extract key points and create abridged versions of documents or articles. - **Implementation Details**: Supports multiple summarization techniques (extractive, abstractive). Adjustable summary length and detail level. 
-	**Request Body**: `{ "text": "string" }` 
-	**Response**: `{ "summary": "string" }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### POST /ai/chatbot/query 
Process natural language queries for chatbot interactions. 
-	**Purpose**: Enable conversational AI experiences with contextual understanding. - **Implementation Details**: Supports multiple AI providers (OpenAI, Anthropic) with load balancing. Maintains conversation context and history. Implements safety filters. 
-	**Request Body**: `{ "query": "string", "context": any }` 
-	**Response**: `{ "response": "string" }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers (OpenAI, Anthropic) 
 
#### POST /ai/classify 
Categorize text content into predefined classes or topics. 
-	**Purpose**: Automatically organize content into categories for better discoverability. - **Implementation Details**: Supports both pre-trained classifiers and custom training with examples. Confidence scoring for classification results. 
-	**Request Body**: `{ "text": "string", "examples": [{ "text": "string", "label": "string" }] }` 
-	**Response**: `{ "classification": "string", "confidence": number }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### GET /ai/models 
Retrieve information about available AI models. 
-	**Purpose**: Provide clients with information about supported AI models and their capabilities. 
-	**Implementation Details**: Returns model metadata including performance characteristics, supported features, and version information. 
-	**Response**: `[{"id": "string", "name": "string", "version": "string", "latencyClass": 
"real-time|offline"}]` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: ModelService 
 
### Model Management Endpoints 
 
#### POST /models 
Register a new AI model in the system. 
-	**Purpose**: Add new AI models to the platform for use by services. 
-	**Implementation Details**: Validates model specifications and registers with feature flag service for controlled rollout. 
-	**Request Body**: `{ "provider": "string", "modelName": "string", "version": "string" }` 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService, FeatureFlagService 
 
#### GET /models/:id 
Retrieve detailed information about a specific AI model. 
-	**Purpose**: Get comprehensive information about a registered model including performance metrics. 
-	**Implementation Details**: Returns model metadata, health status, and usage statistics. 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### GET /models 
List all registered AI models. 
-	**Purpose**: Provide an overview of all available AI models in the system. 
-	**Implementation Details**: Supports filtering and pagination for large model catalogs. 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### PUT /models/:id/drift 
Update model drift score for monitoring purposes. 
-	**Purpose**: Track model performance degradation over time. 
-	**Implementation Details**: Updates statistical measures of model drift to trigger retraining alerts. 
-	**Request Body**: `{ "driftScore": number }` 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### GET /models/:id/drift 
Detect model drift based on statistical analysis. 
-	**Purpose**: Automatically identify when models need retraining or replacement. - **Implementation Details**: Compares current performance against baseline metrics with configurable thresholds. 
-	**Query Parameters**: `threshold` (optional, default: 0.2) 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
### Compliance Endpoints 
 
#### GET /compliance/dsr/export 
Export user data for Data Subject Rights (DSR) compliance requests. 
-	**Purpose**: Fulfill GDPR, CCPA, and other privacy regulation requirements for data portability. 
-	**Implementation Details**: Generates structured data exports in standard formats. 
Implements audit logging for compliance tracking. 
-	**Query Parameters**: `userId` (required) 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### POST /compliance/dsr/delete 
Permanently delete user data for right to erasure requests. 
-	**Purpose**: Comply with data deletion requests under privacy regulations. 
-	**Implementation Details**: Implements secure data deletion across all storage systems. 
Maintains deletion audit logs. 
-	**Request Body**: `{ "userId": "string" }` 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### POST /compliance/dsr/anonymize 
Anonymize user data to preserve utility while removing personal identifiers. 
-	**Purpose**: Retain data for analytics and research while protecting user privacy. - **Implementation Details**: Applies advanced anonymization techniques including differential privacy where appropriate. - **Request Body**: `{ "userId": "string" }` 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### GET /compliance/dsr/exists 
Check if user data exists in the system. 
-	**Purpose**: Verify data presence for compliance audits and user inquiries. 
-	**Implementation Details**: Performs efficient existence checks without exposing actual data. 
-	**Query Parameters**: `userId` (required) 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
### System Endpoints 
 
#### GET /health 
Health check endpoint for monitoring service availability. 
-	**Purpose**: Enable infrastructure monitoring and automated failover. 
-	**Implementation Details**: Performs basic service checks without heavy dependencies. - **File**: `src/bootstrap/server.ts` 
 
#### GET / 
Service information endpoint. 
-	**Purpose**: Provide basic service identification and status information. 
-	**Implementation Details**: Returns service name, version, and brief description. 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus/OpenTelemetry metrics endpoint for observability. 
-	**Purpose**: Expose service metrics for monitoring, alerting, and performance analysis. - **Implementation Details**: Provides detailed metrics on request latency, error rates, resource usage, and business KPIs. - **File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Audit Log Cleanup Job 
Periodically cleans up old audit logs based on retention policy (default 90 days). - **Purpose**: Maintain system performance by controlling log volume while meeting compliance requirements. 
-	**Implementation Details**: Runs daily to remove audit entries older than configured retention period. Implements safe deletion with transaction rollback capability. 
-	**Schedule**: Every 24 hours 
-	**Retention**: 90 days (configurable) 
-	**File**: `src/background-jobs/AuditLogCleanupJob.ts` 
-	**Dependencies**: AuditLogRepository 
 
### DSR Export Cleanup Job 
Cleans up expired DSR (Data Subject Rights) export requests. 
-	**Purpose**: Manage storage resources by removing temporary export files after expiration. 
-	**Implementation Details**: Identifies and removes export files that have exceeded their TTL (Time To Live). Maintains cleanup audit logs. 
-	**Schedule**: Every hour 
-	**File**: `src/background-jobs/DsrExportCleanupJob.ts` 
-	**Dependencies**: DsrExportRequestRepository 
 
### Model Drift Detection Job 
Detects model drift for registered AI models. 
-	**Purpose**: Identify performance degradation in AI models that may require retraining. - **Implementation Details**: Analyzes prediction accuracy trends and statistical distributions. Triggers alerts when drift exceeds thresholds. 
-	**Schedule**: On startup (demo), would run periodically in production 
-	**File**: `src/background-jobs/ModelDriftDetectionJob.ts` 
-	**Dependencies**: ModelVersionRepository 
 
### Cost Aggregation Job 
Aggregates and tracks AI model usage costs. 
-	**Purpose**: Monitor and control AI spending across the platform. 
-	**Implementation Details**: Collects usage data from various sources and calculates cost allocations. Generates cost reports for budgeting. 
-	**Schedule**: On startup (demo), would run periodically in production 
-	**File**: `src/background-jobs/CostAggregationJob.ts` 
-	**Dependencies**: ModelCostRepository 
 
### Model Health Check Job 
Monitors AI model health and disables models with high error rates. 
-	**Purpose**: Ensure service reliability by automatically disabling problematic models. 
-	**Implementation Details**: Tracks success/failure rates and response times. 
Implements circuit breaker pattern for unhealthy models. - **Schedule**: Every 30 minutes 
-	**Thresholds**: 10% error rate, minimum 50 requests 
-	**File**: `src/background-jobs/ModelHealthCheckJob.ts` 
-	**Dependencies**: ModelHealthService, ModelVersionRepository 
 
## Integrations 
 
### AI Providers 
 
#### OpenAI 
Used for content moderation, text generation, and embeddings. 
-	**Services Used**: Moderation API, GPT models, Embedding models 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries 
-	**File**: `src/application/services/AiService.ts` 
-	**Configuration**: OPENAI_API_KEY environment variable 
 
#### Anthropic 
Used for chatbot and advanced text generation. 
-	**Services Used**: Claude models for conversational AI 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries 
-	**File**: `src/application/services/AiService.ts` 
-	**Configuration**: ANTHROPIC_API_KEY environment variable 
 
#### Cohere 
Used for embeddings and specialized text processing. 
-	**Services Used**: Embedding models, classification models 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries - **File**: `src/application/services/AiService.ts` 
-	**Configuration**: COHERE_API_KEY environment variable 
 
### Vector Databases 
 
#### Pinecone 
Vector similarity search and storage for semantic applications. 
-	**Purpose**: Store and search high-dimensional vector embeddings 
-	**Features**: Real-time similarity search, scalable vector storage 
-	**File**: Various (through embedding services) 
-	**Configuration**: PINECONE_API_KEY, PINECONE_ENVIRONMENT, PINECONE_INDEX environment variables 
 
#### Weaviate 
Vector database for semantic search with graph capabilities. 
-	**Purpose**: Enhanced semantic search with relationship modeling 
-	**Features**: GraphQL API, schema management, hybrid search 
-	**File**: Various (through embedding services) 
-	**Configuration**: WEAVIATE_HOST, WEAVIATE_SCHEME environment variables 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming and messaging for distributed processing. 
-	**Purpose**: Enable asynchronous communication between services 
-	**Features**: High-throughput message processing, fault tolerance 
-	**File**: Various infrastructure components 
-	**Configuration**: KAFKA_BROKERS environment variable 
 
### Database 
 
#### PostgreSQL 
Primary relational database for structured data persistence. 
-	**Purpose**: Store application data, user information, and metadata 
-	**Features**: ACID transactions, advanced indexing, JSON support 
-	**File**: `src/infrastructure/db/DatabaseConnection.ts` 
-	**Configuration**: POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE, 
POSTGRES_USER, POSTGRES_PASSWORD environment variables 
 
### Cache 
 
#### Redis 
In-memory caching for performance optimization. 
-	**Purpose**: Reduce database load and improve response times 
-	**Features**: Key-value storage, pub/sub messaging, TTL expiration 
-	**File**: `src/infrastructure/cache/CacheService.ts` 
-	**Configuration**: REDIS_HOST, REDIS_PORT environment variables 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection for system monitoring. 
-	**Purpose**: Track requests across service boundaries and collect performance metrics 
-	**Features**: Automatic instrumentation, trace context propagation 
-	**File**: `src/bootstrap/telemetry.ts` 
-	**Configuration**: Auto-instrumentation 
 
#### Prometheus 
Metrics collection and querying for monitoring and alerting. 
-	**Purpose**: Collect and store time-series metrics for analysis 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/infrastructure/observability/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Circuit Breaker 
Prevents cascading failures by temporarily stopping requests to failing services. 
-	**Purpose**: Improve system resilience and prevent overload of failing dependencies - **Implementation Details**: Implements state machine with CLOSED, OPEN, HALF_OPEN states. Configurable failure thresholds and timeouts. 
-	**File**: `src/infrastructure/resilience/CircuitBreakerManager.ts` 
-	**Related Modules**: AiService 
 
### Async Queue Processor
Processes asynchronous tasks in a controlled queue. 
-	**Purpose**: Handle background operations without blocking main request threads - **Implementation Details**: Thread-safe queue with configurable worker pools. 
Implements retry mechanisms and dead letter queues. 
-	**File**: `src/infrastructure/async/AsyncQueueProcessor.ts` 
-	**Related Modules**: AiService (cost tracking) 
 
### Compression Middleware 
Compresses HTTP responses for better performance. 
-	**Purpose**: Reduce bandwidth usage and improve response times 
-	**Implementation Details**: Supports gzip and deflate compression algorithms. Automatically selects optimal compression based on client capabilities. 
-	**File**: `src/infrastructure/middleware/CompressionMiddleware.ts` 
-	**Related Modules**: Server bootstrap 
 
### Cache Middleware 
Caches static content for improved response times. 
-	**Purpose**: Serve frequently requested static content without backend processing - **Implementation Details**: Implements HTTP caching headers (ETag, Last-Modified). 
Supports cache invalidation strategies. 
-	**File**: `src/infrastructure/middleware/CacheMiddleware.ts` 
-	**Related Modules**: Server bootstrap 
 
### Feature Flag Service 
Manages feature toggles for controlled rollouts. 
-	**Purpose**: Enable/disable features dynamically without code changes 
-	**Implementation Details**: Supports percentage-based rollouts, user targeting, and gradual feature deployment. 
-	**File**: `src/application/services/FeatureFlagService.ts` 
-	**Related Modules**: ModelService, AiService 
 
### Error Handler 
Standardized error handling across the service. 
-	**Purpose**: Consistent error responses and proper error categorization 
-	**Implementation Details**: Implements error classification, structured error responses, and error logging. 
-	**File**: `src/error-handler.ts` 
-	**Related Modules**: All controllers and services 
 
## Configurable Options 
 
### Environment Variables
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### AI Provider Keys 
-	**OPENAI_API_KEY** - OpenAI API key for AI services 
-	**ANTHROPIC_API_KEY** - Anthropic API key for AI services 
-	**COHERE_API_KEY** - Cohere API key for AI services 
 
#### Vector Database Configuration 
-	**PINECONE_API_KEY** - Pinecone vector database API key 
-	**PINECONE_ENVIRONMENT** - Pinecone environment 
-	**PINECONE_INDEX** - Pinecone index name 
-	**WEAVIATE_HOST** - Weaviate database host (default: "localhost:8080") 
-	**WEAVIATE_SCHEME** - Weaviate connection scheme (default: "http") 
 
#### Messaging Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (default: "localhost:9092") 
 
#### Database Configuration 
-	**POSTGRES_HOST** - PostgreSQL database host (default: "localhost") 
-	**POSTGRES_PORT** - PostgreSQL database port (default: 5432) 
-	**POSTGRES_DATABASE** - PostgreSQL database name (default: "ai_gateway") 
-	**POSTGRES_USER** - PostgreSQL database user (default: "postgres") 
-	**POSTGRES_PASSWORD** - PostgreSQL database password (default: "postgres") 
 
#### Cache Configuration 
-	**REDIS_HOST** - Redis cache host (default: "localhost") 
-	**REDIS_PORT** - Redis cache port (default: 6379) 
 
# Auth Service 
 
The Auth Service is responsible for user authentication, authorization, and identity management in the Nexliox platform. It provides secure user registration, login, session management, and compliance with data protection regulations. 
 
## API Endpoints 
 
### Authentication Endpoints 
 
#### POST /auth/signup 
User registration endpoint for creating new accounts. 
-	**Purpose**: Allows new users to register with the platform using phone number and password. 
-	**Implementation Details**: Validates phone number uniqueness, securely hashes passwords using Argon2, implements rate limiting to prevent abuse, and creates audit logs for compliance. Supports optional email and username fields. 
-	**Request Body**: `{ "phone": "string", "password": "string", "email": "string (optional)", 
"username": "string (optional)" }` 
-	**Response**: `{ "user": { "id": "string", "phone": "string", "email": "string", "username": "string", "createdAt": "date" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, RateLimitService 
 
#### POST /auth/request-otp 
Request a one-time password (OTP) for phone verification. 
-	**Purpose**: Sends an OTP code to a user's phone number for verification purposes. - **Implementation Details**: Integrates with Twilio for SMS delivery, implements rate limiting to prevent spam, and stores OTP requests with expiration times. OTP codes are cryptographically secure and time-limited. - **Request Body**: `{ "phone": "string" }` 
-	**Response**: `{ "otpRequest": { "id": "string", "phone": "string", "expiresAt": "date" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OTPService, Twilio, RateLimitService 
 
#### POST /auth/verify-otp 
Verify a one-time password (OTP) code. 
-	**Purpose**: Validates an OTP code sent to a user's phone number. 
-	**Implementation Details**: Checks OTP validity against stored codes, marks verified requests, and implements anti-brute-force measures. Expired or invalid codes are rejected with appropriate error messages. 
-	**Request Body**: `{ "phone": "string", "code": "string" }` 
-	**Response**: `{ "verified": true }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OTPService 
 
#### POST /auth/login 
Authenticate a user with phone number and password. 
-	**Purpose**: Authenticates users and generates access and refresh tokens for session management. 
 
-	**Implementation Details**: Validates credentials against securely hashed passwords, implements account lockout after failed attempts, generates JWT tokens with appropriate claims, and creates session records. Integrates with security services for anomaly detection. 
-	**Request Body**: `{ "phone": "string", "password": "string" }` 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string", "user": { "id": "string", 
"phone": "string", "email": "string", "username": "string" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, TokenService, SecurityService 
 
#### POST /auth/token/refresh 
Refresh an access token using a refresh token. 
-	**Purpose**: Obtain a new access token without requiring re-authentication. - **Implementation Details**: Validates refresh token signatures and expiration, rotates refresh tokens for security, and maintains session continuity. Implements token blacklisting to prevent replay attacks. 
-	**Request Body**: `{ "refreshToken": "string" }` 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: TokenService, RefreshTokenRepository 
 
#### POST /auth/logout 
Terminate a user session. 
-	**Purpose**: Invalidate a user's session and associated tokens. 
-	**Implementation Details**: Revokes refresh tokens, terminates active sessions, and updates audit logs. Optionally targets specific sessions by ID. - **Request Body**: `{ "sessionId": "string (optional)" }` 
-	**Response**: `{ "message": "Logged out successfully" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: AuthService, SessionRepository 
 
#### GET /auth/sessions 
Retrieve active user sessions. 
-	**Purpose**: List all active sessions for the authenticated user. 
-	**Implementation Details**: Requires valid authentication token, retrieves session information from database, and returns session metadata including creation time, IP address, and device information. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "sessions": [{ "id": "string", "userId": "string", "createdAt": "date", 
"lastActiveAt": "date", "ipAddress": "string", "userAgent": "string" }] }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
**Dependencies**: AuthService, SessionRepository 
 
#### GET /auth/oauth/callback Handle OAuth provider callbacks. 
-	**Purpose**: Process authentication responses from external OAuth providers (Google, Facebook). 
-	**Implementation Details**: Validates OAuth provider responses, exchanges authorization codes for access tokens, retrieves user information, and creates or links user accounts. Implements state parameter validation for CSRF protection. 
-	**Query Parameters**: `provider` (string), `code` (string), `redirect_uri` (string), `state` (string, optional) 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string", "user": { "id": "string", "email": "string", "name": "string" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OAuth providers (Google, Facebook), UserService, TokenService 
 
### Password Management Endpoints 
 
#### POST /auth/password/reset-request Request a password reset. 
-	**Purpose**: Initiate the password reset process by sending a reset link to the user's email. 
-	**Implementation Details**: Validates email existence (without revealing account status for security), generates secure reset tokens with expiration, and sends reset emails. Implements rate limiting to prevent abuse. 
-	**Request Body**: `{ "email": "string" }` 
-	**Response**: `{ "message": "Password reset email sent" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, TokenService 
 
#### POST /auth/password/reset 
Confirm password reset with a new password. 
-	**Purpose**: Set a new password using a valid reset token. 
-	**Implementation Details**: Validates reset token authenticity and expiration, securely hashes the new password, invalidates the reset token, and updates the user record. 
Implements password strength validation. 
-	**Request Body**: `{ "token": "string", "newPassword": "string" }` 
-	**Response**: `{ "message": "Password reset successfully" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, TokenService 
 
### Compliance Endpoints 
 
#### GET /dsr/export 
Export user data for Data Subject Rights compliance. 
-	**Purpose**: Provide users with copies of their personal data as required by GDPR and other privacy regulations. 
-	**Implementation Details**: Authenticates requests, collects user data from various sources, formats data in standard export formats, and initiates export delivery. Implements audit logging for compliance tracking. 
-	**Query Parameters**: `userId` (string, required) 
-	**Response**: `{ "success": true, "data": [{ "service": "string", "data": "object" }], 
"message": "Data export initiated. You will receive an email when ready." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: DSR service integration 
 
#### POST /dsr/delete 
Request deletion of user data (Right to be Forgotten). 
-	**Purpose**: Allow users to request deletion of their personal data as mandated by privacy regulations. 
-	**Implementation Details**: Validates user identity, initiates data deletion workflows across services, schedules permanent deletion, and provides status updates. Implements soft deletion with retention periods for legal compliance. 
-	**Request Body**: `{ "userId": "string" }` 
-	**Response**: `{ "success": true, "message": "Data deletion request submitted. This process may take up to 30 days." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: DSR service integration 
 
#### POST /dsr/anonymize 
Request anonymization of user data. 
-	**Purpose**: Anonymize user data while preserving utility for analytics and research. - **Implementation Details**: Applies advanced anonymization techniques including data obfuscation, generalization, and pseudonymization. Maintains referential integrity while removing personal identifiers. 
-	**Request Body**: `{ "userId": "string" }` 
-	**Response**: `{ "success": true, "message": "Data anonymization request submitted." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: DSR service integration 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
**Purpose**: Monitor service availability and basic functionality. 
-	**Implementation Details**: Performs lightweight checks without heavy dependencies, returns service status and uptime information, and includes database and Redis connectivity status. 
-	**Response**: `{ "status": "ok", "service": "auth", "timestamp": "date", "uptime": 
"number", "database": { "status": "string" }, "redis": { "status": "string" } }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /health/liveness 
Liveness probe for Kubernetes. 
-	**Purpose**: Indicate if the application process is alive. 
-	**Implementation Details**: Simple endpoint that confirms the application is running without performing extensive checks. 
-	**Response**: `{ "status": "alive", "service": "auth", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /health/readiness 
Readiness probe for Kubernetes. 
-	**Purpose**: Indicate if the application is ready to serve requests. 
-	**Implementation Details**: Performs comprehensive checks of critical dependencies including database, Redis, and Vault connectivity. 
-	**Response**: `{ "status": "ready", "service": "auth", "timestamp": "date", "dependencies": 
{ "database": "string", "redis": "string", "vault": "string" } }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Implementation Details**: Provides detailed metrics on request rates, error rates, latency, and business KPIs. Integrates with OpenTelemetry for distributed tracing. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Session Cleanup Worker 
Periodically cleans up expired sessions and refresh tokens. 
-	**Purpose**: Maintain system performance by removing stale authentication data. - **Implementation Details**: Runs at regular intervals to identify and delete expired sessions and refresh tokens. Implements efficient database queries to minimize impact on performance. 
-	**Schedule**: Every 5 minutes 
 
-	**File**: `src/background-jobs/SessionCleanupWorker.ts` 
-	**Dependencies**: AuthService, SessionRepository, RefreshTokenRepository 
 
### OTP Expiry Sweeper 
Removes expired OTP requests from the system. 
-	**Purpose**: Free up database space by removing expired one-time password requests. - **Implementation Details**: Scans OTP requests table for expired entries and deletes them. Implements batch deletion to handle large volumes efficiently. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/OTPExpirySweeper.ts` 
-	**Dependencies**: AuthService, OTPRequestRepository 
 
### Data Retention Enforcement Job 
Enforces data retention policies for compliance. 
-	**Purpose**: Automatically delete or anonymize data according to regulatory requirements. 
-	**Implementation Details**: Implements configurable retention periods for different data types, applies appropriate deletion or anonymization techniques, and maintains audit logs of retention actions. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/DataRetentionEnforcementJob.ts` 
-	**Dependencies**: DataRetentionAdapter, various repositories 
 
### Failed Login Summarizer 
Analyzes failed login attempts for security insights. 
-	**Purpose**: Detect brute force attacks and suspicious login patterns. 
-	**Implementation Details**: Aggregates failed login data, identifies attack patterns, generates security alerts, and updates threat intelligence. Implements machine learning algorithms for anomaly detection. 
-	**Schedule**: Hourly 
-	**File**: `src/background-jobs/FailedLoginSummarizer.ts` 
-	**Dependencies**: FailedLoginRepository, SecurityService 
 
### Device Contact Deduper 
Identifies and merges duplicate device contacts. 
-	**Purpose**: Maintain clean device contact data for better user experience. - **Implementation Details**: Uses fuzzy matching algorithms to identify potential duplicates, applies merging rules to consolidate contact information, and updates user contact lists accordingly. 
**Schedule**: Daily 
**File**: `src/background-jobs/DeviceContactDeduper.ts` 
**Dependencies**: DeviceContactRepository 
 
### Key Rotation Reconciler 
Manages cryptographic key rotation for security. 
-	**Purpose**: Ensure cryptographic keys are rotated regularly to maintain security. - **Implementation Details**: Tracks key expiration dates, generates new keys, updates key references in data, and retires old keys according to security policies. 
-	**Schedule**: Weekly 
-	**File**: `src/background-jobs/KeyRotationReconciler.ts` 
-	**Dependencies**: CryptoService 
 
### Refresh Token Reconciler 
Maintains refresh token integrity and security. 
-	**Purpose**: Ensure refresh tokens are properly managed and secured. 
-	**Implementation Details**: Identifies orphaned refresh tokens, validates token chains, and implements security measures such as token rotation and blacklisting. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/RefreshTokenReconciler.ts` 
-	**Dependencies**: RefreshTokenRepository 
 
### Audit Log Cleanup Worker 
Removes old audit logs according to retention policies. 
-	**Purpose**: Maintain audit log storage within defined limits while meeting compliance requirements. 
-	**Implementation Details**: Deletes audit logs older than configured retention period, implements safe deletion with transaction support, and maintains cleanup audit trails. - **Schedule**: Daily 
-	**File**: `src/background-jobs/AuditLogCleanupWorker.ts` 
-	**Dependencies**: AuditLogRepository 
 
## Integrations 
 
### Authentication Providers 
 
#### Phone/SMS Authentication 
Native phone number authentication with OTP verification. 
-	**Purpose**: Primary authentication method for mobile-first platform 
-	**Features**: Secure password hashing with Argon2, rate limiting, SMS delivery via Twilio 
-	**File**: Various authentication services 
-	**Configuration**: Twilio credentials, OTP settings 
 
#### OAuth Providers
Integration with external authentication providers. 
-	**Supported Providers**: Google, Facebook 
-	**Purpose**: Allow users to authenticate with existing accounts 
-	**Features**: OAuth 2.0 implementation, state parameter validation, account linking 
-	**File**: OAuth provider services 
-	**Configuration**: Client IDs and secrets for each provider 
 
### Database 
 
#### PostgreSQL 
Primary relational database for user data and authentication records. 
-	**Purpose**: Persistent storage for user accounts, sessions, tokens, and audit logs 
-	**Features**: ACID transactions, connection pooling, JSON support 
-	**File**: `src/infrastructure/database/DatabaseConnection.ts` 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for rate limiting and session data. 
-	**Purpose**: Improve performance for rate limiting and temporary data storage 
-	**Features**: Key-value storage, TTL expiration, atomic operations 
-	**File**: `src/infrastructure/services/RedisRateLimitService.ts` 
-	**Configuration**: Redis connection parameters 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming for authentication events and audit logging. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Security Services 
 
#### HashiCorp Vault 
Secrets management for sensitive configuration data. 
-	**Purpose**: Secure storage and retrieval of secrets such as API keys and encryption keys **Features**: Dynamic secrets, encryption as a service, audit logging 
**File**: `src/config/secrets.ts` 
**Configuration**: Vault address and authentication parameters 
 
#### AI Gateway 
Integration with AI services for security analysis.
-	**Purpose**: Enhance security with AI-powered threat detection and anomaly analysis 
-	**Features**: Content moderation, behavioral analysis, fraud detection 
-	**File**: `src/infrastructure/services/AIGatewayClient.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/infrastructure/observability/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Password Service 
Secure password handling and validation. 
-	**Purpose**: Ensure strong password security throughout the authentication system - **Implementation Details**: Uses Argon2 for password hashing, implements password strength validation, and provides secure password comparison - **File**: `src/infrastructure/services/PasswordServiceImpl.ts` 
-	**Related Modules**: AuthService, UserController 
 
### Token Service 
JWT token generation and validation. 
-	**Purpose**: Manage authentication tokens for secure session handling 
-	**Implementation Details**: Generates signed JWT tokens with appropriate claims, validates token signatures and expiration, and manages key rotation 
**File**: `src/infrastructure/services/TokenServiceImpl.ts` 
**Related Modules**: AuthService, AuthController 
 
### OTP Service 
One-time password generation and management. 
-	**Purpose**: Provide secure second-factor authentication 
-	**Implementation Details**: Generates cryptographically secure OTP codes, manages expiration and validation, and integrates with SMS providers 
-	**File**: `src/infrastructure/services/OTPServiceImpl.ts` 
-	**Related Modules**: AuthService, AuthController 
 
### Security Service 
Advanced security features and threat detection. 
-	**Purpose**: Protect against various security threats and attacks 
-	**Implementation Details**: Implements rate limiting, anomaly detection, account lockout mechanisms, and integration with AI security services - **File**: `src/infrastructure/services/SecurityServiceImpl.ts` 
-	**Related Modules**: AuthService, AuthController 
 
### Rate Limit Service 
Request rate limiting to prevent abuse. 
-	**Purpose**: Protect services from denial-of-service attacks and excessive usage - **Implementation Details**: Implements sliding window rate limiting with Redis backend, configurable limits per endpoint, and IP-based tracking - **File**: `src/infrastructure/services/RedisRateLimitService.ts` 
-	**Related Modules**: AuthController, SecurityService 
 
### Crypto Service 
Cryptographic operations for data protection. 
-	**Purpose**: Provide encryption and decryption services for sensitive data 
-	**Implementation Details**: Uses AES encryption for data at rest, manages encryption keys through Vault, and provides secure key rotation - **File**: `src/infrastructure/services/AESCryptoService.ts` 
-	**Related Modules**: Various services requiring data encryption 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
**HOST** - Server host (default: "0.0.0.0") 
**LOG_LEVEL** - Logging level (default: "info") 
**NEXLIOX_AUTH_CORS_ORIGIN** - Allowed CORS origins (comma-separated) 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**NEXLIOX_AUTH_REDIS_URL** - Redis connection URL (default: "redis://localhost:6379") 
-	**NEXLIOX_AUTH_REDIS_PASSWORD_REF** - Reference to Redis password in Vault 
 
#### OAuth Configuration 
-	**GOOGLE_OAUTH_CLIENT_ID** - Google OAuth client ID 
-	**NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF** - Reference to Google client secret in Vault 
-	**FACEBOOK_OAUTH_CLIENT_ID** - Facebook OAuth client ID 
-	**NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF** - Reference to Facebook client secret in Vault 
 
#### Security Configuration 
-	**JWT_PRIVATE_KEY_REF** - Reference to JWT private key in Vault 
-	**JWT_PUBLIC_KEY_REF** - Reference to JWT public key in Vault 
-	**ENCRYPTION_KEY_REF** - Reference to encryption key in Vault 
 
#### External Service Configuration 
-	**TWILIO_ACCOUNT_SID** - Twilio account SID 
-	**TWILIO_AUTH_TOKEN_REF** - Reference to Twilio auth token in Vault 
-	**NEXLIOX_AUTH_AI_GATEWAY_URL** - AI Gateway service URL 
-	**NEXLIOX_AUTH_AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### Kafka Configuration 
-	**NEXLIOX_AUTH_KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**NEXLIOX_AUTH_KAFKA_USERNAME_REF** - Reference to Kafka username in Vault 
-	**NEXLIOX_AUTH_KAFKA_PASSWORD_REF** - Reference to Kafka password in Vault 
 
#### Vault Configuration 
-	**VAULT_ADDR** - HashiCorp Vault address 
-	**VAULT_TOKEN_REF** - Reference to Vault token in Vault 
 
# Chat & Calls Service 
 
 
The Chat & Calls Service provides real-time communication capabilities for the Nexliox platform, supporting 1:1 and group messaging, persistent history, ephemeral messages, typing/read receipts, WebRTC signaling for voice/video calls, optional client-managed E2EE, multi-device sync, offline delivery, and push notifications. 
 
## API Endpoints 
 
### Chat Endpoints 
 
#### POST /conversations Create a new conversation. 
-	**Purpose**: Initialize a new chat conversation between users. 
-	**Implementation Details**: Supports both direct (1:1) and group conversations. Implements access controls and validates participant permissions. Optionally enables end-to-end encryption with client-managed keys. 
-	**Request Body**: `{ "creatorId": "string", "type": "direct|group", "title": "string 
(optional)", "meta": "object (optional)", "e2eeEnabled": "boolean (optional)", "e2eePublicKey": 
"string (optional)", "e2eeKeySignature": "string (optional)" }` 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object", "e2eeEnabled": "boolean" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:id Get conversation by ID. 
-	**Purpose**: Retrieve details of a specific conversation. 
-	**Implementation Details**: Requires membership in the conversation for access. 
Returns conversation metadata, participant list, and recent message previews. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object", "participants": [{ "userId": "string", 
"role": "string", "joinedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /conversations/:id Update conversation details. 
-	**Purpose**: Modify conversation metadata such as title or custom properties. - **Implementation Details**: Allows updating conversation title and metadata. Requires membership in the conversation. 
**Authentication**: Bearer token required 
**Authorization**: Conversation membership required 
**Request Body**: `{ "title": "string (optional)", "meta": "object (optional)" }` 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /conversations/:id 
Delete a conversation (admin only). 
-	**Purpose**: Permanently remove a conversation and all associated data. 
-	**Implementation Details**: Administrator-only endpoint that permanently deletes conversation data including messages, attachments, and metadata. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "Conversation deleted successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### POST /conversations/:id/members Add member to conversation. 
-	**Purpose**: Invite a user to join an existing conversation. 
-	**Implementation Details**: Adds a user to a conversation with a specified role. Requires existing membership in the conversation. - **Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "userId": "string", "role": "member|admin|moderator (optional)" }` - **Response**: `{ "conversationId": "string", "userId": "string", "role": "string", "joinedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /conversations/:id/members/:userId Remove member from conversation. 
-	**Purpose**: Remove a user from a conversation. 
-	**Implementation Details**: Removes a user from a conversation. Requires existing membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "message": "Member removed successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /conversations/:id/members/:userId/role Update member role in conversation. 
-	**Purpose**: Change a user's role within a conversation. 
-	**Implementation Details**: Updates a user's role in a conversation (member, admin, moderator). Requires existing membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "role": "member|admin|moderator" }` 
-	**Response**: `{ "conversationId": "string", "userId": "string", "role": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:id/members Get conversation members. 
-	**Purpose**: Retrieve the list of members in a conversation. 
-	**Implementation Details**: Returns all members of a conversation with their roles and join dates. Requires membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "members": [{ "userId": "string", "role": "string", "joinedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### POST /messages Send a message. 
-	**Purpose**: Send a new message to a conversation. 
-	**Implementation Details**: Creates a new message in a conversation with support for various content types (text, image, video, file, system). Implements rate limiting and content validation. Supports optional metadata. - **Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "content": "string", "type": 
"text|image|video|file|system (optional)", "metadata": "object (optional)" }` 
-	**Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": 
"string", "type": "string", "metadata": "object", "createdAt": "date", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:conversationId/messages Get messages from a conversation. 
 
**Purpose**: Retrieve messages from a conversation with pagination. 
**Implementation Details**: Returns messages from a conversation in chronological order with pagination support. Requires membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": 
"string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /search/messages 
Search messages across conversations. 
-	**Purpose**: Search for messages containing specific text across all accessible conversations. 
-	**Implementation Details**: Performs full-text search on message content with pagination. Results are filtered by conversation access permissions. 
-	**Authentication**: Bearer token required 
-	**Query Parameters**: `q` (string, required), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": 
"string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /messages/:messageId Delete a message (admin only). 
-	**Purpose**: Remove a message from a conversation. 
-	**Implementation Details**: Administrator-only endpoint that permanently deletes a message. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "Message deleted successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /messages/:messageId/status Update message status. 
**Purpose**: Update the delivery or read status of a message. 
**Implementation Details**: Updates message status indicators such as "sent", "delivered", or "read". Used for read receipts and delivery confirmations. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "status": "sent|delivered|read" }` 
-	**Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService 
 
#### GET /messages/:messageId/status/:userId Get message status for a specific user. 
-	**Purpose**: Retrieve the status of a message for a specific recipient. 
-	**Implementation Details**: Returns the delivery or read status of a message for a particular user. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService 
 
#### POST /messages/ephemeral Send an ephemeral message. 
-	**Purpose**: Send a message that automatically expires after a specified time. 
-	**Implementation Details**: Creates a message that will be automatically deleted after a time-to-live (TTL) period. Supports various content types with configurable expiration. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "content": "string", "contentType": 
"text|image|video|audio|file|system (optional)", "ttl": "number (seconds, 1-86400)" }` - **Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": 
"string", "contentType": "string", "ttl": "number", "expiresAt": "date", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, EphemeralMessageService, RBAC middleware 
 
#### POST /messages/expire-sweep 
Trigger message expiration sweep (admin only). 
-	**Purpose**: Manually trigger cleanup of expired ephemeral messages. 
-	**Implementation Details**: Administrator-only endpoint that forces immediate cleanup of expired ephemeral messages and attachments. 
-	**Authentication**: Bearer token required 
**Authorization**: Admin or Super Admin role required 
**Request Body**: `{ "maxAge": "number (seconds, optional)" }` 
**Response**: `{ "message": "Expiration sweep completed", "deletedCount": "number" }` 
**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
### Call Endpoints 
 
#### POST /calls Start a new call. 
-	**Purpose**: Initiate a voice or video call within a conversation. 
-	**Implementation Details**: Creates a new call session with specified participants. 
Generates WebRTC signaling information and notifies participants. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "initiatorId": "string", "participants": 
["string"] }` 
-	**Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### GET /calls/:id 
Get call session by ID. 
-	**Purpose**: Retrieve details of a specific call session. 
-	**Implementation Details**: Returns information about a call session including participants, status, and timing information. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date", "endedAt": "date (optional)", 
"duration": "number (optional)" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### PUT /calls/:id Update call session. 
-	**Purpose**: Modify call session information. 
-	**Implementation Details**: Updates call session details such as participant list or metadata. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
**Request Body**: `{ "participants": ["string"] (optional), "meta": "object (optional)" }` **Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### DELETE /calls/:id End call session. 
-	**Purpose**: Terminate an ongoing call session. 
-	**Implementation Details**: Marks a call session as ended, records duration, and notifies participants. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "status": "ended", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### POST /calls/:id/recording Add recording to call. 
-	**Purpose**: Associate a recording with a completed call session. 
-	**Implementation Details**: Links a recording reference to a call session for later playback. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "recordingRef": "string" }` 
-	**Response**: `{ "id": "string", "recordingRef": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### POST /calls/:id/metrics Record call quality metrics. 
-	**Purpose**: Submit quality metrics for a call session. 
-	**Implementation Details**: Records technical metrics such as packet loss, round-trip time, jitter, and bitrate for quality analysis. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "packetLoss": "number", "rtt": "number", "jitter": "number", "bitrate": "number" }` 
-	**Response**: `{ "message": "Metrics recorded successfully", "qosAction": "object (optional)" }` 
**File**: `src/presentation/controllers/CallController.ts` 
**Dependencies**: CallService, RBAC middleware 
 
 
#### GET /calls/:id/metrics Get call quality metrics. 
-	**Purpose**: Retrieve quality metrics for a call session. 
-	**Implementation Details**: Returns historical quality metrics for a call session with optional limit on results. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Query Parameters**: `limit` (number, optional) 
-	**Response**: `{ "metrics": [{ "packetLoss": "number", "rtt": "number", "jitter": "number", "bitrate": "number", "recordedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### GET /calls/:id/qos-actions Get QoS actions for a call. 
-	**Purpose**: Retrieve quality of service actions taken during a call. 
-	**Implementation Details**: Returns actions taken to maintain call quality such as bandwidth adjustments or codec changes. - **Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "actions": [{ "type": "string", "description": "string", "appliedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
### WebRTC Endpoints 
 
#### POST /webrtc/offer Create WebRTC offer. 
-	**Purpose**: Initiate WebRTC connection by creating an offer. 
-	**Implementation Details**: Generates a WebRTC offer SDP for establishing peer-to-peer connections. Used during call setup. - **Authentication**: Bearer token required 
-	**Request Body**: `{ "conversationId": "string", "sdp": "string" }` 
-	**Response**: `{ "offerId": "string", "sdp": "string" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
#### POST /webrtc/answer Create WebRTC answer. 
**Purpose**: Respond to a WebRTC offer with an answer. 
**Implementation Details**: Generates a WebRTC answer SDP in response to an offer. 
Used during call setup. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "offerId": "string", "sdp": "string" }` 
-	**Response**: `{ "answerId": "string" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
#### POST /webrtc/candidates Exchange ICE candidates. 
-	**Purpose**: Exchange ICE candidates for NAT traversal. 
-	**Implementation Details**: Facilitates exchange of ICE candidates between peers to establish direct connections. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "sessionId": "string", "candidate": "string" }` 
-	**Response**: `{ "message": "ICE candidate exchanged successfully" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
### Compliance Endpoints 
 
#### DELETE /dsr/user/:userId 
Delete user data for compliance (admin only). 
-	**Purpose**: Remove all chat and call data for a user as required by privacy regulations. - **Implementation Details**: Administrator-only endpoint that permanently deletes all messages, conversations, and call records associated with a user. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "User data deletion initiated" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /dsr/user/:userId/export 
Export user data for compliance (admin only). 
-	**Purpose**: Generate export of all chat and call data for a user as required by privacy regulations. 
-	**Implementation Details**: Administrator-only endpoint that collects all messages, conversations, and call records associated with a user for export. Formats data in standard export formats. 
**Authentication**: Bearer token required 
**Authorization**: Admin or Super Admin role required 
**Response**: `{ "message": "Data export initiated", "exportId": "string" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
### System Endpoints 
 
#### GET /version 
Get service version. 
-	**Purpose**: Retrieve the current version of the service. 
-	**Response**: `{ "version": "string" }` 
-	**File**: `src/presentation/routes.ts` 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "chat-calls", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Expiry Sweeper 
Periodically cleans up expired ephemeral messages and blobs. 
-	**Purpose**: Maintain system performance by removing expired temporary data. - **Implementation Details**: Runs at regular intervals to identify and delete expired ephemeral messages and associated media blobs. Implements efficient database queries to minimize impact on performance. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/ExpirySweeper.ts` 
-	**Dependencies**: EphemeralMessageService 
 
### Delivery Reconciler 
Reconciles message delivery statuses. 
-	**Purpose**: Ensure message delivery statuses are accurately tracked and updated. - **Implementation Details**: Periodically checks delivery acknowledgments and updates message statuses. Handles delivery failures and retries undelivered messages. 
 
**Schedule**: Configurable 
-	**File**: `src/background-jobs/DeliveryReconciler.ts` 
-	**Dependencies**: MessageStatusRepository, NotificationService 
 
### Attachment Scanner 
Scans attachments for security and compliance. 
-	**Purpose**: Ensure attachments meet security and compliance requirements. - **Implementation Details**: Scans uploaded attachments for malware, inappropriate content, and policy violations. Integrates with AI services for content analysis. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/AttachmentScanner.ts` 
-	**Dependencies**: AttachmentRepository, AiIntegrationService 
 
### Conversation Compactor 
Optimizes conversation storage. 
-	**Purpose**: Reduce storage requirements by compacting conversation data. 
-	**Implementation Details**: Archives old conversations and compresses message data to optimize storage usage while maintaining accessibility. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/ConversationCompactor.ts` 
-	**Dependencies**: ConversationRepository, MessageRepository 
 
### Presence Heartbeat 
Maintains user presence information. 
-	**Purpose**: Track user online/offline status for real-time communication. 
-	**Implementation Details**: Updates user presence status based on heartbeat signals from clients. Manages presence timeouts and status transitions. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/PresenceHeartbeat.ts` 
 
### Call Cleanup 
Cleans up ended call sessions. 
-	**Purpose**: Maintain system performance by removing completed call session data. 
-	**Implementation Details**: Periodically identifies and cleans up ended call sessions. Emits call termination events and updates call statistics. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/CallCleanup.ts` 
 
### Call Recording Processor Processes call recordings. 
**Purpose**: Handle post-call recording processing and storage. 
**Implementation Details**: Transcodes call recordings to standard formats, applies metadata, and stores recordings securely. Implements retention policies for compliance. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/CallRecordingProcessor.ts` 
-	**Dependencies**: CallSessionRepository, StorageService 
 
## Integrations 
 
### WebSocket 
Real-time communication via WebSocket connections. 
-	**Purpose**: Enable real-time messaging and presence updates 
-	**Features**: Bidirectional communication, message broadcasting, presence notifications 
-	**File**: WebSocket server implementation 
-	**Configuration**: WebSocket server parameters 
 
### Database 
 
#### PostgreSQL 
Primary relational database for chat and call data. 
-	**Purpose**: Persistent storage for conversations, messages, call sessions, and metadata 
-	**Features**: ACID transactions, connection pooling, JSON support, full-text search 
-	**File**: Database connection management 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for session data and presence information. 
-	**Purpose**: Improve performance for real-time features and temporary data storage 
-	**Features**: Key-value storage, pub/sub messaging, TTL expiration 
-	**File**: Redis client implementation 
-	**Configuration**: Redis connection parameters 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming for chat and call events. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Storage 
 
#### Cloud Storage 
Object storage for media attachments and call recordings. 
-	**Purpose**: Store media files, images, videos, and call recordings - **Features**: Scalable storage, CDN integration, encryption at rest 
-	**File**: Storage service implementation 
-	**Configuration**: Storage provider credentials 
 
### AI Services 
 
#### AI Gateway Integration 
Integration with AI services for content analysis and moderation. 
-	**Purpose**: Enhance security and user experience with AI-powered features 
-	**Features**: Content moderation, sentiment analysis, spam detection 
-	**File**: `src/application/services/AiIntegrationService.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/infrastructure/observability/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Message Service 
Core messaging functionality. 
**Purpose**: Handle message creation, retrieval, and management 
**Implementation Details**: Implements message persistence, content validation, and access controls 
-	**File**: `src/application/services/ChatService.ts` 
-	**Related Modules**: ChatController, MessageRepository 
 
### Call Service 
Voice and video call management. 
-	**Purpose**: Manage real-time voice and video communications 
-	**Implementation Details**: Handles call session lifecycle, participant management, and quality monitoring 
-	**File**: `src/application/services/CallService.ts` 
-	**Related Modules**: CallController, CallSessionRepository 
 
### Presence Service User presence tracking. 
-	**Purpose**: Track and broadcast user online/offline status 
-	**Implementation Details**: Manages presence states, heartbeat processing, and status notifications 
-	**File**: `src/application/services/PresenceService.ts` 
-	**Related Modules**: PresenceController, PresenceRepository 
 
### Ephemeral Message Service Temporary message handling. 
-	**Purpose**: Manage messages that automatically expire 
-	**Implementation Details**: Handles message TTL, expiration scheduling, and cleanup 
-	**File**: `src/application/services/EphemeralMessageService.ts` 
-	**Related Modules**: EphemeralMessageController, ExpirySweeper 
 
### WebRTC Service 
WebRTC signaling and connection management. 
-	**Purpose**: Facilitate peer-to-peer real-time communication 
-	**Implementation Details**: Manages SDP offers/answers, ICE candidate exchange, and connection state 
-	**File**: `src/application/services/WebRTCService.ts` 
-	**Related Modules**: WebRTCController 
 
### Notification Service Push notification delivery. 
-	**Purpose**: Deliver push notifications for messages and calls 
-	**Implementation Details**: Integrates with mobile push providers and handles notification routing 
-	**File**: `src/application/services/NotificationService.ts` 
 
**Related Modules**: NotificationController 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3003) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
 
#### Kafka Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### Storage Configuration 
-	**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
-	**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY** - Storage access key 
-	**STORAGE_SECRET_KEY** - Storage secret key 
 
#### AI Integration Configuration 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### WebRTC Configuration 
-	**TURN_SERVER_URL** - TURN server URL for NAT traversal 
-	**TURN_SERVER_USERNAME** - TURN server username 
-	**TURN_SERVER_CREDENTIAL** - TURN server credential 
 
#### Security Configuration 
**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Community & Live Service 
 
The Community & Live Service provides community management and live streaming capabilities for the Nexliox platform. It enables creators to build and manage communities, host live sessions, stream video content, and engage with their audience through various interactive features. 
 
## API Endpoints 
 
### Community Management Endpoints 
 
#### POST /communities Create a new community. 
-	**Purpose**: Allow users to create new communities with different access models. 
-	**Implementation Details**: Supports public, private, and premium community types. Premium communities require KYC2 verification. Implements validation for community names, descriptions, and fee structures. Integrates with user profile service to verify creator status. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "name": "string", "description": "string (optional)", "type": "public|private|premium", "joinFee": "number (optional)", "currency": "string (optional, default: USD)" }` 
-	**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", "joinFee": "number", "currency": "string", "ownerId": "string", "createdAt": "date", 
"updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, UserProfileServiceClient 
 
#### GET /communities Search for communities. 
-	**Purpose**: Discover and search for communities based on various criteria. 
-	**Implementation Details**: Supports text search, filtering by type, and pagination. Returns community metadata including member counts, recent activity, and creator information. 
-	**Query Parameters**: `q` (string, optional), `type` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "communities": [{ "id": "string", "name": "string", "description": "string", 
"type": "string", "memberCount": "number", "creator": { "id": "string", "username": "string" 
} }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id Get community details. 
-	**Purpose**: Retrieve detailed information about a specific community. 
-	**Implementation Details**: Returns comprehensive community information including description, member count, creator details, and recent posts. Requires membership for private communities. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", 
"joinFee": "number", "currency": "string", "ownerId": "string", "memberCount": "number", 
"createdAt": "date", "updatedAt": "date", "creator": { "id": "string", "username": "string" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### PATCH /communities/:id Update community details. 
-	**Purpose**: Modify community metadata and settings. 
-	**Implementation Details**: Allows community owners to update name, description, join fees, and status. Implements access control to ensure only owners can make changes. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "name": "string (optional)", "description": "string (optional)", "joinFee": "number (optional)", "currency": "string (optional)", "status": 
"active|inactive|archived (optional)" }` 
-	**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", "joinFee": "number", "currency": "string", "ownerId": "string", "status": "string", 
"updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### DELETE /communities/:id Delete a community. 
-	**Purpose**: Permanently remove a community and all associated data. - **Implementation Details**: Owner-only endpoint that permanently deletes a community, all posts, memberships, and related data. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Response**: `{ "message": "Community deleted successfully" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService 
 
### Membership Endpoints 
 
#### POST /communities/:id/join Join a community. 
-	**Purpose**: Allow users to become members of a community. 
-	**Implementation Details**: Handles joining public communities directly, requesting access to private communities, and purchasing memberships for premium communities. 
Processes payments for premium communities. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "paymentMethodId": "string (optional, for premium communities)" 
}` 
-	**Response**: `{ "membershipId": "string", "userId": "string", "communityId": "string", 
"joinedAt": "date", "expiresAt": "date (optional, for premium communities)" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/leave Leave a community. 
-	**Purpose**: Allow users to leave a community they're a member of. 
-	**Implementation Details**: Removes user membership from a community. For premium communities, handles refund policies according to business rules. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Successfully left community" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/members Get community members. 
-	**Purpose**: Retrieve the list of members in a community. 
-	**Implementation Details**: Returns paginated list of community members with user profiles. Supports filtering by role and search by username. 
-	**Authentication**: Bearer token required 
-	**Query Parameters**: `role` (string, optional), `q` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "members": [{ "id": "string", "userId": "string", "username": "string", 
"role": "string", "joinedAt": "date" }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
 
#### POST /communities/:id/convert-to-premium Convert community to premium. 
-	**Purpose**: Upgrade a community to premium status with paid membership. - **Implementation Details**: Allows community owners to convert their community to premium with specified join fees. Implements validation for fee amounts and currency. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "joinFee": "number", "currency": "string (optional, default: USD)" }` 
-	**Response**: `{ "id": "string", "name": "string", "type": "premium", "joinFee": "number", 
"currency": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/purchase-membership Purchase premium membership. 
-	**Purpose**: Allow users to purchase membership to a premium community. - **Implementation Details**: Processes payments for premium community memberships. Integrates with payment services and handles subscription management. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "paymentMethodId": "string" }` 
-	**Response**: `{ "membershipId": "string", "userId": "string", "communityId": "string", "joinedAt": "date", "expiresAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Live Session Endpoints 
 
#### POST /communities/:id/live/start Start a live session. 
-	**Purpose**: Begin a live streaming session in a community. 
-	**Implementation Details**: Initializes a live session with streaming capabilities. Integrates with video service for stream provisioning and returns streaming credentials to clients. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "description": "string (optional)" }` 
-	**Response**: `{ "sessionId": "string", "streamKey": "string", "streamUrl": "string", 
"startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
#### POST /communities/:id/live/end 
End a live session. 
-	**Purpose**: Terminate an ongoing live streaming session. 
-	**Implementation Details**: Ends a live session and triggers recording archival process. 
Notifies participants and updates session metadata. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community moderator or owner required 
-	**Response**: `{ "sessionId": "string", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/video/start Start video streaming. 
-	**Purpose**: Begin video streaming in a community. 
-	**Implementation Details**: Initializes video streaming with recording capabilities. 
Integrates with video service for stream provisioning. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "description": "string (optional)" }` 
-	**Response**: `{ "streamId": "string", "streamKey": "string", "streamUrl": "string", "startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
#### POST /communities/:id/video/end End video streaming. 
-	**Purpose**: Terminate video streaming session. 
-	**Implementation Details**: Ends video streaming and triggers recording archival process. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community moderator or owner required 
-	**Response**: `{ "streamId": "string", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/live/chat Send live chat message. 
-	**Purpose**: Send a message to the live chat during a session. 
-	**Implementation Details**: Posts messages to live chat with user attribution. 
Implements rate limiting and content moderation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "message": "string" }` 
**Response**: `{ "messageId": "string", "userId": "string", "username": "string", 
"message": "string", "sentAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/live/chat Get live chat messages. 
-	**Purpose**: Retrieve messages from the live chat during a session. 
-	**Implementation Details**: Returns paginated list of live chat messages with user information. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "messages": [{ "messageId": "string", "userId": "string", "username": 
"string", "message": "string", "sentAt": "date" }], "pagination": { "limit": "number", "offset": 
"number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/live/replay Get live session replay. 
-	**Purpose**: Retrieve recorded replay of a completed live session. 
-	**Implementation Details**: Returns information about archived live session recordings. 
Integrates with video service to provide playback URLs. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "sessionId": "string", "recordingUrl": "string", "duration": "number", "recordedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
### Audio Room Endpoints 
 
#### POST /communities/:id/audio-rooms Create audio room. 
-	**Purpose**: Create a new audio room for voice conversations. 
-	**Implementation Details**: Initializes an audio room with voice conferencing capabilities. Integrates with audio service for session provisioning. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "name": "string", "description": "string (optional)", "maxParticipants": "number (optional)" }` 
-	**Response**: `{ "roomId": "string", "name": "string", "sessionId": "string", "createdAt": 
"date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/audio-rooms/:sessionId/join Join audio room. 
-	**Purpose**: Join an existing audio room session. 
-	**Implementation Details**: Adds user to an audio room session. Returns connection credentials for audio client. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "sessionId": "string", "connectionToken": "string", "joinedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/audio-rooms/:sessionId/leave Leave audio room. 
-	**Purpose**: Leave an audio room session. 
-	**Implementation Details**: Removes user from an audio room session. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "message": "Successfully left audio room" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/audio-rooms/:sessionId/participants Get audio room participants. 
-	**Purpose**: Retrieve list of participants in an audio room. 
-	**Implementation Details**: Returns current participants in an audio room with join timestamps. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "participants": [{ "userId": "string", "username": "string", "joinedAt": 
"date" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Exclusive Content Endpoints 
 
#### POST /communities/:id/exclusive-content Create exclusive content. 
 
**Purpose**: Create content that is only accessible to community members. 
**Implementation Details**: Creates exclusive posts, media, or other content. Supports various content types and access controls. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "content": "string", "contentType": 
"text|image|video", "accessLevel": "member|premium (optional)" }` 
-	**Response**: `{ "contentId": "string", "title": "string", "content": "string", "contentType": 
"string", "accessLevel": "string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/exclusive-content Get exclusive content. 
-	**Purpose**: Retrieve exclusive content for community members. 
-	**Implementation Details**: Returns paginated list of exclusive content. Filters based on user's membership level. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "content": [{ "contentId": "string", "title": "string", "content": "string", 
"contentType": "string", "accessLevel": "string", "createdAt": "date" }], "pagination": { 
"limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Analytics Endpoints 
 
#### GET /communities/:id/analytics Get community analytics. 
-	**Purpose**: Retrieve analytics data for a community. 
-	**Implementation Details**: Returns engagement metrics, growth statistics, and activity data for community owners and moderators. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "memberCount": "number", "activeMembers": "number", 
"postsLastWeek": "number", "engagementRate": "number", "liveSessions": "number", 
"revenue": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/leaderboard 
Get community leaderboard. 
-	**Purpose**: Retrieve ranking of communities by activity and engagement. 
-	**Implementation Details**: Returns ranked list of communities based on metrics like member count, activity level, and engagement. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "communities": [{ "id": "string", "name": "string", "rank": "number", 
"memberCount": "number", "activityScore": "number" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Automoderator Endpoints 
 
#### POST /communities/:id/automoderator/rules Create automoderator rule. 
-	**Purpose**: Define rules for automated content moderation. 
-	**Implementation Details**: Allows community owners to create custom moderation rules based on keywords, user behavior, or content patterns. Integrates with AI Gateway for content analysis. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "pattern": "string", "action": "warn|mute|ban", "severity": "low|medium|high" }` 
-	**Response**: `{ "ruleId": "string", "pattern": "string", "action": "string", "severity": 
"string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, AIGatewayClient 
 
#### GET /communities/:id/automoderator/rules Get automoderator rules. 
-	**Purpose**: Retrieve list of automoderator rules for a community. 
-	**Implementation Details**: Returns all automoderator rules defined for a community. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "rules": [{ "ruleId": "string", "pattern": "string", "action": "string", 
"severity": "string", "createdAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Post Flair Endpoints 
 
#### POST /communities/:id/post-flairs Create post flair. 
**Purpose**: Create a new flair tag for community posts. 
**Implementation Details**: Allows community owners to create custom flair tags with colors and icons for categorizing posts. - **Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "name": "string", "color": "string", "icon": "string (optional)" }` 
-	**Response**: `{ "flairId": "string", "name": "string", "color": "string", "icon": "string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/post-flairs Get post flairs. 
-	**Purpose**: Retrieve list of post flairs for a community. 
-	**Implementation Details**: Returns all post flair tags defined for a community. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "flairs": [{ "flairId": "string", "name": "string", "color": "string", "icon": "string", "createdAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### PATCH /communities/:id/post-flairs/:flairId Update post flair. 
-	**Purpose**: Modify an existing post flair tag. 
-	**Implementation Details**: Allows community owners to update flair name, color, or icon. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "name": "string (optional)", "color": "string (optional)", "icon": 
"string (optional)" }` 
-	**Response**: `{ "flairId": "string", "name": "string", "color": "string", "icon": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### DELETE /communities/:id/post-flairs/:flairId Delete post flair. 
-	**Purpose**: Remove a post flair tag from a community. 
-	**Implementation Details**: Deletes a flair tag and removes it from all associated posts. 
-	**Authentication**: Bearer token required 
**Authorization**: Community ownership required 
 
**Response**: `{ "message": "Post flair deleted successfully" }` 
**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Post Endpoints 
 
#### POST /communities/:id/posts Create post. 
-	**Purpose**: Create a new post in a community. 
-	**Implementation Details**: Creates a new post with text, media, or other content. 
Supports flair tagging and exclusive content flags. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "content": "string", "contentType": 
"text|image|video", "flairId": "string (optional)", "isExclusive": "boolean (optional)" }` - **Response**: `{ "postId": "string", "title": "string", "content": "string", "contentType": 
"string", "flairId": "string", "isExclusive": "boolean", "authorId": "string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/posts Get posts. 
-	**Purpose**: Retrieve posts from a community. 
-	**Implementation Details**: Returns paginated list of community posts. Supports filtering by flair and search by content. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `flairId` (string, optional), `q` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "posts": [{ "postId": "string", "title": "string", "content": "string", 
"contentType": "string", "flairId": "string", "authorId": "string", "authorName": "string", "createdAt": "date" }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/posts/exclusive Get exclusive posts. 
-	**Purpose**: Retrieve exclusive posts for premium community members. 
-	**Implementation Details**: Returns paginated list of exclusive content posts. 
-	**Authentication**: Bearer token required 
**Authorization**: Community membership required (premium for exclusive content) 
**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "posts": [{ "postId": "string", "title": "string", "content": "string", 
"contentType": "string", "authorId": "string", "authorName": "string", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### PATCH /communities/:id/posts/:postId Update post. 
-	**Purpose**: Modify an existing post. 
-	**Implementation Details**: Allows post authors to update post content, title, or flair. 
Implements access control to ensure only authors can modify their posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string (optional)", "content": "string (optional)", "flairId": 
"string (optional)", "isExclusive": "boolean (optional)" }` 
-	**Response**: `{ "postId": "string", "title": "string", "content": "string", "contentType": 
"string", "flairId": "string", "isExclusive": "boolean", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### DELETE /communities/:id/posts/:postId Delete post. 
-	**Purpose**: Remove a post from a community. 
-	**Implementation Details**: Deletes a post and all associated comments. Implements access control to ensure only authors or moderators can delete posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "message": "Post deleted successfully" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Compliance Endpoints 
 
#### GET /dsr/audit-logs 
Get audit logs for compliance. 
-	**Purpose**: Retrieve audit logs for Data Subject Rights compliance. 
-	**Implementation Details**: Returns audit logs of user activities for compliance purposes. Implements access controls for authorized personnel only. 
-	**Authentication**: Bearer token required 
**Authorization**: Admin or compliance officer role required 
**Query Parameters**: `userId` (string, optional), `startDate` (date, optional), `endDate` (date, optional) 
-	**Response**: `{ "logs": [{ "id": "string", "userId": "string", "action": "string", "resource": 
"string", "timestamp": "date" }], "pagination": { "limit": "number", "offset": "number", 
"total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /dsr/redact 
Redact user data for compliance. 
-	**Purpose**: Redact or delete user data as required by privacy regulations. - **Implementation Details**: Processes data redaction requests by removing or anonymizing user data while preserving system integrity. Implements audit logging for compliance tracking. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or compliance officer role required 
-	**Request Body**: `{ "userId": "string", "redactType": "anonymize|delete" }` 
-	**Response**: `{ "message": "User data redacted successfully", "redactId": "string" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "community-live", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Live Session Job 
Handles various live session related background tasks. 
-	**Purpose**: Manage live session archival, metrics collection, auto-refunds, and retention cleanup. 
 
**Implementation Details**: Processes ended live sessions, archives recordings, collects metrics, processes refunds for short sessions, and cleans up expired recordings. 
 
#### Live Archive Uploader 
Uploads recordings of ended live sessions. 
-	**Schedule**: Regular intervals 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
#### Community Metric Snapshot 
Collects and stores community metrics. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService 
 
#### Auto Refund Processor 
Processes automatic refunds for failed or short live sessions. 
-	**Schedule**: Regular intervals 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService 
 
#### Recording Retention Cleanup 
Deletes expired live session recordings. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
### Subscription Job 
Handles community membership subscription related background tasks. 
-	**Purpose**: Manage subscription grace periods and cleanup expired memberships. - **Implementation Details**: Extends grace periods for expiring memberships and cleans up expired memberships. 
 
#### Subscription Grace Handler 
Extends grace periods for expiring memberships. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/SubscriptionJob.ts` 
-	**Dependencies**: CommunityService 
 
#### Expired Membership Cleanup 
Cleans up expired community memberships. **Schedule**: Daily 
**File**: `src/background-jobs/SubscriptionJob.ts` 
-	**Dependencies**: CommunityService 
 
### Job Scheduler 
Coordinates execution of background jobs. 
-	**Purpose**: Schedule and run various background maintenance tasks. 
-	**Implementation Details**: Manages job scheduling, execution intervals, and error handling for all background jobs. 
-	**File**: `src/background-jobs/JobScheduler.ts` 
 
## Integrations 
 
### Video Service 
Streaming and recording management. 
-	**Purpose**: Handle live streaming, video recording, and playback 
-	**Features**: Stream provisioning, recording management, content delivery 
-	**File**: `src/infrastructure/services/VideoServiceClient.ts` 
-	**Configuration**: Video service URL and API key 
 
### User Profile Service 
User information and profile management. 
-	**Purpose**: Retrieve user profile information and verify user status 
-	**Features**: User lookup, profile retrieval, creator verification 
-	**File**: `src/infrastructure/services/UserProfileServiceClient.ts` 
-	**Configuration**: User profile service URL and API key 
 
### AI Gateway 
AI-powered content moderation and analysis. 
-	**Purpose**: Enhance community safety with AI-powered moderation 
-	**Features**: Content analysis, spam detection, inappropriate content identification 
-	**File**: `src/infrastructure/services/AIGatewayClient.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Payment Service 
Payment processing for premium communities. 
-	**Purpose**: Handle membership payments and subscription management 
-	**Features**: Payment processing, subscription management, refund handling 
-	**File**: Integrated through CommunityService 
-	**Configuration**: Payment service credentials 
 
### Database 
 
#### Cassandra 
Primary database for community and live session data. 
-	**Purpose**: Scalable storage for community data, posts, and live session metadata 
-	**Features**: High availability, linear scalability, tunable consistency 
-	**File**: Database connection management 
-	**Configuration**: Cassandra cluster addresses, keyspace 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming for community events. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/presentation/middleware/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Community Service 
Core community management functionality. 
-	**Purpose**: Handle community creation, membership management, and content moderation 
-	**Implementation Details**: Implements business logic for community operations, access controls, and data management 
`src/application/services/CommunityServiceImpl.ts` 
**Related Modules**: CommunityController, CommunityRepository 
### Live Session Service 
Live streaming and session management. 
-	**Purpose**: Manage live sessions, streaming, and recording 
-	**Implementation Details**: Handles live session lifecycle, streaming integration, and recording management 
-	**File**: Part of CommunityService 
-	**Related Modules**: CommunityController, VideoServiceClient 
 
### Audio Room Service 
Audio conferencing management. 
-	**Purpose**: Manage audio rooms and voice conversations 
-	**Implementation Details**: Handles audio room creation, participant management, and session control 
-	**File**: Part of CommunityService 
-	**Related Modules**: CommunityController 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**CASSANDRA_CONTACT_POINTS** - Cassandra cluster contact points 
-	**CASSANDRA_KEYSPACE** - Cassandra keyspace name 
-	**CASSANDRA_USERNAME** - Cassandra username 
-	**CASSANDRA_PASSWORD** - Cassandra password 
 
#### Kafka Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### External Service Configuration 
-	**VIDEO_SERVICE_URL** - Video service URL 
-	**VIDEO_SERVICE_API_KEY** - Video service API key 
-	**USER_PROFILE_SERVICE_URL** - User profile service URL 
 
**USER_PROFILE_SERVICE_API_KEY** - User profile service API key 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Content Creation Service 
 
The Content Creation Service provides tools and infrastructure for creating, managing, and organizing digital content assets, drafts, and templates within the Nexliox platform. It enables users to store media assets, save works in progress, and utilize reusable templates for consistent content creation. 
 
## API Endpoints 
 
### Asset Management Endpoints 
 
#### POST /assets Create a new asset. 
-	**Purpose**: Register a new digital asset in the system. 
-	**Implementation Details**: Stores metadata and licensing information for digital assets such as images, videos, audio files, and documents. Integrates with cloud storage services to reference actual file locations. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "storageRef": "string", "metadata": "object (optional)", "licenseInfo": 
"object (optional)" }` 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /assets/:id Get asset by ID. 
-	**Purpose**: Retrieve details of a specific asset. 
-	**Implementation Details**: Returns complete asset information including metadata, licensing details, and storage references. - **Authentication**: Bearer token required 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` `src/presentation/controllers/AssetController.ts` 
AssetService 
#### PUT /assets/:id Update an asset. 
-	**Purpose**: Modify metadata or licensing information for an asset. 
-	**Implementation Details**: Allows updating asset metadata and licensing information while preserving the original storage reference. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "metadata": "object (optional)", "licenseInfo": "object (optional)" }` 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### DELETE /assets/:id Delete an asset. 
-	**Purpose**: Remove an asset from the system. 
-	**Implementation Details**: Deletes asset metadata and licensing information from the database. Does not automatically delete files from storage services. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Asset deleted successfully" }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
### Asset Job Endpoints 
 
#### POST /asset-jobs Create an asset job. 
-	**Purpose**: Initiate background processing tasks for assets. 
-	**Implementation Details**: Creates jobs for asset processing such as format conversion, optimization, or analysis. Jobs are processed asynchronously by worker services. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "jobType": "string" }` 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "pending", 
"createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /asset-jobs/:id Get asset job by ID. 
-	**Purpose**: Retrieve details of a specific asset processing job. 
**Implementation Details**: Returns job status, progress information, and results when completed. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "string", "progress": "number", "result": "object", "createdAt": "date", "updatedAt": "date", "completedAt": "date (optional)" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /asset-jobs/pending Get pending asset jobs. 
-	**Purpose**: Retrieve list of pending asset processing jobs. 
-	**Implementation Details**: Returns jobs that are waiting to be processed. Restricted to admin and worker roles. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or worker role required 
-	**Response**: `{ "jobs": [{ "id": "string", "jobType": "string", "status": "pending", "createdAt": "date" }] }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### PUT /asset-jobs/:id Update an asset job. 
-	**Purpose**: Modify status or progress of an asset processing job. 
-	**Implementation Details**: Allows updating job status, progress percentage, and results. Used by worker services to report job progress. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "status": "string (optional)", "progress": "number (optional)", 
"result": "object (optional)" }` 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "string", "progress": 
"number", "result": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### DELETE /asset-jobs/:id Delete an asset job. 
-	**Purpose**: Remove an asset processing job from the system. 
-	**Implementation Details**: Deletes job record from the database. Does not affect associated assets or files. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Asset job deleted successfully" }` `src/presentation/controllers/AssetController.ts` 
AssetService 
### Draft Management Endpoints 
 
#### POST /drafts Create a new draft. 
-	**Purpose**: Save a work in progress for later editing. 
-	**Implementation Details**: Stores draft content with user association and version tracking. Supports rich content specifications including text, media references, and layout information. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "userId": "string", "spec": "object" }` 
-	**Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### GET /drafts/:id Get draft by ID. 
-	**Purpose**: Retrieve a specific draft for editing. 
-	**Implementation Details**: Returns complete draft content and metadata for continued editing. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### GET /drafts/user/:userId Get drafts by user ID. 
-	**Purpose**: Retrieve all drafts belonging to a specific user. 
-	**Implementation Details**: Returns paginated list of user's drafts with basic metadata. 
Supports filtering and sorting. 
-	**Authentication**: Bearer token required 
-	**Authorization**: User or admin role required 
-	**Response**: `{ "drafts": [{ "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### PUT /drafts/:id Update a draft. **Purpose**: Modify content of an existing draft. 
-	**Implementation Details**: Updates draft content and increments version number. 
Implements optimistic locking to prevent concurrent modification conflicts. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "spec": "object (optional)", "version": "number (optional)" }` - **Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### DELETE /drafts/:id Delete a draft. 
-	**Purpose**: Remove a draft from the system. 
-	**Implementation Details**: Permanently deletes a draft and all associated content. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Draft deleted successfully" }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### POST /drafts/cleanup-expired Cleanup expired drafts. 
-	**Purpose**: Remove old drafts that have exceeded their retention period. 
-	**Implementation Details**: Deletes drafts that have not been modified for a specified period. Administrative endpoint for maintenance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin role required 
-	**Response**: `{ "message": "Cleaned up X expired drafts", "deletedCount": "number" }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
### Template Management Endpoints 
 
#### POST /templates Create a new template. 
-	**Purpose**: Save content as a reusable template. 
-	**Implementation Details**: Stores template content with ownership and sharing settings. Templates can be marked as public for community use. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "ownerId": "string", "metadata": "object (optional)" }` 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` `src/presentation/controllers/TemplateController.ts` 
TemplateService 
#### GET /templates/:id Get template by ID. 
-	**Purpose**: Retrieve a specific template for use. 
-	**Implementation Details**: Returns complete template content and metadata for instantiation in new content. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### GET /templates/user/:ownerId Get templates by owner ID. 
-	**Purpose**: Retrieve all templates owned by a specific user. 
-	**Implementation Details**: Returns list of user's templates with metadata. Supports filtering by public/private status. 
-	**Authentication**: Bearer token required 
-	**Authorization**: User or admin role required 
-	**Response**: `{ "templates": [{ "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### GET /templates/public Get public templates. 
-	**Purpose**: Retrieve publicly available templates for community use. 
-	**Implementation Details**: Returns list of public templates sorted by popularity or recency. 
-	**Response**: `{ "templates": [{ "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### PUT /templates/:id Update a template. 
-	**Purpose**: Modify template metadata or sharing settings. 
-	**Implementation Details**: Allows updating template metadata and changing public/private status. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "public": "boolean (optional)", "metadata": "object (optional)" }` 
 
**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### DELETE /templates/:id Delete a template. 
-	**Purpose**: Remove a template from the system. 
-	**Implementation Details**: Permanently deletes a template and all associated metadata. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Template deleted successfully" }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### POST /templates/:id/increment-usage Increment template usage count. 
-	**Purpose**: Track template popularity and usage statistics. 
-	**Implementation Details**: Increments the usage counter for a template when it's instantiated in new content. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "content-creation", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Integrations 
 
### Storage Services 
Cloud storage integration for asset files. 
-	**Purpose**: Store and retrieve digital asset files 
-	**Features**: Multiple storage provider support, secure access controls, CDN integration 
-	**File**: Integrated through AssetService 
-	**Configuration**: Storage provider credentials and endpoints 
 
### Database 
 
#### PostgreSQL 
Primary relational database for content metadata. 
-	**Purpose**: Persistent storage for assets, drafts, templates, and job metadata 
-	**Features**: ACID transactions, connection pooling, JSON support 
-	**File**: Database connection management 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for frequently accessed content. 
-	**Purpose**: Improve performance for template retrieval and draft access 
-	**Features**: Key-value storage, TTL expiration, pub/sub messaging 
-	**File**: Cache service implementation 
-	**Configuration**: Redis connection parameters 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: Metrics collection implementation 
-	**Endpoint**: `/metrics` 
## Utilities 
 
### Asset Service 
Digital asset management functionality. 
-	**Purpose**: Handle asset registration, metadata management, and job coordination 
-	**Implementation Details**: Implements business logic for asset lifecycle management 
-	**File**: `src/application/services/AssetService.ts` 
-	**Related Modules**: AssetController, AssetRepository 
 
### Draft Service 
Content draft management functionality. 
-	**Purpose**: Handle draft creation, retrieval, updating, and cleanup 
-	**Implementation Details**: Implements version control and expiration management for drafts 
-	**File**: `src/application/services/DraftService.ts` 
-	**Related Modules**: DraftController, DraftRepository 
 
### Template Service 
Content template management functionality. 
-	**Purpose**: Handle template creation, sharing, and usage tracking 
-	**Implementation Details**: Implements template discovery and popularity metrics 
-	**File**: `src/application/services/TemplateService.ts` 
-	**Related Modules**: TemplateController, TemplateRepository 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
#### Storage Configuration 
-	**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
-	**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY_ID** - Storage access key ID 
-	**STORAGE_SECRET_ACCESS_KEY** - Storage secret access key 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Creator Studio & Analytics Service 
 
## Overview 
The Creator Studio & Analytics Service manages creator profiles, content scheduling, analytics dashboards, and payout processing for the Nexliox platform. It provides APIs for creator management, content scheduling workflows, analytics reporting, and automated payout processing. 
 
## API Endpoints 
 
### Creator Management 
-	`GET /creators/:id` - Retrieve a creator's profile information 
-	`POST /creators` - Create a new creator profile 
 
### Creator Dashboard & Analytics 
-	`GET /creators/:id/dashboard` - Retrieve a creator's dashboard with key metrics 
-	`GET /analytics?creatorId=:id&metric=:metric&range=:range` - Retrieve analytics data for a creator 
 
### Content Scheduling 
-	`POST /schedules` - Create a new content schedule 
-	`POST /content/:id/claim` - Claim content for a creator 
 
### Payout Processing 
-	`GET /creators/:id/payouts` - Retrieve all payout requests for a creator 
-	`POST /payouts` - Initiate a new payout request 
 
## Background Jobs 
 
### PayoutProcessorJob 
Processes pending payout requests by communicating with the payments orchestration service. Updates payout statuses upon completion or failure. 
 
### RevenueVerificationJob 
Verifies creator revenue by checking views, conversions, and refund window expirations. Updates revenue status for creators with pending verification. 
 
### ScheduledPostExecutorJob 
Executes scheduled posts that are due to be published. Communicates with the social feed service to publish content and updates schedule statuses. 
 
### SnapshotExporterJob 
Exports creator data snapshots to CSV files and uploads them to BigQuery or other data warehouses for analytical purposes. 
 
## Integrations 
 
### Internal Services 
-	**Payments Orchestration Service** - Processes actual financial transactions for creator payouts 
-	**Social Feed Service** - Publishes scheduled content on behalf of creators 
-	**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
-	**Kafka** - Event streaming for real-time analytics and notifications 
-	**PostgreSQL** - Primary database for storing creator, schedule, and payout data 
-	**Redis** - Caching layer for improved performance 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses 
-	**@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**uuid** - UUID generation for unique identifiers 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payments orchestration service 
-	`SOCIAL_FEED_SERVICE_URL` - Base URL for the social feed service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle analytics processing on/off for maintenance periods 
 
## Domain Models 
 
### Creator 
Represents a content creator with attributes like user ID, tier level, and KYC status. 
 
### Schedule 
Manages content scheduling with post specifications, scheduled times, and status tracking. 
 
### PayoutRequest 
Handles payout requests with amounts, currencies, and processing status. 
 
### CreatorEvent 
Tracks various events in a creator's lifecycle for analytics purposes. 
 
# E-Commerce Service 
 
## Overview 
The E-Commerce Service manages the complete online shopping experience for the Nexliox platform, including product catalogs, order processing, seller management, and dispute resolution. It handles the full lifecycle of e-commerce transactions from product listing to order fulfillment and post-purchase support. 
 
## API Endpoints 
 
### Product Management 
-	`POST /catalog/products` - Create a new product listing 
-	`GET /catalog/products/:id` - Retrieve product details by ID 
-	`PATCH /catalog/products/:id` - Update product information 
-	`DELETE /catalog/products/:id` - Remove a product from the catalog 
-	`GET /catalog/search?q=:query` - Search products by keyword 
 
### Order Processing 
-	`POST /orders/checkout` - Create a new order (checkout) 
-	`POST /orders/:id/confirm` - Confirm an order (after payment) 
-	`POST /orders/:id/cancel` - Cancel an order 
-	`POST /orders/:id/ship` - Mark order as shipped 
-	`POST /orders/:id/deliver` - Mark order as delivered 
-	`GET /orders/:id` - Retrieve order details by ID 
-	`GET /orders/user/:userId` - Retrieve orders for a specific user 
-	`GET /seller/:sellerId/orders` - Retrieve orders for a specific seller 
 
### Seller Management 
-	`POST /sellers` - Create a new seller profile 
-	`GET /sellers/:id` - Retrieve seller profile by ID 
-	`PATCH /sellers/:id` - Update seller profile information 
-	`POST /sellers/:id/kyc` - Update seller KYC level 
-	`POST /sellers/:id/status` - Update seller status 
-	`POST /sellers/:id/rating` - Update seller rating 
 
### Dispute Resolution 
-	`POST /orders/:orderId/dispute` - Create a new dispute for an order 
-	`POST /disputes/:id/resolve` - Resolve a dispute 
-	`GET /disputes/:id` - Retrieve dispute details by ID 
-	`GET /orders/:orderId/disputes` - Retrieve all disputes for an order 
-	`GET /users/:userId/disputes` - Retrieve all disputes for a user 
-	`GET /disputes/unresolved` - Retrieve all unresolved disputes 
 
## Background Jobs 
 
### FraudDetectionJob 
Detects fraudulent activities by analyzing order patterns, user behavior, and applying machine learning models to score transactions. Flags high-risk orders for manual review and blocks accounts with fraudulent activity. 
 
### InventoryCleanupJob 
Cleans up expired inventory locks to free up reserved stock that is no longer needed. Runs periodically to maintain accurate inventory counts. 
 
### LedgerCompactionJob 
Archives old order events and ledger entries to separate tables, compresses data to save storage space, removes duplicate entries, and optimizes database indexes for better performance. 
 
### OrderReconciliationJob 
Reconciles orders by automatically cancelling orders that have been in 'placed' status for more than 24 hours without confirmation. 
 
### RefundProcessingJob 
Processes refunds by communicating with payment gateways to execute actual refund transactions and updating order statuses accordingly. 
 
## Integrations 
 
### Internal Services 
-	**Payments Orchestration Service** - Handles payment processing and refunds 
-	**User Profile Service** - Retrieves user information for orders and disputes 
-	**Notification Service** - Sends order status updates and dispute notifications 
-	**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
-	**PostgreSQL** - Primary database for storing product, order, and seller data 
-	**Payment Gateways** - External payment processors for transaction handling 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**axios** - HTTP client for external API calls 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payments orchestration service 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle fraud detection on/off for maintenance periods 
 
## Domain Models 
 
### Product 
 
Represents a product listing with attributes like name, description, price, inventory, and seller information. 
 
### Order 
Manages the complete order lifecycle with statuses including placed, confirmed, shipped, delivered, cancelled, and refunded. 
 
### Seller 
Handles seller profiles with KYC levels, ratings, and status information. 
 
### Dispute 
Manages dispute resolution processes with statuses and resolution information. 
 
# Events & Scheduling Service 
 
## Overview 
The Events & Scheduling Service manages event creation, scheduling, ticketing, and RSVP functionality for the Nexliox platform. It handles the complete lifecycle of events from creation to completion, including attendee management, ticket issuance, and automated notifications. 
 
## API Endpoints 
 
### Event Management 
-	`POST /events` - Create a new event 
-	`GET /events/:id` - Retrieve event details by ID 
-	`PATCH /events/:id` - Update event information 
-	`DELETE /events/:id` - Delete an event 
-	`POST /events/:id/publish` - Publish an event 
-	`POST /events/:id/cancel` - Cancel an event 
-	`POST /events/:id/complete` - Mark an event as completed 
 
### Ticket Management 
-	`POST /events/:eventId/tickets` - Create a new ticket for an event 
-	`GET /tickets/:id` - Retrieve ticket details by ID 
-	`PATCH /tickets/:id` - Update ticket information 
-	`DELETE /tickets/:id` - Delete a ticket 
-	`POST /tickets/:id/pay` - Mark a ticket as paid 
`POST /tickets/:id/refund` - Refund a ticket 
`POST /tickets/:id/cancel` - Cancel a ticket 
`GET /events/:eventId/tickets` - Retrieve all tickets for an event 
`GET /users/:userId/tickets` - Retrieve all tickets for a user 
RSVP Management 
`POST /events/:eventId/rsvp` - Create a new RSVP for an event 
`GET /rsvps/:id` - Retrieve RSVP details by ID 
-	`PATCH /rsvps/:id` - Update RSVP information 
-	`DELETE /rsvps/:id` - Delete an RSVP 
-	`POST /rsvps/:id/confirm` - Confirm an RSVP 
-	`POST /rsvps/:id/cancel` - Cancel an RSVP 
-	`GET /events/:eventId/rsvps` - Retrieve all RSVPs for an event 
-	`GET /users/:userId/rsvps` - Retrieve all RSVPs for a user 
 
## Background Jobs 
 
### ExpiredRSVPCleanupJob 
Automatically cleans up expired RSVPs by finding pending RSVPs that have passed their expiration date and cancelling them. This helps maintain accurate attendance counts for events. 
 
### ReminderDispatchJob 
Sends automated reminders to event attendees for upcoming events. The job identifies events happening within a specific time window (e.g., 1-2 hours) and sends notifications to all confirmed attendees. 
 
### TicketIssuanceJob 
Processes paid tickets by generating ticket artifacts (such as QR codes or PDFs) and updating ticket records with artifact references. This ensures attendees receive their tickets after payment. 
 
### JobScheduler 
Coordinates and schedules the execution of various background jobs at appropriate intervals to maintain system functionality. 
 
### ScheduledJobExecutor 
Executes scheduled jobs based on predefined triggers and timing requirements. 
 
## Integrations 
 
### Internal Services 
**Notification Service** - Sends event reminders and ticket notifications to users 
**User Profile Service** - Retrieves user information for event attendees 
**Auth Service** - Validates authentication tokens for API requests 
**Payment Service** - Processes ticket payments and refunds 
 External Services 
**Apache Cassandra** - Primary database for storing event, ticket, and RSVP data 
**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**cassandra-driver** - Apache Cassandra client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`CASSANDRA_HOSTS` - Comma-separated list of Cassandra hosts 
-	`REDIS_URL` - Redis connection string 
`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
`JWT_SECRET` - Secret key for JWT signing 
`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
`PAYMENT_SERVICE_URL` - Base URL for the payment service 
Rate Limiting 
Configurable rate limits for API endpoints to prevent abuse 
Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle background job execution on/off for maintenance periods 
 
## Domain Models 
 
### Event 
Represents an event with attributes like title, description, start/end times, location, status, and type. Supports both one-time and recurring events. 
 
### Ticket 
Manages ticketing for events with pricing, ownership, and status tracking. Handles both free and paid tickets. 
 
### RSVP 
Manages event attendance confirmations with expiration dates and status tracking. Allows users to confirm or cancel their attendance. 
 
# Help & Support Service 
 
## Overview 
The Help & Support Service provides comprehensive customer support functionality for the Nexliox platform, including ticket management, knowledge base articles, automated triaging, auditing, and statistical reporting. It enables users to submit support requests, search for solutions, and tracks support metrics. 
 
## API Endpoints 
 
### Ticket Management 
-	`POST /support/tickets` - Create a new support ticket 
-	`GET /support/tickets/:id` - Retrieve ticket details by ID 
-	`PATCH /support/tickets/:id` - Update ticket information 
-	`DELETE /support/tickets/:id` - Delete a ticket 
`GET /support/tickets` - Retrieve tickets with filtering and pagination 
`POST /support/tickets/:id/assign` - Assign a ticket to an agent 
`POST /support/tickets/:id/escalate` - Escalate a ticket to a higher tier 
`POST /support/tickets/:id/close` - Close a ticket 
 
`POST /support/tickets/:id/reopen` - Reopen a closed ticket 
### Knowledge Base 
-	`POST /kb/articles` - Create a new knowledge base article 
-	`GET /kb/articles/:id` - Retrieve article details by ID 
-	`PATCH /kb/articles/:id` - Update article information 
-	`DELETE /kb/articles/:id` - Delete an article 
-	`GET /kb/search?q=:query` - Search knowledge base articles 
-	`GET /kb/articles` - Retrieve articles with filtering and pagination 
 
### Support Statistics 
-	`GET /support/stats` - Retrieve support statistics and metrics 
 
### Automated Triage 
-	`POST /support/triage` - AI-powered triage of support content 
 
### Audit Logs 
-	`GET /audit/logs` - Retrieve audit logs 
-	`POST /audit/logs/export` - Export audit logs 
 
## Background Jobs 
 
### SLAMonitor 
Monitors Service Level Agreement (SLA) compliance by tracking response and resolution times for support tickets. Alerts when tickets are approaching or have breached their SLA thresholds. 
 
### TicketAutoClose 
Automatically closes unresolved tickets after a specified period of inactivity (default: 30 days) to maintain a clean support queue and reduce clutter. 
 
### AuditLogArchiver 
Archives old audit logs to separate storage to maintain database performance while preserving historical records for compliance purposes. 
 
### AttachmentCleanup 
Removes orphaned attachments that are no longer associated with any active tickets to free up storage space. 
 
### KBEmbeddingRefresher 
Refreshes embeddings for knowledge base articles to ensure search functionality remains accurate and up-to-date with the latest content. 
 
### BotConfidenceCalibrator 
Calibrates confidence scores for AI-powered support bots to improve the accuracy of automated responses and triaging. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for support tickets 
-	**Notification Service** - Sends notifications about ticket updates to users and agents 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides AI-powered triaging and bot responses 
 
### External Services 
-	**PostgreSQL** - Primary database for storing tickets, knowledge base articles, and audit logs 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications and analytics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
**uuid** - UUID generation for unique identifiers 
**dotenv** - Environment variable management 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle AI-powered features on/off for maintenance periods 
 
## Domain Models 
 
### Ticket 
Represents a support ticket with attributes like subject, description, priority, status, and assignment information. Tracks the complete lifecycle of a support request from creation to resolution. 
 
### KnowledgeBaseArticle 
Manages knowledge base articles with titles, content, tags, and metadata. Enables users to find self-service solutions to common problems. 
 
### AuditLog 
Records all support-related actions for compliance and troubleshooting purposes, including who performed what action when. 
 
### SLAPolicy 
Defines Service Level Agreements with response and resolution time requirements based on ticket priority and customer tier. 
 
# Job Search Service 
 
 
## Overview 
The Job Search & Career Tools Service provides job listing, search, and application functionality for the Nexliox platform. It enables users to search for jobs, apply to positions, and set up job alerts. Recruiters can post and manage job listings. 
 
## API Endpoints 
 
### Job Listings 
-	`GET /jobs` - Retrieve all available jobs 
-	`POST /jobs/search` - Search jobs with filters (keywords, location, role, job type, experience level, salary range) 
-	`GET /jobs/:jobId` - Retrieve job details by ID 
 
### Job Applications 
-	`POST /jobs/:jobId/apply` - Apply for a job with optional cover letter and resume 
-	`GET /applications` - Retrieve all job applications for the authenticated user 
 
### Job Alerts 
-	`POST /alerts` - Create a new job alert based on search criteria 
-	`GET /alerts` - Retrieve all job alerts for the authenticated user 
 
## Background Jobs 
 
The job-search-service does not appear to have dedicated background jobs based on the directory structure. However, typical background jobs for such a service might include: 
 
### Potential Background Jobs (Not Currently Implemented) 
-	**Job Alert Dispatcher** - Sends email notifications when new jobs match user alerts 
-	**Application Status Updater** - Updates application statuses based on recruiter actions 
-	**Job Posting Expiration** - Automatically expires job postings after a certain period 
-	**Resume Parser** - Processes uploaded resumes to extract relevant information 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for job applications 
-	**Notification Service** - Sends notifications about application status updates 
-	**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
**PostgreSQL** - Primary database for storing job listings, applications, and alerts 
**Redis** - Caching layer for improved performance 
**Kafka** - Event streaming for real-time notifications 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**@fastify/jwt** - JWT handling for authentication 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
Enable/disable specific features based on deployment environment 
-	Toggle job alert functionality on/off for maintenance periods 
 
## Domain Models 
 
### Job 
Represents a job listing with attributes like title, description, company, location, salary, job type, experience level, and application deadline. 
 
### Application 
Manages job applications with applicant information, cover letter, resume, and application status. 
 
### JobAlert 
Stores user-defined job search criteria to send notifications when new jobs match their preferences. 
 
# Knowledge QA Service 
 
## Overview 
The Knowledge & Q/A Service provides a community-driven question and answer platform for the Nexliox platform. Users can ask questions, provide answers, vote on content, and earn reputation points. The service includes AI-powered features for generating suggested answers and summaries. 
 
## API Endpoints 
 
### Questions 
-	`POST /qa/questions` - Create a new question 
-	`GET /qa/questions/:id` - Retrieve question details by ID 
-	`PATCH /qa/questions/:id` - Update a question 
-	`DELETE /qa/questions/:id` - Delete a question 
-	`GET /qa/questions` - Search questions with query parameters 
-	`GET /qa/:id/summary` - Generate a summary for a question 
 
### Answers 
-	`POST /qa/questions/:questionId/answers` - Create a new answer for a question 
-	`GET /qa/answers/:id` - Retrieve answer details by ID 
-	`PATCH /qa/answers/:id` - Update an answer 
-	`DELETE /qa/answers/:id` - Delete an answer 
`POST /qa/answers/:id/vote` - Vote on an answer (upvote/downvote) 
`POST /qa/answers/:id/accept` - Accept an answer as the best solution 
 
`POST /qa/answer/generate-suggestion` - Generate a suggested answer using AI 
### Topics 
-	`POST /qa/topics` - Create a new topic 
-	`GET /qa/topics/:id` - Retrieve topic details by ID 
-	`PATCH /qa/topics/:id` - Update a topic 
-	`DELETE /qa/topics/:id` - Delete a topic 
-	`GET /qa/topics` - Retrieve all topics 
 
### Reputation 
-	`GET /qa/reputation/:userId` - Retrieve reputation score for a user 
-	`POST /qa/reputation/:userId/adjust` - Adjust a user's reputation score 
 
## Background Jobs 
 
The knowledge-qa-service does not appear to have dedicated background jobs based on the directory structure. However, typical background jobs for such a service might include: 
 
### Potential Background Jobs (Not Currently Implemented) 
-	**Reputation Calculator** - Periodically recalculates user reputation scores based on recent activity 
-	**Content Quality Analyzer** - Analyzes questions and answers for quality metrics 
-	**Duplicate Detector** - Identifies and flags potential duplicate questions 
-	**Inactive Question Closer** - Automatically closes questions that have been inactive for a long period 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for questions and answers - **Notification Service** - Sends notifications about new answers, accepted answers, and reputation changes 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides AI-powered features for answer suggestions and summaries 
 
### External Services 
-	**PostgreSQL** - Primary database for storing questions, answers, topics, and user interactions 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications 
**ClickHouse** - Analytics database for tracking user engagement and content metrics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**clickhouse** - ClickHouse client for analytics 
 
### AI Integration 
-	**openai** - OpenAI client for AI-powered features 
 
### Configuration & Utilities 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`OPENAI_API_KEY` - API key for OpenAI integration 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feature Flags 
Enable/disable specific features based on deployment environment 
Toggle AI-powered features on/off for maintenance periods 
 
## Domain Models 
 
### Question 
Represents a question posted by a user with attributes like title, body, topics, author, and status. Tracks engagement metrics like views, votes, and answer count. 
 
### Answer 
Represents an answer to a question with attributes like body, author, and acceptance status. Tracks voting metrics and timestamps. 
 
### Topic 
Represents a category or subject area for organizing questions. Used for tagging and search functionality. 
 
### Reputation 
Tracks user reputation scores based on their contributions to the Q/A community, including asking good questions, providing helpful answers, and receiving votes. 
 
# Monetization & Ads Service 
 
## Overview 
The Monetization & Ads Service manages advertising campaigns, auctions, creatives, and analytics for the Nexliox platform. It enables advertisers to create campaigns, creators to opt into monetization, and handles the real-time bidding (RTB) auction process for ad placement. 
 
## API Endpoints 
 
### Campaigns 
-	`POST /campaigns` - Create a new advertising campaign - `GET /campaigns/:id` - Retrieve campaign details by ID 
-	`GET /campaigns` - Retrieve campaigns by advertiser ID 
-	`PATCH /campaigns/:id` - Update a campaign 
-	`DELETE /campaigns/:id` - Delete a campaign 
 
### Auctions 
-	`POST /auctions/bid` - Submit a bid in an auction 
-	`GET /auctions/:id/result` - Retrieve auction result by ID 
-	`POST /auctions/:id/determine-winner` - Determine the winner of an auction 
 
### Creatives 
 
-	`POST /creatives` - Create a new creative 
-	`GET /creatives/:id` - Retrieve creative details by ID 
-	`GET /creatives` - Retrieve creatives by advertiser ID 
-	`PATCH /creatives/:id` - Update a creative 
-	`DELETE /creatives/:id` - Delete a creative 
 
### Advertisers 
-	`POST /advertisers` - Register a new advertiser 
-	`GET /advertisers/:id` - Retrieve advertiser details by ID 
-	`PATCH /advertisers/:id` - Update an advertiser 
-	`DELETE /advertisers/:id` - Delete an advertiser 
 
### Creators (Monetization) 
-	`POST /creators/opt-in` - Opt a creator into monetization 
-	`GET /creators/:id` - Retrieve creator monetization details by ID 
-	`PATCH /creators/:id` - Update creator monetization settings 
 
### Impressions & Clicks 
-	`POST /impressions` - Record an ad impression 
-	`POST /clicks` - Record an ad click 
 
### Compliance 
-	`POST /compliance/check` - Check if an ad complies with platform policies 
-	`GET /compliance/reports` - Retrieve compliance reports 
 
## Background Jobs 
 
### AnalyticsExporter 
Exports analytics data to ClickHouse for reporting and analysis. Handles the export of impressions, clicks, and pre-aggregated campaign data on a regular basis (default: hourly). 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for advertisers and creators - **Notification Service** - Sends notifications about campaign performance and policy violations 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Payment Service** - Processes billing for advertising campaigns 
 
### External Services 
**PostgreSQL** - Primary database for storing campaigns, creatives, and auction data 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time bidding and analytics 
-	**ClickHouse** - Analytics database for tracking ad performance metrics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**clickhouse** - ClickHouse client for analytics 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payment service 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service ### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle real-time bidding functionality on/off for maintenance periods 
 
## Domain Models 
 
### Campaign 
Represents an advertising campaign with attributes like name, budget, bidding strategy, targeting criteria, and status. Tracks performance metrics and spending. 
 
### Creative 
Represents an ad creative with attributes like title, description, media assets, and approval status. Associated with one or more campaigns. 
 
### Auction 
Manages the real-time bidding process for ad placement with attributes like auction ID, participating campaigns, and winning bid information. 
 
### Advertiser 
Represents an advertising entity with attributes like company name, contact information, and billing details. 
 
### Creator 
Represents a content creator who has opted into monetization with attributes like earnings, payout preferences, and compliance status. 
 
### Impression & Click 
Track ad performance metrics with detailed information about when and where ads were displayed and interacted with. 
 
# Payments Orchestration Service 
 
## Overview 
The Payments Orchestration Service manages payment processing, ledger accounting, refunds, and payouts for the Nexliox platform. It provides secure tokenized payment processing, maintains detailed financial records, handles dispute resolution, and automates escrow release mechanisms. 
 
API Endpoints 
 Payments 
-	`POST /payments/intent` - Create a new payment intent 
-	`POST /payments/capture` - Capture a payment intent 
-	`POST /payments/refund` - Refund a payment 
 
### Payouts 
-	`POST /payouts/initiate` - Initiate a new payout 
-	`POST /payouts/create` - Create a scheduled payout 
-	`POST /payouts/:id/process` - Process a payout 
-	`POST /payouts/:id/complete` - Complete a payout 
-	`POST /payouts/:id/fail` - Mark a payout as failed 
-	`POST /payouts/:id/cancel` - Cancel a payout 
-	`GET /payouts/:id` - Retrieve payout details by ID 
-	`GET /payouts/user/:userId` - Retrieve payouts for a user 
 
### Ledger 
-	`GET /ledger` - Retrieve ledger entries for a user 
-	`POST /ledger/reconcile` - Reconcile ledger entries 
 
### Disputes 
-	`POST /disputes` - Create a new dispute 
-	`POST /disputes/:id/resolve` - Resolve a dispute 
-	`GET /disputes/:id` - Retrieve dispute details by ID 
-	`GET /disputes/user/:userId` - Retrieve disputes for a user 
 
### Compliance 
-	`POST /compliance/check` - Check payment compliance 
-	`GET /compliance/reports` - Retrieve compliance reports 
 
## Background Jobs 
 
### LedgerReconciliationJob 
Reconciles ledger entries with external payment systems like Stripe. Verifies payment statuses, reconciles user balances, and identifies discrepancies. Ensures financial data integrity across systems. 
 
### EscrowAutoReleaseJob 
Automatically releases funds from escrow accounts when predetermined conditions are met. Ensures timely payout processing without manual intervention. 
### DisputeResolutionWorker 
Processes dispute cases by analyzing evidence, communicating with involved parties, and making resolution decisions based on platform policies. 
 
### AnalyticsExporter 
Exports payment analytics data to ClickHouse for reporting and business intelligence purposes. 
 
### AuditLogCleanupJob 
Periodically cleans up old audit logs to maintain database performance while preserving compliance records. 
 
### LedgerIntegrityCheckJob 
Performs integrity checks on ledger entries to identify inconsistencies, duplicates, or corrupted data. 
 
### MetricsCollector 
Collects and aggregates payment metrics for monitoring service health and performance. 
 
### NotificationWorker 
Sends payment-related notifications to users about transaction status, payout processing, and dispute updates. 
 
### DsrExportCleanupJob 
Cleans up exported data subject requests to maintain system performance and storage efficiency. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for payment processing 
-	**Notification Service** - Sends payment notifications and alerts 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Creator Studio Analytics Service** - Processes creator payouts 
 
### External Services 
-	**PostgreSQL** - Primary database for storing payment intents, ledger entries, and payout records 
**Kafka** - Event streaming for real-time payment notifications 
**ClickHouse** - Analytics database for payment metrics and reporting 
**Stripe** - Payment processing gateway for credit card transactions 
Utilities & Libraries 
 Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**clickhouse** - ClickHouse client for analytics 
 
### Payment Processing 
-	**stripe** - Stripe SDK for payment gateway integration 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`STRIPE_SECRET_KEY` - Secret key for Stripe API integration 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle payment processing functionality on/off for maintenance periods 
 
## Domain Models 
 
### PaymentIntent 
Represents a payment transaction with attributes like amount, currency, payer, payee, and status. Tracks the complete lifecycle from creation to capture or cancellation. 
 
### LedgerEntry 
Records all financial transactions in a double-entry bookkeeping system with attributes like debit/credit amounts, account references, and timestamps. Maintains financial audit trails. 
 
### Payout 
Manages fund disbursement to users with attributes like amount, currency, recipient, and processing status. Handles scheduled and immediate payouts. 
 
### Dispute 
Represents a payment dispute with attributes like reason, evidence, and resolution status. Tracks the dispute resolution process. 
 
### Escrow 
Manages funds held in escrow during transactions with attributes like amount, parties involved, and release conditions. Ensures secure fund handling. 
 
# Recommendation Engine 
 
## Overview 
The Recommendation Engine provides personalized content recommendations for users across the Nexliox platform. It uses collaborative filtering, content-based filtering, and deep learning techniques to suggest relevant content based on user interactions, preferences, and behavior patterns. 
 
## API Endpoints 
 
### Recommendations 
-	`GET /recommendations` - Generate recommendations for a user with optional filters 
-	`GET /recommendations/:id` - Retrieve a specific recommendation by ID 
-	`GET /recommendations/user/:userId` - Retrieve recommendations for a specific user 
-	`POST /recommendations/interaction` - Record a user interaction with content 
-	`POST /recommendations/refresh/:userId` - Refresh recommendations for a user 
 
### Internal Endpoints 
-	`POST /recommend/serve` - Serve recommendations to clients 
`POST /recommend/feedback` - Record feedback on served recommendations 
`GET /recommend/candidates` - Retrieve candidate items for recommendation 
`POST /recommend/model/tune` - Tune recommendation models (protected endpoint) Background Jobs 
 ModelTrainingJob 
Trains recommendation models using the latest user interaction data. Fetches training data from ClickHouse, preprocesses it, trains multiple models (collaborative filtering, content-based, etc.), evaluates their performance, and registers new models if they perform better than existing ones. 
 
### DataIngestionJob 
Ingests and processes user interaction data from various sources. Fetches recent user interactions, cleans and deduplicates the data, updates user preference profiles, updates content engagement scores, and stores processed data for model training. 
 
### FeaturePrecomputeJob 
Precomputes features for users and content items to improve recommendation serving speed. Calculates user preference vectors, content similarity matrices, and other features used in the recommendation algorithms. 
 
### FeedbackAggregationJob 
Aggregates feedback on served recommendations to improve model accuracy. Collects implicit feedback (clicks, views, likes) and explicit feedback (ratings, thumbs up/down) to refine recommendation algorithms. 
 
### ModelRefreshJob 
Refreshes recommendation models in production when new versions are available. Manages the transition from old to new models with proper fallback mechanisms. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information and preferences 
-	**Content Creation Service** - Retrieves content metadata for recommendation 
-	**Social Feed Service** - Receives user interactions for recommendation training 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides access to advanced ML models for recommendation 
 
### External Services 
-	**PostgreSQL** - Primary database for storing user preferences and content metadata 
-	**Redis** - Caching layer for improved recommendation serving performance - **ClickHouse** - Analytics database for storing user interaction data and training datasets 
 
**Kafka** - Event streaming for real-time user interaction processing 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**@clickhouse/client** - ClickHouse client for analytics 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**axios** - HTTP client for external API calls 
-	**zod** - Schema validation for data integrity 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feature Flags 
Enable/disable specific recommendation algorithms 
Toggle real-time recommendation serving on/off for maintenance periods 
Control A/B testing of different recommendation models 
Domain Models 
 Recommendation 
Represents a content recommendation with attributes like user ID, content item ID, recommendation score, and serving context. Tracks when recommendations were served and how users interacted with them. 
 
### UserPreference 
Stores user preference profiles with weighted categories and interests derived from interaction history. Updated regularly based on recent user behavior. 
 
### ContentItem 
Represents content items that can be recommended with attributes like category, engagement score, and metadata used in content-based filtering. 
 
### Interaction 
Records user interactions with content items including views, likes, shares, and comments. Used as training data for recommendation models. 
 
### Model 
Represents trained recommendation models with attributes like algorithm type, version, training date, and performance metrics. Managed through the model lifecycle from training to deployment. 
 
# Search & Discovery Service 
 
## Overview 
The Search & Discovery Service provides unified search capabilities across all content types in the Nexliox platform. It supports full-text search, semantic search, geospatial search, autocomplete, and trending topic discovery. The service uses Elasticsearch for indexing and retrieval with advanced ranking algorithms. 
 
## API Endpoints 
 
### Search 
-	`GET /search` - Full-text search across all content types with filters, geo-search, and highlighting options 
-	`POST /search/semantic` - Semantic search using vector embeddings 
-	`GET /search/autocomplete` - Autocomplete suggestions for search queries 
 
### Indexing 
`POST /index/bulk` - Bulk index content 
-	`POST /index/content` - Index a single content item 
-	`DELETE /index/content/:id` - Remove content from index 
 
### Trending 
-	`GET /trending` - Retrieve trending topics 
-	`GET /trending/predict` - Predict future trending topics 
 
### Personalization 
-	`GET /search/personalized` - Personalized search results based on user preferences 
 
## Background Jobs 
 
### IndexingWorker 
Manages content indexing processes including full reindexing, incremental indexing, and eventual consistency indexing. Handles indexing tasks in batches and processes indexing backlogs to ensure all content is properly indexed. 
 
### TrendingWorker 
Calculates trending topics based on engagement signals. Performs comprehensive trending analysis across different time windows and regions. Updates trending scores based on recent user interactions. 
 
### EventualConsistencyWorker 
Ensures eventual consistency between the primary database and search index. 
Continuously monitors for content that needs to be indexed and processes indexing tasks in real-time. 
 
### IndexMaintenanceWorker 
Performs routine maintenance tasks on search indices including optimization, cleanup, and health checks. Ensures optimal search performance and index integrity. 
 
### RealTimeIndexingWorker 
Handles real-time indexing of newly created or updated content. Processes indexing tasks as they arrive to keep the search index up-to-date. 
 
### AuditLogCleanupJob 
Periodically cleans up old audit logs to maintain database performance while preserving compliance records. 
 
## Integrations 
 
 
### Internal Services 
-	**Content Creation Service** - Retrieves content metadata for indexing 
-	**User Profile Service** - Retrieves user information for personalized search 
-	**Social Feed Service** - Receives engagement data for trending calculations 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides access to embedding models for semantic search 
 
### External Services 
-	**Elasticsearch** - Primary search engine for indexing and retrieval 
-	**PostgreSQL** - Database for storing search-related metadata 
-	**Redis** - Caching layer for improved search performance 
-	**Kafka** - Event streaming for real-time indexing and trending analysis 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
-	**@fastify/cors** - CORS handling for cross-origin requests 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**@elastic/elasticsearch** - Elasticsearch client for search operations 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**axios** - HTTP client for external API calls 
-	**uuid** - UUID generation for unique identifiers 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`ELASTICSEARCH_HOST` - Elasticsearch cluster host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Search Configuration 
-	**Indexing strategies** - Configure full vs incremental indexing approaches - **Ranking algorithms** - Customize search result ranking based on relevance, popularity, or freshness 
-	**Geo-search settings** - Configure geospatial search parameters and distance calculations 
-	**Highlighting options** - Customize search result highlighting for better user experience 
 
### Rate Limiting 
-	Configurable rate limits for search endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific search features based on deployment environment 
-	Toggle semantic search functionality on/off for maintenance periods 
-	Control A/B testing of different ranking algorithms 
 
## Domain Models 
 
### SearchResult 
Represents a search result with attributes like content ID, type, relevance score, and highlighted snippets. Includes metadata used for ranking and personalization. 
 
### SearchIndex 
Manages search indices for different content types with attributes like index name, version, and health status. Tracks index creation and update timestamps. 
 
### TrendingTopic 
Represents trending topics with attributes like text, type, score, and time window. Tracks trending topics globally and by region. 
 
### AutocompleteSuggestion 
Stores autocomplete suggestions with attributes like text, frequency, and context. Updated based on popular search queries. 
 
### ContentItem 
Represents content items that can be searched with attributes like title, description, tags, and metadata. Used for indexing and retrieval. 
 
# Social Feed Service 
 
## Overview 
The Social Feed Service manages user posts, comments, likes, and social feeds for the Nexliox platform. It provides APIs for creating and interacting with social content, as well as generating personalized feeds for users based on their connections and interests. 
 
## API Endpoints 
 
### Posts 
-	`POST /posts` - Create a new post with content, media, and visibility settings 
-	`GET /posts/:postId` - Retrieve a post by ID 
-	`PUT /posts/:postId` - Update a post 
-	`DELETE /posts/:postId` - Delete a post 
 
### Comments 
-	`POST /comments` - Create a new comment on a post 
-	`GET /comments/:commentId` - Retrieve a comment by ID 
-	`PUT /comments/:commentId` - Update a comment 
-	`DELETE /comments/:commentId` - Delete a comment 
-	`GET /posts/:postId/comments` - Retrieve comments for a post 
 
### Likes 
-	`POST /likes` - Like a post or comment 
-	`DELETE /likes/:likeId` - Unlike a post or comment 
-	`GET /posts/:postId/likes` - Retrieve likes for a post 
 
### Feeds 
-	`GET /feeds/me` - Retrieve the authenticated user's personalized feed 
-	`POST /feeds/me/refresh` - Refresh the user's feed 
 
## Background Jobs 
 
### FeedMaterializer 
Materializes personalized feeds for users by processing new posts and updating user timelines. Runs periodically to ensure feeds are up-to-date with the latest content from users' connections. 
 
### EngagementSnapshotExporter 
 
Exports engagement metrics (likes, comments, shares) to ClickHouse for analytics and reporting. Helps track content performance and user engagement patterns. 
 
### ModerationRecheckSweeper 
Periodically rechecks posts and comments for policy violations using updated moderation rules. Ensures content continues to comply with platform guidelines over time. 
 
### ScheduledPostsWorker 
Processes scheduled posts, publishing them at their designated times. Handles time zone conversions and ensures posts go live as intended. 
 
### RerankPipeline 
Reranks feed content based on real-time engagement signals and user preferences. Improves feed relevance by dynamically adjusting content ordering. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for posts and feeds 
-	**Notification Service** - Sends notifications for likes, comments, and mentions 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides content moderation and recommendation services 
 
### External Services 
-	**Apache Cassandra** - Primary database for storing posts, comments, and social graph data 
-	**Redis** - Caching layer for improved feed retrieval performance 
-	**Kafka** - Event streaming for real-time notifications and analytics 
-	**ClickHouse** - Analytics database for engagement metrics and reporting 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**fastify-cors** - CORS handling for cross-origin requests 
-	**fastify-helmet** - Security headers for HTTP responses 
-	**fastify-swagger** - API documentation generation 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
**pino** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**cassandra-driver** - Apache Cassandra client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**zod** - Schema validation for data integrity 
-	**ws** - WebSocket support for real-time features 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`CASSANDRA_HOSTS` - Comma-separated list of Cassandra hosts 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feed Configuration 
-	**Feed algorithms** - Configure different algorithms for feed personalization 
-	**Content filtering** - Customize content filtering based on user preferences 
-	**Pagination settings** - Adjust feed pagination limits and behavior 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle real-time feed updates on/off for maintenance periods 
 
## Domain Models 
 
### Post 
Represents a social media post with attributes like content, media URLs, visibility settings, and engagement metrics. Tracks likes, comments, and shares counts. 
 
### Comment 
Represents a comment on a post with attributes like content, parent comment reference, and engagement metrics. Supports nested replies. 
 
### Like 
Represents a like on a post or comment with attributes like user ID and target reference. Tracks user engagement with content. 
 
### Feed 
Manages personalized content feeds for users based on their connections, interests, and engagement history. Supports different feed types (home, following, trending). 
 
### UserConnection 
Represents social connections between users (follows, friendships) used to determine feed content. 
 
# Social Graph Service 
 
## Overview 
The Social Graph Service manages user relationships and connections within the Nexliox platform. It handles follow relationships, block lists, mute settings, and follow requests. The service maintains the social graph data structure that powers features like feeds, recommendations, and privacy controls. 
 
## API Endpoints 
 
### Relationships 
-	`POST /graph/follow` - Follow a user 
-	`POST /graph/unfollow` - Unfollow a user 
-	`POST /graph/block` - Block a user 
-	`POST /graph/unblock` - Unblock a user 
-	`POST /graph/mute` - Mute a user 
-	`POST /graph/unmute` - Unmute a user 
 
### Follow Requests 
-	`POST /graph/follow-requests` - Create a follow request (for private accounts) 
-	`POST /graph/follow-requests/:requestId/accept` - Accept a follow request 
`POST /graph/follow-requests/:requestId/reject` - Reject a follow request 
-	`GET /graph/follow-requests` - Retrieve pending follow requests 
 
### Graph Queries 
-	`GET /graph/followers/:userId` - Retrieve followers for a user 
-	`GET /graph/following/:userId` - Retrieve users that a user is following 
-	`GET /graph/blocks/:userId` - Retrieve blocked users for a user 
-	`GET /graph/mutes/:userId` - Retrieve muted users for a user 
-	`GET /graph/mutuals/:userId` - Retrieve mutual connections for a user 
 
## Background Jobs 
 
### FollowRequestExpiryJob 
Automatically expires follow requests that have not been accepted or rejected within a specified time period. Cleans up stale follow requests to maintain data integrity. 
 
### CounterRepairJob 
Repairs inconsistencies in relationship counters (follower count, following count, etc.) by recalculating values from the underlying graph data. Ensures accurate metrics display. 
 
### CacheReconciliationJob 
Reconciles cached relationship data with the authoritative data store. Updates caches when discrepancies are detected to ensure data consistency. 
 
### MutualSuggestionJob 
Generates mutual connection suggestions for users based on their existing relationships. Identifies potential connections through shared contacts. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for relationship displays 
-	**Notification Service** - Sends notifications for follow requests, new followers, etc. 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Social Feed Service** - Provides relationship data for feed personalization 
 
### External Services 
-	**PostgreSQL** - Primary database for storing relationship data 
-	**Redis** - Caching layer for improved query performance 
-	**Kafka** - Event streaming for real-time notifications 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**fastify-cors** - CORS handling for cross-origin requests 
-	**fastify-helmet** - Security headers for HTTP responses 
-	**fastify-swagger** - API documentation generation 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**pino** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**zod** - Schema validation for data integrity 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Relationship Settings 
-	**Follow request expiry time** - Configure how long follow requests remain valid 
-	**Privacy settings** - Customize default privacy settings for new users 
-	**Relationship limits** - Set limits on the number of relationships a user can have 
 
### Cache Configuration 
**Cache TTL** - Configure time-to-live for cached relationship data 
-	**Cache warming strategies** - Define when and how to pre-populate caches 
 
### Feature Flags 
-	Enable/disable specific relationship types based on deployment environment 
-	Toggle follow request functionality on/off for maintenance periods 
 
## Domain Models 
 
### Edge 
Represents a relationship between two users with attributes like type (follow, block, mute), direction, and metadata. Edges form the fundamental connections in the social graph. 
 
### FollowRequest 
Represents a pending follow request with attributes like requester, target user, status, and expiration time. Manages the workflow for private account follows. 
 
### UserRelationship 
Aggregates relationship information for a user including follower count, following count, and lists of related users. Provides a consolidated view of a user's social connections. 
 
### RelationshipCounter 
Maintains counters for relationship metrics like follower count and following count. Ensures efficient retrieval of relationship statistics. 
 
# Story & Status Service 
 
## Overview 
The Story & Status Service manages ephemeral content sharing for the Nexliox platform. It handles story creation, viewing, interactions, and automatic expiration. The service supports various story types including photos, videos, and interactive content with features like highlights, templates, and drafts. 
 
## API Endpoints 
 
### Story Management 
-	`POST /stories/upload-init` - Initialize story upload and get presigned URL 
-	`POST /stories/upload-complete` - Complete story upload and create story record 
-	`GET /stories/:userId/timeline` - Retrieve stories for a user 
-	`GET /stories/:storyId` - Retrieve a specific story 
-	`DELETE /stories/:storyId` - Delete a story 
 
### Story Interactions 
-	`POST /stories/:storyId/interact` - Interact with a story (view, like, reply, etc.) 
-	`POST /stories/:storyId/save-highlight` - Save a story to highlights 
 
### Drafts 
-	`POST /drafts` - Create or update a story draft 
-	`GET /drafts/:draftId` - Retrieve a draft 
-	`PUT /drafts/:draftId` - Update a draft 
-	`DELETE /drafts/:draftId` - Delete a draft 
-	`GET /drafts/user/:userId` - Retrieve all drafts for a user 
 
### Templates 
-	`POST /templates` - Create a new story template 
-	`GET /templates/:templateId` - Retrieve a template 
-	`PUT /templates/:templateId` - Update a template 
-	`DELETE /templates/:templateId` - Delete a template 
-	`GET /templates/user/:userId` - Retrieve all templates for a user 
 
### Assets 
-	`POST /assets/upload-init` - Initialize asset upload and get presigned URL 
-	`POST /assets/upload-complete` - Complete asset upload and create asset record 
 
## Background Jobs 
 
### ExpirySweeperJob 
Automatically cleans up expired stories and drafts to maintain storage efficiency and data integrity. Runs periodically to remove content that has exceeded its 24-hour lifespan. 
 
### HighlightsSnapshotterJob 
Creates periodic snapshots of user highlights for analytics and backup purposes. Ensures highlight data is preserved for longer-term access and analysis. 
 
### InteractionAggregatorJob 
Aggregates story interaction data (views, likes, replies) for analytics and metrics reporting. Processes interaction events to generate engagement statistics. 
 
### RendererJob 
Processes and renders story content for optimized delivery. Handles transcoding, compression, and format conversion for various device types. 
 
### LicenseCheckerJob 
 
Validates licensing for premium story features and third-party assets. Ensures compliance with usage rights for templates, effects, and other premium content. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for story attribution 
-	**Notification Service** - Sends notifications for story interactions and mentions 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides content moderation and enhancement services 
 
### External Services 
-	**PostgreSQL** - Primary database for storing story metadata and user content 
-	**Redis** - Caching layer for improved performance and temporary data storage 
-	**Kafka** - Event streaming for real-time notifications and analytics 
-	**Object Storage** - Cloud storage for media assets (photos, videos, etc.) 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**@fastify/cors** - CORS handling for cross-origin requests - **@fastify/helmet** - Security headers for HTTP responses 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**@fastify/multipart** - Multipart form data handling for uploads 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
-	**joi** - Schema validation for API requests 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**axios** - HTTP client for external API calls 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`OBJECT_STORAGE_ENDPOINT` - Object storage service endpoint 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Story Settings 
-	**Expiration time** - Configure default story lifespan (default: 24 hours) 
-	**Storage limits** - Set limits on story size and quantity per user 
-	**Interactive elements** - Enable/disable interactive story features 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific story types based on deployment environment 
-	Toggle premium features on/off for different user tiers 
 
## Domain Models 
 
### Story 
Represents a story with attributes like media references, type (photo/video), interactive elements, visibility settings, and expiration time. Tracks engagement metrics and moderation status. 
 
### Draft 
Represents an unfinished story that a user is working on. Contains story content and metadata but hasn't been published yet. Drafts can be saved and resumed later. 
 
### Template 
Represents a reusable story template with predefined layouts, effects, and styling. Users can apply templates to quickly create consistent-looking stories. 
 
### Highlight 
Represents a saved story that a user wants to keep beyond the normal expiration period. Highlights are organized collections of favorite stories. 
 
### StoryView 
Represents a user's interaction with a story, including view duration and timestamp. Used for engagement analytics and metrics. 
 
### Asset 
Represents a media asset (image, video, audio) used in stories. Contains references to stored files and metadata about the asset. 
 
# User Notification Service 
 
## Overview 
The User Notification Service handles all notification-related functionality for the Nexliox platform. It manages push notifications, email notifications, SMS notifications, notification templates, user preferences, and Data Subject Requests (DSR) compliance. The service provides APIs for sending notifications, managing notification preferences, creating templates, and handling privacy compliance requirements. 
 
## API Endpoints 
 
### Health Check 
-	`GET /health` - Service health check endpoint 
 
### Notification Management 
-	`POST /notifications` - Send a notification to a user 
-	`GET /notifications` - Get notifications for a user with pagination and filtering 
-	`GET /notifications/{id}` - Get a specific notification by ID 
-	`PUT /notifications/{id}/read` - Mark a notification as read 
-	`DELETE /notifications/{id}` - Delete a notification 
 
### Notification Preferences 
-	`GET /notifications/preferences` - Get user notification preferences 
-	`PUT /notifications/preferences` - Update user notification preferences 
 
### Notification Templates 
-	`POST /notifications/templates` - Create a new notification template 
-	`GET /notifications/templates` - Get all notification templates 
-	`GET /notifications/templates/{id}` - Get a specific template by ID 
-	`PUT /notifications/templates/{id}` - Update a notification template 
-	`DELETE /notifications/templates/{id}` - Delete a notification template 
-	`POST /notifications/templates/send` - Send a templated notification 
 
### Data Subject Requests (DSR) 
-	`POST /dsr/request` - Submit a DSR request (export, correction, or deletion) 
-	`POST /dsr/export` - Export user notification data 
-	`POST /dsr/correct` - Correct user notification data 
-	`POST /dsr/delete` - Delete user notification data 
 
## Background Jobs 
 
### NotificationRetryJob 
Periodically retries failed notifications with exponential backoff. Handles push, email, and SMS notifications that initially failed to send. Implements a maximum retry limit of 3 attempts with increasing delays between retries. 
 
### ProcessScheduledNotificationsJob 
Processes scheduled notifications that are due to be sent. Also handles retrying failed notifications and cleaning up old notifications. Runs periodically to ensure timely delivery of scheduled notifications. 
 
### NotificationCleanupJob 
Removes old notifications from the system based on retention policies. Helps maintain database performance by removing outdated notification records. 
 
### NotificationArchivingJob 
Archives old notifications to long-term storage for compliance and analytics purposes while keeping the active database size manageable. 
 
### PreferenceMigrationJob 
Handles migration of user notification preferences when schema or format changes occur. Ensures backward compatibility during system updates. 
 
## Integrations 
 
### Firebase Cloud Messaging (FCM) 
Used for sending push notifications to Android devices. The service integrates with FCM to deliver push notifications reliably to users' devices. 
 
### Apple Push Notification Service (APNs) 
Used for sending push notifications to iOS devices. The service supports both FCM and APNs to cover all major mobile platforms. 
 
### Cassandra Database 
Primary data store for notifications, templates, and user preferences. Uses Cassandra for its scalability and high availability characteristics. 
 
### Kafka 
Used for event streaming and asynchronous processing of notifications. Enables decoupling of notification processing from the main API flow. 
 
### Redis 
Used for caching frequently accessed notification templates and user preferences to improve performance. 
 
## Utilities & Libraries 
 
### RBACService 
Role-Based Access Control service that ensures proper authorization for notification operations. Validates that users have appropriate permissions before allowing notification actions. 
 
### RateLimitingService 
Implements rate limiting to prevent abuse of notification endpoints. Protects the service from spam and denial-of-service attacks. 
 
### DeduplicationService 
Prevents duplicate notifications from being sent to users. Uses deduplication keys to identify and suppress redundant notifications. 
 
### AuditLoggingService 
Maintains audit logs of all notification-related activities for compliance and troubleshooting purposes. 
 
### DSRService 
Handles Data Subject Requests for GDPR, CCPA, and other privacy compliance requirements. Manages export, correction, and deletion of user notification data. 
 
### DigestService 
Aggregates multiple notifications into digest emails to reduce notification frequency and improve user experience. 
 
### DoNotDisturbService 
Respects user-defined do-not-disturb windows to avoid sending notifications during specified time periods. 
 
## Configurable Options 
 
### Notification Types 
Supports three primary notification types: 
-	Push notifications (mobile and web) 
-	Email notifications 
-	SMS notifications 
 
### Priority Levels 
Notifications support priority levels from 0-10, affecting delivery timing and handling. 
 
### Scheduling 
Notifications can be scheduled for future delivery with flexible scheduling options. 
 
### Retention Policies 
Configurable retention periods for different types of notifications and user data. 
 
### Retry Logic 
Customizable retry policies with exponential backoff for failed notifications. 
 
### Rate Limits 
Adjustable rate limits for API endpoints to prevent abuse. 
 
### DND Windows 
Configurable do-not-disturb windows to respect user preferences for notification timing. 
 
## Domain Models 
 
### Notification 
Main entity representing a notification with the following attributes: 
-	id: Unique identifier 
-	userId: Target user ID 
-	type: Notification type (push, email, SMS) 
-	title: Notification title 
-	content: Notification content 
-	status: Current status (pending, sent, failed, read) 
-	priority: Priority level (0-10) 
-	scheduledAt: Scheduled delivery time 
-	sentAt: Actual delivery time 
-	readAt: Time when marked as read 
-	deviceId: Target device ID 
-	deviceType: Target device type - metadata: Additional metadata 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### NotificationTemplate 
Reusable templates for consistent notification formatting: 
-	id: Unique identifier 
-	name: Template name 
-	type: Notification type 
-	subject: Email subject (for email templates) 
-	content: Template content with variable placeholders 
-	variables: List of supported variables 
-	metadata: Additional metadata 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### NotificationPreference 
User-specific notification preferences: 
-	userId: User identifier 
-	pushEnabled: Whether push notifications are enabled 
-	emailEnabled: Whether email notifications are enabled 
-	smsEnabled: Whether SMS notifications are enabled 
-	categories: Enabled notification categories 
-	dndWindows: Do-not-disturb time windows 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
# User Profile Service 
 
## Overview 
The User Profile Service manages user profiles, including personal information, privacy settings, social connections, verification status, and payout accounts. It handles profile creation, updates, search functionality, and maintains social graphs for following/blocking relationships. The service also integrates with KYC providers for identity verification and supports GDPR compliance with data export and deletion capabilities. 
 
## API Endpoints 
 
### Profile Management 
-	`GET /profiles/{id}` - Get a user profile by ID 
-	`GET /profiles/{id}/privacy` - Get a user profile with privacy controls applied 
-	`PATCH /profiles/{id}` - Update a user profile 
-	`GET /profiles/resolve?handle={handle}` - Resolve a profile by handle 
-	`GET /profiles/search?q={query}&limit={limit}` - Search profiles by query term 
 
### Profile Verification & Compliance 
-	`POST /profiles/{id}/kyc` - Submit a KYC request for identity verification 
-	`GET /profiles/{id}/verification` - Get user verification details 
-	`GET /profiles/{id}/export` - Export user data for GDPR compliance 
-	`DELETE /profiles/{id}` - Delete user data for GDPR compliance 
 
### Social Features 
-	`POST /profiles/{id}/follow` - Follow a user 
-	`DELETE /profiles/{id}/follow` - Unfollow a user 
-	`GET /profiles/{id}/followers?limit={limit}` - Get followers of a user 
-	`GET /profiles/{id}/following?limit={limit}` - Get users that a user is following 
-	`GET /profiles/{id}/is-following?targetId={targetId}` - Check if a user is following another user 
-	`POST /profiles/{id}/block` - Block a user 
-	`DELETE /profiles/{id}/block` - Unblock a user 
-	`GET /profiles/{id}/blocked` - Get blocked users 
-	`GET /profiles/{id}/is-blocked?targetId={targetId}` - Check if a user is blocked by another user 
 
### User Preferences 
-	`PATCH /profiles/{id}/preferences` - Update user preferences 
-	`GET /profiles/{id}/completeness` - Get profile completeness score 
-	`POST /profiles/{id}/completeness` - Calculate and update profile completeness 
 
### Payout Accounts 
-	`POST /profiles/{id}/payouts` - Add a payout account 
-	`GET /profiles/{id}/payouts` - Get payout accounts for a user 
 
### Audit & Monitoring 
-	`GET /profiles/{id}/audit` - Get profile audit log 
 
## Background Jobs 
 
### KYCStatusPoller 
Periodically polls KYC providers for status updates on pending verification requests. Checks the status of submitted KYC requests and updates the user's verification status accordingly. Runs at configurable intervals to ensure timely processing of verification requests. 
 
### ProfileMetricsSnapshotter 
Takes periodic snapshots of profile metrics such as follower counts, following counts, and reputation scores. Stores these metrics for analytics and monitoring purposes. Helps track user engagement and profile growth over time. 
 
### ProfileCacheInvalidator 
Invalidates cached profile data when profiles are updated to ensure data consistency. 
Monitors profile changes and triggers cache invalidation events to keep cached data fresh. 
 
### AuditLogCompactor 
Compacts and archives old audit log entries to maintain database performance. Reduces the size of audit logs while preserving important historical data for compliance purposes. 
 
## Integrations 
 
### PostgreSQL Database 
Primary data store for user profiles, social connections, verification requests, and preferences. Uses PostgreSQL for its reliability and ACID compliance. 
 
### Redis Cache 
Used for caching frequently accessed profile data to improve performance. Reduces database load and improves response times for profile lookups. 
 
### Kafka 
Used for event streaming and asynchronous processing of profile updates and social graph changes. Enables decoupling of profile operations from other services. 
 
### AI Gateway 
Integrates with the AI Gateway for content moderation, embedding generation, and candidate ranking. Enhances profile functionality with AI-powered features. 
 
### KYC Providers (Jumio, Trulioo, Onfido) 
Integrates with third-party KYC providers for identity verification. Supports multiple providers for redundancy and global coverage. 
 
## Utilities & Libraries 
 
### JWTAuthService 
Handles JWT-based authentication for secure API access. Validates authentication tokens and extracts user context for authorization checks. 
 
### AdvancedRateLimitService 
Implements advanced rate limiting to prevent abuse of profile endpoints. Protects the service from spam and denial-of-service attacks. 
 
### SimpleRBACService 
Provides Role-Based Access Control for profile operations. Ensures users can only access and modify their own profile data. 
 
### RedisCacheService 
Manages caching of profile data in Redis for improved performance. Handles cache invalidation and data consistency. 
 
### AESCryptoService 
Provides encryption services for sensitive profile data. Encrypts payout account information and other sensitive user data. 
 
### SimpleMetricsService 
Collects and exposes metrics for monitoring profile service performance. Tracks key indicators such as response times and error rates. 
 
## Configurable Options 
 
### Privacy Settings 
Configurable privacy controls for profile visibility, search visibility, and contact visibility. Users can control who can see their profile information. 
 
### Rate Limits 
Adjustable rate limits for API endpoints to prevent abuse. Different limits for various operations based on their sensitivity and resource usage. 
 
### KYC Integration 
Configurable KYC providers and verification levels. Supports different verification requirements for different user types or jurisdictions. 
 
### Cache TTL 
Configurable cache expiration times for different types of profile data. Balances performance with data freshness requirements. 
 
### Profile Completeness 
Configurable weights for different profile fields when calculating completeness scores. Allows customization of what constitutes a "complete" profile. 
 
## Domain Models 
 
### Profile 
Main entity representing a user profile with the following attributes: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	displayName: User's display name 
-	handle: Unique username/handle 
-	bio: User biography 
-	avatarRef: Reference to avatar image 
-	privacyFlags: Privacy settings for search, profile, and contact visibility 
-	metricsSnapshot: Cached metrics including followers, following, posts, and reputation 
-	preferences: User preferences for language, timezone, notifications, and theme 
-	version: Version number for optimistic locking 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
-	deletedAt: Deletion timestamp (for soft deletes) 
 
### KYCRequest 
Entity representing a Know Your Customer verification request: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	providerId: KYC provider identifier (Jumio, Trulioo, Onfido, etc.) 
-	kycLevel: Verification level (level_1, level_2, level_3) 
-	status: Current status (pending, submitted, verified, rejected, failed) 
-	resultMeta: Provider-specific result data 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### PayoutAccount 
Entity representing a user's payout account for monetization: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	encryptedAccountDataRef: Reference to encrypted account data in secure storage 
-	accountType: Account type (bank, paypal, stripe, etc.) 
-	status: Account status (active, inactive, suspended) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
Following 
Entity representing a following relationship between users: 
-	id: Unique identifier 
-	followerId: User ID of the follower 
-	followingId: User ID of the user being followed 
-	createdAt: Creation timestamp 
 
### Blocking 
Entity representing a blocking relationship between users: 
-	id: Unique identifier 
-	blockerId: User ID of the blocker 
-	blockedId: User ID of the user being blocked 
-	createdAt: Creation timestamp 
 
### ProfileCompleteness 
Entity tracking profile completeness metrics: 
-	profileId: Associated profile ID 
-	completenessScore: Completeness percentage (0-100) 
-	missingFields: List of missing required fields 
-	lastCalculated: Timestamp of last calculation 
 
# User Settings Privacy Service 
 
## Overview 
The User Settings & Privacy Service manages user preferences, privacy settings, connected accounts, and handles Data Subject Requests (DSR) for GDPR, CCPA, and other privacy compliance requirements. It provides secure storage of user settings with encryption for sensitive data like OAuth tokens, and implements comprehensive privacy controls for data export, deletion, and correction requests. 
 
## API Endpoints 
 
### Settings Management 
-	`GET /settings` - Get user settings including privacy, notifications, ad preferences, and feature flags 
-	`PUT /settings` - Update user settings with partial updates for privacy, notifications, ad preferences, and feature flags 
 
### OAuth Account Management 
-	`POST /settings/oauth/link` - Link a connected account with OAuth token 
-	`POST /settings/oauth/unlink` - Unlink a connected account 
Data Subject Requests (DSR) 
-	`POST /settings/dsr/export` - Request data export 
-	`POST /settings/dsr/delete` - Request data deletion with MFA verification 
-	`POST /settings/dsr/delete/mfa-challenge` - Initiate MFA challenge for deletion 
-	`POST /settings/dsr/mfa-verify` - Verify MFA challenge 
-	`POST /settings/dsr/correct` - Request data correction 
-	`POST /settings/dsr/export/{id}/download-token` - Generate download token for export package 
-	`GET /settings/dsr/export/download` - Download export package using token 
-	`GET /settings/dsr/requests` - Get user's DSR requests with pagination 
 
## Background Jobs 
 
### DSRProcessor 
Processes Data Subject Requests in the background, handling export, deletion, and correction requests. Implements legal hold checking before processing deletions and propagates changes through Kafka events. Processes requests in batches and tracks metrics for monitoring. 
 
### OAuthTokenRotator 
Rotates OAuth tokens for connected accounts to maintain security and prevent token expiration. Periodically refreshes access tokens using refresh tokens and updates encrypted token storage. 
 
## Integrations 
 
### PostgreSQL Database 
Primary data store for user settings, privacy preferences, connected accounts, and DSR requests. Uses PostgreSQL for its reliability and ACID compliance. 
 
### Redis Cache 
Used for caching frequently accessed settings and storing temporary data like DSR download tokens. Provides fast access to user settings with appropriate TTL expiration. 
 
### Kafka 
Used for event streaming and propagation of DSR-related changes to other services. Enables real-time enforcement of privacy requests across the platform. 
 
### AWS S3 
Stores exported user data packages for DSR requests. Generates presigned URLs for secure download of export packages. 
OAuth Providers 
Integrates with external OAuth providers for account linking functionality. Securely stores encrypted OAuth tokens for connected accounts. 
 
## Utilities & Libraries 
 
### JWTService 
Handles JWT-based authentication for secure API access. Validates authentication tokens and extracts user context. 
 
### RBACService 
Provides Role-Based Access Control for settings operations. Ensures users can only access and modify their own settings. 
 
### MFAService 
Implements Multi-Factor Authentication for sensitive operations like account deletion. Requires additional verification for critical actions. 
 
### AESCryptoService 
Provides encryption services for sensitive data like OAuth tokens. Encrypts tokens before storage and decrypts when needed. 
 
### S3Service 
Manages storage and retrieval of exported user data packages. Handles upload and download operations with presigned URLs. 
 
### LegalHoldService 
Checks for legal holds before processing deletion requests. Prevents deletion of data that is subject to legal proceedings. 
 
### NotificationService 
Sends notifications to users about DSR request status and other settings-related events. 
 
## Configurable Options 
 
### Privacy Settings 
Configurable privacy controls for search visibility, feed visibility, ad personalization, and data sharing preferences. 
 
### Notification Preferences 
Granular notification settings for email (marketing, updates, security) and push notifications (messages, mentions, comments). 
 
 
### Ad Preferences 
Controls for personalized advertising and third-party data sharing. 
 
### Feature Flags 
User-specific feature flags for enabling/disabling experimental features. 
 
### Connected Accounts 
Management of linked OAuth accounts with automatic token rotation. 
 
### Consent Tracking 
Tracking of user consent timestamps for privacy policy, terms of service, and other agreements. 
 
## Domain Models 
 
### UserSettings 
Main entity representing user settings with the following attributes: 
-	user_id: Unique user identifier 
-	privacy: Privacy settings including search visibility, feed visibility, ad personalization, and data sharing 
-	notifications: Notification preferences for email and push notifications 
-	ad_prefs: Advertising preferences for personalization and third-party sharing 
-	feature_flags: User-specific feature flags 
-	connected_accounts: Map of connected OAuth accounts with encrypted tokens 
-	consent_timestamps: Timestamps for various user consents 
-	created_at: Creation timestamp 
-	updated_at: Last update timestamp 
 
### ConnectedAccount 
Entity representing a connected OAuth account: 
-	provider: OAuth provider name 
-	account_id: Provider-specific account identifier 
-	encrypted_token: Encrypted OAuth token (preferred storage method) 
-	token: Plaintext OAuth token (deprecated) 
-	expires_at: Token expiration timestamp 
-	connected_at: Account connection timestamp 
-	last_verified: Last verification timestamp 
-	requires_reauth: Flag indicating if re-authentication is required 
-	scopes: OAuth scopes granted to the connection 
 
### DSRRequest 
Entity representing a Data Subject Request: 
-	id: Unique request identifier 
-	user_id: Associated user identifier 
-	type: Request type (export, delete, correct) 
-	scope: Scope of the request 
-	status: Current status (pending, processing, completed, failed) 
-	requested_at: Request submission timestamp 
-	completed_at: Request completion timestamp 
-	region: User's geographic region for compliance purposes 
 
### ConsentAudit 
Entity tracking user consent actions: 
-	id: Unique audit entry identifier 
-	user_id: Associated user identifier 
-	consent_type: Type of consent given 
-	action: Action taken (grant, revoke, update) 
-	timestamp: When the action occurred 
-	ip_address: IP address of the user 
-	user_agent: Browser/user agent information 
 
### PrivacySettings 
Structure defining user privacy preferences: 
-	search_visibility: Whether the user appears in search results 
-	feed_visibility: Visibility level for user's feed (public, followers_only, private) 
-	ad_personalization: Whether to personalize ads based on user data 
-	data_sharing: Whether to share data with third parties 
 
### NotificationPreferences 
Structure defining user notification preferences: 
-	email: Email notification preferences (marketing, updates, security) 
-	push: Push notification preferences (messages, mentions, comments) 
 
# Video Service 
 
The Video Service provides a comprehensive video infrastructure for the Nexliox platform, supporting resumable uploads, transcoding, HLS packaging, thumbnail & caption generation, CDN signed manifests, view tracking, anti-fraud measures, and copyright detection. It handles the complete video lifecycle from upload to publication, including content moderation, rights management, and analytics. 
 
## API Endpoints 
System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "video", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
#### GET /version 
Get service version. 
-	**Purpose**: Retrieve the current version of the service. 
-	**Response**: `{ "version": "string" }` 
-	**File**: `src/presentation/routes.ts` 
 
### Video Management 
-	`GET /videos/{id}` - Get video by ID with detailed metadata 
-	`POST /videos/upload-init` - Initialize video upload with filename and content type 
-	`POST /videos/upload-complete` - Complete video upload process 
-	`GET /videos/{id}/manifest` - Get video manifest for streaming 
-	`POST /videos/{id}/caption-request` - Request captions for a video 
-	`GET /videos/playlist-patterns` - Get available playlist patterns 
-	`POST /videos/fingerprint-match` - Match video fingerprint against copyright database 
 
### Upload Operations 
-	`POST /upload-init` - Initialize upload process 
-	`POST /upload-complete` - Complete upload process 
-	`POST /copyright/dispute` - File copyright dispute for matched content 
 
### Collaborative Videos 
-	`POST /collaborative-video/init` - Initialize collaborative video project 
-	`POST /collaborative-video/{id}/invite` - Invite collaborators to a video project 
-	`POST /collaborative-video/{id}/accept` - Accept invitation to collaborate 
-	`POST /collaborative-video/{id}/decline` - Decline invitation to collaborate 
-	`POST /collaborative-video/{id}/submit` - Submit collaborative video for processing 
-	`GET /collaborative-video/{id}` - Get collaborative video details 
-	`GET /collaborative-video/user/{userId}` - Get user's collaborative videos 
 
### Scheduled Videos 
-	`POST /scheduled-video/create` - Create scheduled video 
-	`PUT /scheduled-video/{id}` - Update scheduled video 
-	`DELETE /scheduled-video/{id}` - Delete scheduled video 
-	`GET /scheduled-video/{id}` - Get scheduled video details 
-	`GET /scheduled-video/user/{userId}` - Get user's scheduled videos 
-	`POST /scheduled-video/{id}/publish` - Immediately publish scheduled video 
 
### Super Chat 
-	`POST /superchat/send` - Send Super Chat message during live stream 
-	`GET /superchat/video/{videoId}` - Get Super Chat messages for a video 
-	`GET /superchat/user/{userId}` - Get user's Super Chat messages 
-	`DELETE /superchat/{id}` - Delete Super Chat message 
 
### DRM Protection 
-	`POST /drm/enable` - Enable DRM protection for a video 
-	`POST /drm/disable` - Disable DRM protection for a video 
-	`GET /drm/status/{videoId}` - Get DRM status for a video 
 
### Geo-Restrictions 
-	`POST /georestrict/set` - Set geo-restrictions for a video 
-	`DELETE /georestrict/remove/{videoId}` - Remove geo-restrictions for a video 
-	`GET /georestrict/check` - Check if video is accessible from a region 
 
### Copyright Management 
-	`POST /copyright/report` - Report copyright infringement 
-	`GET /copyright/matches/{videoId}` - Get copyright matches for a video 
-	`POST /copyright/dispute` - File copyright dispute 
 
### Data Retention 
-	`POST /data-retention/policy` - Set data retention policy for user content 
-	`GET /data-retention/policy/{userId}` - Get data retention policy for user 
 
### Compliance Endpoints 
-	`POST /dsr/user/{userId}/delete` - Delete user data for compliance (admin only) - `GET /dsr/user/{userId}/export` - Export user data for compliance (admin only) 
-	`POST /dsr/user/{userId}/anonymize` - Anonymize user data for compliance (admin only) 
 
## Background Jobs 
TranscodingWorker 
Processes video transcoding jobs to convert uploaded videos into multiple formats and resolutions. Supports both CPU and GPU-based transcoding with FFmpeg. Automatically generates different quality profiles for adaptive streaming. 
 
### ViewAggregator 
Aggregates video view data by deduplicating heartbeat events and computing view credits based on viewing thresholds. Updates video view counts and exports analytics data to ClickHouse for reporting. 
 
### ThumbnailGenerator 
Generates thumbnails and preview images for videos at various timecodes. Creates multiple thumbnail sizes for different UI contexts and stores them in cloud storage. 
 
### CaptioningWorker 
Generates captions for videos using AI-powered speech recognition. Processes audio tracks to create subtitle files in multiple formats and languages. 
 
### FingerprintMatcher 
Matches video fingerprints against a database of copyrighted content to detect potential infringements. Uses audio and visual fingerprinting techniques to identify matches. 
 
### FraudDetectionWorker 
Detects and prevents fraudulent view activity through behavioral analysis and anomaly detection. Identifies bot traffic, click farms, and other manipulative viewing patterns. 
 
### ScheduledVideoExecutor 
Executes scheduled video publishing tasks at their designated times. Handles the automated release of time-sensitive content. 
 
### DRMEnforcer 
Enforces Digital Rights Management policies for protected content. Ensures only authorized users can access DRM-protected videos. 
 
### GeoRestrictionEnforcer 
Enforces geographic restrictions on video content. Blocks access to videos based on user location according to configured policies. 
 
### AIContentAnalyzer 
Analyzes video content using AI to detect inappropriate material, violence, or other policy violations. Automatically flags content that requires human review. 
 
DisputeResolutionWorker 
Processes copyright disputes and infringement reports. Facilitates the resolution workflow between content creators and rights holders. 
 
### AuditLogCleanupJob 
Cleans up old audit log entries to maintain database performance. Archives or deletes audit records according to retention policies. 
 
### TranscodingPoolManager 
Manages pools of transcoding workers to optimize resource utilization. Dynamically scales transcoding capacity based on demand and system load. 
 
## Integrations 
 
### MinIO/S3 Storage 
Cloud storage for video files, thumbnails, and transcoded variants. Provides scalable object storage with built-in CDN integration. 
 
### FFmpeg 
Video processing library for transcoding, format conversion, and media manipulation. Used for generating multiple quality profiles and adaptive streaming manifests. 
 
### ClickHouse 
Analytics database for storing and querying video view statistics, engagement metrics, and user behavior data. 
 
### Redis Cache 
In-memory cache for frequently accessed video metadata, manifests, and session data. Improves performance for hot content. 
 
### Kafka 
Event streaming platform for distributing video processing events, view notifications, and system alerts to other services. 
 
### Cassandra 
Database for storing video metadata, user preferences, and collaborative video projects. Provides high availability and linear scalability. 
 
### AI Gateway 
Integration with AI services for content analysis, caption generation, and copyright detection. Leverages machine learning models for automated content moderation. 
CDN 
Content Delivery Network for distributing video content globally. Provides low-latency streaming with edge caching and adaptive bitrate delivery. 
 
## Utilities & Libraries 
 
### TUSServer 
Implementation of the Tus protocol for resumable file uploads. Enables reliable large file transfers with automatic retry and resume capabilities. 
 
### ManifestService 
Generates HLS and DASH manifests for adaptive streaming. Creates playlist files that enable seamless quality switching during video playback. 
 
### DRMService 
Manages Digital Rights Management for premium content. Integrates with Widevine, PlayReady, and FairPlay DRM systems. 
 
### StorageService 
Abstracts cloud storage operations for uploading, downloading, and managing video files. Provides a unified interface for different storage backends. 
 
### FFmpegService 
Wrapper around FFmpeg for video processing operations. Handles transcoding, format conversion, and media analysis tasks. 
 
### AIGatewayClient 
Client for communicating with AI services for content analysis, captioning, and copyright detection. 
 
### RedisCacheService 
Provides caching functionality for video metadata and session data to improve performance. 
 
### RedisRateLimitService 
Implements rate limiting for API endpoints to prevent abuse and ensure fair resource allocation. 
 
### GPUDetectionService 
Detects and manages GPU resources for accelerated video processing. Optimizes transcoding performance using hardware acceleration. 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3004) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL/Cassandra connection URL 
-	**DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
 
#### Kafka Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### Storage Configuration 
-	**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
-	**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY** - Storage access key 
-	**STORAGE_SECRET_KEY** - Storage secret key 
 
#### AI Integration Configuration 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### CDN Configuration 
-	**CDN_URL** - CDN base URL for content delivery 
-	**CDN_SIGNING_KEY** - Key for generating signed URLs 
 
#### Security Configuration 
**JWT_SECRET** - JWT signing secret 
**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
Video Profiles 
Multiple transcoding profiles for different quality levels: - 240p, 360p, 480p, 720p, 1080p, 4K resolutions 
-	Various bitrate options for different network conditions 
-	Support for both progressive and adaptive streaming 
 
### Storage Policies 
Configurable storage policies for video retention, backup, and archiving. Automatic tiering of content based on age and popularity. 
 
### DRM Settings 
Flexible DRM configuration with support for multiple providers: 
-	Widevine for Chrome and Android 
-	PlayReady for Edge and Internet Explorer 
-	FairPlay for Safari and iOS 
 
### Geo-Restriction Rules 
Comprehensive geo-blocking capabilities with allowlists and blocklists. Supports country-level and regional restrictions. 
 
### View Credit Thresholds 
Configurable rules for determining when a view should be credited: 
-	Short videos (≤3 minutes): 20 seconds or 50% watched 
-	Long videos: 30 seconds or 50% watched (whichever is smaller) 
 
### Copyright Detection 
Adjustable sensitivity settings for copyright fingerprint matching. Configurable actions for detected matches (block, monetize, track). 
 
## Domain Models 
 
### Video 
Main entity representing a video with the following attributes: 
-	id: Unique identifier 
-	userId: Owner user ID 
-	title: Video title 
-	description: Video description duration: Video duration in seconds 
storageRefs: References to stored video files (original, transcoded variants, thumbnail) captionsRef: Reference to captions file 
viewCounts: View statistics (total and credited views) drm: DRM protection settings 
-	geoRestrictions: Geographic access restrictions 
-	status: Processing status (processing, published, blocked, deleted) 
-	visibility: Content visibility (public, followers_only, private) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### TranscodingJob 
Entity representing a video transcoding task: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	profile: Target transcoding profile 
-	status: Job status (pending, processing, completed, failed) 
-	priority: Processing priority 
-	assignedWorker: Worker assigned to process the job 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### VideoView 
Entity representing a video view event: 
-	id: Unique identifier 
-	videoId: Associated video ID - userId: Viewing user ID 
-	sessionId: Session identifier 
-	playbackPosition: Position where playback occurred 
-	viewportFraction: Fraction of video visible in viewport 
-	userAgent: Browser/device information 
-	ipAddress: Viewer's IP address 
-	counted: Whether this view counts toward statistics 
-	createdAt: Creation timestamp 
 
### CollaborativeVideo 
Entity representing a collaborative video project: 
-	id: Unique identifier 
-	ownerId: Project owner ID 
-	title: Project title 
-	description: Project description 
-	collaborators: List of invited collaborators submissions: Submitted video segments 
status: Project status (draft, submitted, processing, published) 
deadline: Submission deadline createdAt: Creation timestamp updatedAt: Last update timestamp ### ScheduledVideo 
Entity representing a video scheduled for future publication: 
-	id: Unique identifier 
-	userId: Owner user ID 
-	videoId: Associated video ID 
-	title: Scheduled title 
-	description: Scheduled description 
-	publishAt: Scheduled publication time 
-	visibility: Scheduled visibility setting 
-	status: Scheduling status (scheduled, published, cancelled) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### SuperChat 
Entity representing a paid chat message during live streaming: 
-	id: Unique identifier 
-	videoId: Associated video/live stream ID 
-	userId: Sending user ID 
-	amount: Payment amount 
-	currency: Payment currency 
-	message: Chat message content 
-	color: Display color preference 
-	createdAt: Creation timestamp 
 
### CopyrightMatch 
Entity representing a detected copyright match: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	referenceId: Reference content ID 
-	matchScore: Confidence score of the match 
-	policy: Applied copyright policy 
-	status: Match status (detected, disputed, resolved) 
-	createdAt: Creation timestamp 
 
### CopyrightDispute 
Entity representing a copyright dispute filed by a content creator: id: Unique identifier matchId: Associated copyright match ID filerUserId: User who filed the dispute reason: Reason for the dispute description: Detailed explanation 
 
-	evidenceUrls: Supporting evidence files 
-	status: Dispute status (filed, reviewed, resolved) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### GeoRestriction 
Entity representing geographic access restrictions for content: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	allowedRegions: List of allowed country codes 
-	blockedRegions: List of blocked country codes 
-	whitelistMode: Whether to use allowlist (true) or blocklist (false) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
and the user flow will be like this from the shell app to the mini app , c:\Nexliox\assect\pngs\Screenshot 2025-12-19 103935.png 
# Nexliox Software Requirements Specification (SRS) 
 
| Attribute | Value | 
| --- | --- | 
| Product Name | Nexliox | 
| Product Type | Next Generation Privacy-First Social Platform | 
| Version | 1.0 (Complete & Locked) | 
| Status | Production Ready Requirements Baseline | 
| Ownership | Nexliox Core Product & Engineering Team | 
| Last Updated | 2026-01-11 | 
 
--- 
 
## Table of Contents 
 
1. [Introduction & Product Definition](#1-introduction--product-definition)    - 1.1 Purpose 
-	1.2 Product Overview 
-	1.3 Product Vision 
-	1.4 Goals & Target Audience 
-	1.5 Unique Value Proposition 
 
2. [System Overview & Architecture Scope](#2-system-overview--architecture-scope) 
-	2.1 High-Level Architecture 
-	2.2 Key Components 
-	2.3 Shell vs Mini-Apps 
-	2.4 Logical Subsystems (7+1) 
-	2.5 Deployment & Technology Scope 
-	2.6 Integration Scope 
-	2.7 Out of Scope (v1) 
 
3. [User Roles & Permissions Model](#3-user-roles--permissions-model) 
-	3.1 Identity Structure 
-	3.2 User Roles 
-	3.3 Admin Roles 
-	3.4 Permissions Matrix (High Level) 
-	3.5 Persona vs Account Permissions 
-	3.6 Role Lifecycle 
 
4. [Assumptions, Constraints & Design 
Principles](#4-assumptions-constraints--design-principles) 
-	4.1 Assumptions 
-	4.2 Constraints 
-	4.3 Design Principles 
 
5. [Functional Requirements (FR)](#5-functional-requirements-fr) 
-	5.0 Page Existence Requirement (FR-PX1) 
-	5.1 Mini-App Page Sets 
-	5.2 Adaptive, Mood-Aware Feed (FR-MF1–FR-MF7) 
-	5.3 Bond-Building Social Rituals (FR-SR1–FR-SR8) 
-	5.4 Identity Layers (FR-ID1–FR-ID6) 
-	5.5 Modular Content Formats (FR-CF1–FR-CF6) 
-	5.6 Real-Time Social Spaces (FR-RS1–FR-RS7) 
-	5.7 Hyper-Local Discovery (FR-HD1–FR-HD6) 
-	5.8 AI Social Companion (FR-AC1–FR-AC6) 
-	5.9 Gamified Growth (FR-GG5) 
-	5.10 Radical Privacy & Control (FR-RP1–FR-RP5) 
-	5.11 Novelty Engine (FR-NE1–FR-NE5) 
-	5.12 Account & Identity Base (FR-A1–FR-A4) 
-	5.13 Privacy Base (FR-P1–FR-P3) 
-	5.14 Content Lifecycle (FR-C1–FR-C5) 
-	5.15 Media & AI Tools (FR-M1–FR-M4) 
-	5.16 Feed & Discovery Base (FR-F1–FR-F3) 
-	5.17 Monetization & Economy (FR-E1–FR-E3) 
-	5.18 Moderation & Safety (FR-S1–FR-S3) 
-	5.19 Security & Data Handling (FR-Sec1–FR-Sec3) 
 
6. [Non-Functional Requirements (NFR)](#6-non-functional-requirements-nfr) 
-	6.1 Scalability & Availability (NFR-SC1–NFR-SC3) 
-	6.2 Security & Privacy (NFR-SEC1–NFR-SEC5) 
-	6.3 Maintainability & Observability (NFR-MNT1–NFR-MNT3) 
-	6.4 Usability (NFR-UX1–NFR-UX3) 
-	6.5 Internationalization (NFR-I18N1–NFR-I18N2) 
-	6.6 Size & Resource Constraints (NFR-SIZE1, NFR-MEM1) 
 
7. [Security, Privacy & Compliance](#7-security-privacy--compliance) 
-	7.1 Security Architecture 
-	7.2 Privacy Controls 
-	7.3 Compliance 
-	7.4 Threat Modeling 
-	7.5 Moderation & Safety Compliance 
-	7.6 Data Governance & Access Control 
-	7.7 Incident Response & Recovery 
 
8. [Moderation, Governance & Safety](#8-moderation-governance--safety) 
-	8.1 Philosophy 
-	8.2 Moderation Layers 
-	8.3 AI Safety Systems 
-	8.4 Community Governance 
-	8.5 Workflows 
-	8.6 Real-Time Safety 
-	8.7 Persona-Aware Safety 
-	8.8 Platform Policies 
-	8.9 Transparency & Rights 
-	8.10 Creator Safety 
 
9.	[UX Flows & Screen Mapping](#9-ux-flows--screen-mapping) 
 
10.	[Testing Strategy & Acceptance Criteria](#10-testing-strategy--acceptance-criteria)     - 10.1 Testing Rationale 
-	10.2 Testing Types 
-	10.3 Acceptance Criteria 
 
11. [Out-of-Scope & Future Enhancements](#11-out-of-scope--future-enhancements)     - 11.1 Out-of-Scope (V1) 
    - 11.2 Future Enhancements 
 
12. [Final Product Vision (Locked)](#12-final-product-vision-locked)     - 12.1 Social Operating System 
-	12.2 Differentiators 
-	12.3 Long-Term Goal 
-	12.4 Vision Lock 
 
## Microservices Features 
 
-	[AI Gateway Service](#features-of-ai-gateway-service) 
-	[Auth Service](#features-of-auth-service) 
-	[Chat & Calls Service](#features-of-chat--calls-service) 
-	[Community & Live Service](#features-of-community--live-service) 
-	[Content Creation Service](#features-of-content-creation-service) 
-	[Creator Studio & Analytics Service](#creator-studio--analytics-service-features) 
-	[E-Commerce Service](#e-commerce-service-features) 
-	[Events & Scheduling Service](#events--scheduling-service-features) 
 
--- 
 
## 1. Introduction & Product Definition 
 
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
-	**Modular** mini-apps inside a cohesive shell. 
-	**AI Native** personalization, moderation, creation. 
-	**Privacy-Centric** controls, encryption, compliance. 
-	**Scalable** microservices, event-driven, cloud-native. 
-	**Future-Proof** extensibility to AR, voice, immersive. 
 
### 1.4 Goals & Target Audience 
Goals include unifying digital behaviors, empowering creators/communities, new rituals, safe environments, multi-layered economy, adaptive experiences. Target audiences span everyday users, creators, professionals, community builders, sellers/brands, educators, and hyper-local organizers. 
 
### 1.5 Unique Value Proposition 
One account unlocks all expression modes across adaptive feeds, AI creation/companionship, integrated marketplace, and frictionless modularity. Nexliox is a privacy-first social operating system, not a single-purpose app. 
 
--- 
 
## 2. System Overview & Architecture Scope 
 
### 2.1 High-Level Architecture 
Nexliox uses an enterprise-grade monorepo with distinct backend/front-end platforms, 22+ microservices, generated SDKs, and shared packages. Deployment leverages Kubernetes, ArgoCD, Helm, Terraform, and GitOps. 
 
``` 
Nexliox/ 
├── .githooks/ 
├── .github/ 
├── archives/ 
│   └── security/tools/trivy-bin/contrib/ 
├── assect/ (assets, includes full user flow PNG) 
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
-	**Backend Services (22):** ai-gateway, auth-service, chat-calls-service, community-live-service, content-creation-service, creator-studio-analytics-service, ecommerce-service, events-scheduling-service, help-support-service, job-search-service, knowledge-qa-service, monetization-ads-service, payments-orchestration-service, recommendation-engine, search-discovery-service, social-feed-service, social-graph-service, story-status-service, user-notification-service, user-profile-service, user-settings-privacy-service, video-service. 
-	**Deployment Architecture:** Terraform (IaC), Kubernetes + Helm, ArgoCD GitOps, observability stack (Prometheus, Grafana, Jaeger, Loki). 
-	**Development Practices:** pnpm monorepo, shared libraries, generated SDKs, environment-specific configs. 
-	**Tech Stack:** Node.js/TypeScript backend, web/mobile front-end, AWS infra (EKS, RDS, etc.), Docker containers, GitHub CI/CD. 
-	**Operational Pillars:** 1) GitHub/CI-CD, 2) Backend, 3) Frontend, 4) API orchestration, 5) Deployment. 
 
### 2.3 Shell vs Mini-Apps 
The Shell owns identity, privacy, safety, economy, rituals, AI companion, notifications, real-time spaces, hyper-local discovery, moderation, and navigation. Mini-apps (QuickCast, Questora, ProLink, StreamSphere, VisionDesk, Pixora, Pinglo, NexMart, HiveSphere) plug into shell services and must comply with shared rules. 
 
### 2.4 Logical Subsystems (7+1) 
1.	Identity & Access   
2.	Content & Interaction   
3.	Media & AI   
4.	Feed & Discovery   
5.	Real-Time & Communication   
6.	Economy & Monetization   
7.	Community & Governance   
8.	Platform & Infrastructure 
 
### 2.5 Deployment & Technology Scope - Mobile (Android/iOS) + responsive web. 
-	REST/GraphQL APIs, auth lifecycle, business logic, WebSockets, background jobs, media handling, AI integration, ML pipelines, data warehousing. 
 
### 2.6 Integration Scope 
Abstracted internal services integrate with payments (UPI, Paytm, banks), KYC providers, FCM/APNs, observability stack, optional AI vendors. Domain features never call third parties directly. 
 
### 2.7 Out of Scope (v1) 
No full AR/VR worlds, desktop clients, cross-posting, blockchain governance, advanced brand CRM/ads, third-party plugin marketplace. 
 
--- 
 
## 3. User Roles & Permissions Model 
 
### 3.1 Identity Structure 
-	**Account (root):** Auth credentials, settings, billing, personas. 
-	**Persona:** Configurable identity layer (public, close-circle, anonymous). Includes profile attributes, visibility, allowed surfaces. 
-	**Session Identity:** Active persona + context (Shell/Mini-app). All actions tagged to persona. 
 
### 3.2 User Roles 
-	**General User:** Create/manage personas, browse feeds, create content, use AI tools, join communities/chats, manage privacy, earn coins. 
-	**Creator:** Access VisionDesk, monetization, channels/series, advanced AI tools, creator analytics. 
-	**Seller/Merchant:** Manage storefronts, pricing, inventory, payouts, merchant dashboard. 
-	**Community Owner/Moderator:** Manage communities, membership, rules, moderation, governance. 
-	**Skill Room Host:** Schedule paid sessions, track attendance, distribute materials. 
 
### 3.3 Admin Roles 
-	**Global Moderator/Safety Operator:** Platform-wide enforcement, overrides, investigations. 
-	**Support Agent:** Limited metadata access, account recovery support. 
-	**System Administrator:** Config management, observability, service keys, background jobs. 
-	**Data Protection Officer (DPO):** KYC vault access, data export/deletion approvals, compliance oversight. 
 
### 3.4 Permissions Matrix (High Level) 
-	Content & Interaction: General users create/manage own content; creators add monetization/analytics; community moderators moderate locally; global moderators override. 
-	Identity & Privacy: All users manage personas; admins override only in severe cases; DPO accesses encrypted compliance data. 
-	Economy & Payouts: General earn/spend coins; creators/sellers withdraw; system admins configure providers. 
-	Moderation & Safety: Users block/report; moderators enforce; global moderators handle escalations. 
-	AI Systems/Safety Layer/Functions: Controlled via internal tooling (details in technical docs). 
 
### 3.5 Persona vs Account Permissions 
Persona controls: visibility, surfaces, block lists, styling. Account controls: auth, MFA, global privacy, KYC, account lifetime/deletion, data export. Persona cannot exceed account privileges (e.g., no payouts without account KYC). 
 
### 3.6 Role Lifecycle 
-	User → Creator: enable monetization/thresholds met (verified contact, KYC if required). 
-	User → Seller: create storefront or paid Skill Room. 
-	User → Community Moderator/Owner: community creation or election. 
-	Moderator → Global Moderator/Admin roles: manual assignment with logging. 
--- 
 
## 4. Assumptions, Constraints & Design Principles 
 
### 4.1 Assumptions 
-	**User/Device:** Majority on Android, including 2 GB RAM devices; variable networks (2G–5G) requiring offline caching and graceful degradation; frequent persona switching; privacy-first expectations; cross mini-app continuity. 
-	**Platform:** All mini-apps run inside shell; all content follows global rules (expiry, view-once, watermarking, download permissions, moderation, persona visibility); AI features are assistive. 
-	**Business:** Creator-first economy, coins→INR payouts at launch (India), NexMart initial focus on digital/lightweight goods, communities drive retention. 
 
### 4.2 Constraints 
-	**Technical:** App ≤ 120 MB, smooth on 4 GB RAM, API latency < 200 ms P95, AES-256 at rest, TLS 1.3 in transit, KYC zero-knowledge vault, high-concurrency real-time features. - **Legal & Compliance:** Right to delete/export, minimal retention, consent-based permissions, compliance with Indian IT laws & GDPR-like privacy, E2E encryption for private chats, sensitive content, view-once media. 
-	**Product:** No bypassing privacy dashboard/persona rules/moderation/content expiry; zero-algorithm mode cannot use behavioral tracking; hyper-local discovery must enforce geohash privacy. 
 
### 4.3 Design Principles 
-	**DP-1 Identity Layered** (public, close-circle, anonymous). 
-	**DP-2 Privacy Default** (invisible mode, view-once, burn-after-reading, zero tracking in zero-algorithm, live permission enforcement). 
-	**DP-3 AI Enhances Relationships** (assistive, not addictive). 
-	**DP-4 Shell-First Architecture** controls shared services. 
-	**DP-5 Modular Microservices.** 
-	**DP-6 Event-Driven System** (analytics, moderation, notifications, AI, novelty engine). 
-	**DP-7 Offline & Low-End Friendly.** 
-	**DP-8 Living Feed** (mood, energy, time, context, identity). 
-	**DP-9 Rituals over Reactions.** 
-	**DP-10 Communities as Micro-Societies.** 
-	**DP-11 Continuous Novelty.** 
-	**DP-12 Proactive Safety.** 
-	**DP-13 Zero-Trust Internal Architecture.** 
 
--- 
## 5. Functional Requirements (FR) 
All FRs map to backend services (platforms/backend/domains/*), frontend modules (platforms/frontend/apps/*), shared packages (packages/shared/*), deployment components (deployment/*) and infrastructure (platforms/backend/infra). Every FR must trace to implementation and tests. 
 
### 5.0 Core Interface & Navigation Architecture (FR-PX1) 
 
**How It Works:** 
The "Page Existence" requirement ensures that every screen functions as an independent but integrated node within the application Shell. It enforces the "Sentient Neo-Futuristic" design language while managing strict resource isolation between mini-apps. 
 
**Algorithm & Technical Logic:** 
1.  **Routing Algorithm (Shell Router):** 
    *   Path Resolution: `nexliox://{mini_app_id}/{page_id}?persona={active_id}`.     *   *Dynamic Loading:* On navigation, check `ModuleCache`. If missing, fetch the specific bundle for the requested Mini-App (Lazy Loading). 
2.  **Context Injection:** 
    *   The Shell injects global context objects (`AuthUser`, `ThemeConfig`, `PrivacySettings`) into the Mini-App's root component at runtime. 
3.  **State Rehydration:** 
*	When returning to a page, `StateRestore` service retrieves the last known scroll position and form data from `LocalStore` to prevent data loss. 
*	*Constraint:* If Persona has changed since last visit, clear state to prevent data leakage. 
4.  **Performance Enforcer:** 
    *   Monitoring loop checks FPS. If FPS < 30 for 2 seconds, disable blur effects and high-fidelity animations automatically (`LowPowerMode`). 
 
### 5.1 Mini-App Page Sets Each list is mandatory. 
 
#### 5.1.1 Pippro (Twitter-style) — 36 Pages (FR-PIP1) 
Home (For You/Following); Explore; Notifications; Messages (DM Inbox); Bookmarks; Lists;
Communities; Profile (own); Profile (other user); More Menu; Tweet Detail; Thread View; 
Compose Tweet; Media Viewer; Poll View; Spaces (Host); Spaces (Listener); Search Results; 
Trending Topic; Hashtag; Topic; Account Settings; Privacy & Safety; Notification Settings; 
Security Settings; Monetization/Premium; Ads Dashboard; Analytics; DM Conversation; Group DM; Message Requests; Login; Signup; Password Reset; Error/Suspended Account; Help & Support. 
#### 5.1.2 StreamSphere (YouTube-style) — 52 Pages (FR-STR1) 
Home; Shorts; Subscriptions; Library; History; Watch Later; Liked Videos; Your Channel; Channel (other); Explore; Trending; Video Watch; Shorts Viewer; Live Stream Watch; 
Premiere Watch; Playlist View; Playlist Editor; Miniplayer; Picture-in-Picture; Search 
Results; Search Filters; Topic/Category; Hashtag; Comments Section; Replies Thread; 
Community Post View; Community Post Creation; Poll View; Account Settings; Privacy 
Settings; Notification Settings; Playback Settings; Language/Region; Subscriptions 
Management; Purchases & Memberships; StreamSphere Studio Dashboard; Content (Videos 
List); Video Upload; Video Details Editor; Analytics (Channel); Comments Moderation; 
Monetization; Copyright/Content ID; Customization (Branding/Layout); Audio Library; Notifications Inbox; Login; Signup; Password Recovery; Restricted/Age-Gated; Error; Help & Support. 
 
#### 5.1.3 HiveSphere (Reddit-style) — 51 Pages (FR-HIV1) 
Home (Best/Hot/New); Popular; All; Explore; Custom Feeds; Saved; History; Profile (own); 
Profile (other); Communities List; Create Community; Post Detail; Post Creation; Comment 
Thread; Media Viewer (Image/Video/GIF); Poll View; Crosspost View; Awards & Reactions; 
Search Results; Search Filters; Subreddit Page; Subreddit Wiki; Subreddit Rules; Flair 
Selection; Hashtag/Topic Page; Notifications Inbox; Messages (DM); Chat (Live); Message 
Requests; User Settings; Profile Settings; Privacy & Safety; Notification Settings; Content 
Preferences; Account Security; Premium (Reddit Gold style); Coins & Awards; Connected 
Apps; Moderator Dashboard; Mod Queue; User Moderation; Content Moderation; Automod 
Configuration; Reports & Insights; Login; Signup; Password Reset; 
Age-Restricted/Quarantined Subreddit; Banned/Suspended Account; Error; Help & Support. 
 
#### 5.1.4 ProLink (LinkedIn-style) — 60 Pages (FR-PRO1) 
Home; My Network; Jobs; Messaging; Notifications; Profile (own); Profile (other); Company 
Pages; Groups; Events; Post Detail; Create Post; Article Reader; Article Editor; Newsletter 
View; Media Viewer (Image/Video/Document); Poll View; Reactions & Comments View; 
Search Results; Search Filters; Hashtag Page; Topic/Skill Page; People Directory; Companies 
Directory; Jobs Discovery; Salary Insights; Job Detail; Job Application Flow; Saved Jobs; Job 
Alerts; Resume Builder; Interview Prep; Message Inbox; Chat Conversation; Group 
Messages; Message Requests; ProLink Learning; Course Player; Creator Mode Dashboard; 
Analytics (Creator); Newsletter Management; Live Events Dashboard; Ads Manager; 
Campaign Creation; Analytics (Ads); Billing & Payments; Lead Gen Forms; Account Settings;
Privacy & Visibility; Notification Settings; Security Settings; Language & Region; Premium Subscriptions; Connections Management; Login; Signup; Password Reset; Restricted/Limited Account; Error; Help & Support. 
 
#### 5.1.5 VisionDesk (YouTube Studio-style) — 52 Pages (FR-VIS1) 
Dashboard; Content (Videos List); Shorts; Live Streaming; Posts (Community); Playlists;
Podcasts; Analytics; Comments; Subtitles; Copyright; Video Upload; Video Details Editor; 
Visibility & Scheduling; Monetization Setup; Audience Settings (Made for Kids/Age 
Restriction); End Screens Editor; Cards Editor; Chapters Editor; Thumbnail Uploader; 
Overview Analytics; Content Analytics; Audience Analytics; Revenue Analytics; Real-Time Analytics; Advanced Analytics; Comments Moderation; Held-for-Review; Mentions & 
Replies; Community Settings; Subtitles List; Add/Edit Subtitles; Auto-Generated Captions; 
Copyright Claims; Content ID Matches; Dispute Management; Monetization Status; Ad 
Suitability; Channel Customization; Branding (Logo/Banner); Basic Info; Feature Eligibility; 
Upload Defaults; Permissions (Managers/Editors); Notifications Inbox; Tasks & Alerts; Payouts & Earnings; Payment Settings; Tax Information; Login (Google Account); Error/Restricted Features; Help & Feedback. 
 
#### 5.1.6 NexMart (Amazon-style) — 77 Pages (FR-NEX1) 
Home; Category Navigation; Deals & Today’s Deals; New Releases; Best Sellers; Prime Hub; 
Gift Cards; Customer Service; Sell on NexMart; Registry; Search Results; Search Filters; 
Category Listing; Brand Storefront; Recommendations; Recently Viewed; Product Detail; 
Image Gallery/Media Viewer; Product Comparison; Questions & Answers; Customer 
Reviews; Seller Information; Add to Cart; Buy Now; Cart; Saved for Later; Checkout – Address; Checkout – Delivery Options; Checkout – Payment; Checkout – Review Order; 
Order Confirmation; Orders List; Order Detail; Track Shipment; Cancel Order; 
Return/Replace Item; Refund Status; Your Account; Login & Security; Addresses; Payment 
Methods; Prime Membership Management; Subscriptions; Your Recommendations; 
Browsing History; Help Center; Contact Customer Service; Chat Support; Return Support 
Flow; Report an Issue; NexMart Pay; NexMart Fresh/Grocery; NexMart Pantry; NexMart 
Music; NexMart Prime Video; Kindle/Books; Audible; Alexa & Devices; Seller Central 
Dashboard; Product Listing Management; Inventory Management; Orders (Seller); 
Advertising Console; Seller Analytics; Brand Registry; Preferences; Notifications; Language & Region; Tax Settings; Privacy & Cookies; Terms & Policies; Login; Signup; Password Recovery; CAPTCHA/Verification; Restricted/Suspended Account; Error Page. 
 
#### 5.1.7 Pixora (Instagram-style) — 56 Pages (FR-PIX1) 
Home; Explore; Reels; Messages (Inbox); Profile (own); Profile (other); Notifications; Create 
(+) Menu; Post Detail; Feed Post Viewer; Carousel Viewer; Reels Viewer; Stories Viewer; Live 
Video Viewer; Media Viewer; Comments Thread; Likes & Reactions; Save/Collections; Create 
Post; Photo Editor; Video Editor; Reel Editor; Story Editor; Live Setup; Drafts; Search Results;
Search Filters; Hashtag Page; Audio/Music Page; Location Page; Chat Conversation; Group 
Chat; Message Requests; Vanish Mode; Account Settings; Privacy & Security; Notification 
Settings; Ads & Promotions; Monetization/Badges; Creator/Professional Dashboard; 
Insights/Analytics; Linked Accounts; Ads Manager; Campaign Creation; Business Profile 
Settings; Shopping; Product Tagging; Orders & Payments; Login; Signup; Password Reset; Two-Factor Authentication; Restricted/Disabled Account; Error; Help Center; Support & Reporting. 
 
#### 5.1.8 Pinglo (WhatsApp-style) — 51 Pages (FR-PIN1) 
Chats List; Updates/Status; Calls; Communities; Archived Chats; Linked Devices; One-to-One 
Chat; Group Chat; Community Chat; Broadcast List; Message Info; Media, Links & Docs 
Viewer; Voice Message Player; Stickers & GIF Picker; Voice Call Screen; Video Call Screen; 
Call History; Group Call; Status Viewer; Status Creation; Photo Capture; Video Capture; Media 
Gallery; Profile (Own); Contact Profile; New Chat/Contacts List; Blocked Contacts; Business 
Profile; Catalog; Product Detail; Cart; Orders; Quick Replies; Settings Home; Account; Privacy; Security; Chats Settings; Notifications; Storage & Data; Linked Devices 
Management; Backup & Restore; Message Requests; Verification/OTP; Backup Progress; Phone Number Entry; OTP Verification; Profile Setup; Terms & Privacy; Error/Banned Account; Help & Support. 
 
#### 5.1.9 Questora (Quora-style) 
Home (For You); Following; Answer Requests; Spaces; Notifications; Profile (own); Profile 
(other); Bookmarks; Drafts; Question Detail; Answer Editor; Answer View; Answer 
Comments; Answer Suggestions; Anonymous Posting; Related Questions; Search Results; Search Filters; Topic Page; Topic Hierarchy; Trending Questions; Spaces Discovery; Space 
Home; Space Posts; Space Members; Space Admin Dashboard; Space Moderation; Ask a 
Question; Create a Post; Draft Management; Post Editor; Account Settings; Privacy Settings; 
Notification Settings; Content Preferences; Blocked Users; Connected Accounts; Monetization (Quora+/Payouts); Writer Stats; Earnings Dashboard; Ad Settings; Login; Signup; Password Reset; Restricted/Collapsed Content Page; Error Page; Help & Support. 
 
### 5.2 Adaptive, Mood-Aware Feed (FR-MF1–FR-MF7) 
 
**How It Works:** 
The feed is not a static list but a living stream that adapts to the user's current emotional state. The Mood Inference Engine runs locally on the device (for privacy) or processes anonymized telemetry on the edge to detect if a user is bored, stressed, or curious, adjusting the content mix in real-time. 
 
**Algorithm & Technical Logic:** 
1.  **Data Collection (Input Node):** 
*	Capture telemetry: `scroll_velocity` (pixels/sec), `dwell_time_ms`, `micro_interactions` (likes, abrupt stops), and `session_time`. 
*	*Constraint:* No PII is attached; inputs are normalized vectors. 
2.  **Inference Cycle (MoodNet):** 
*	Run lightweight classifier: `f(telemetry_vector) -> {MoodState, ConfidenceScore}`. 
*	*States:* `Bored` (high scroll speed, low dwell), `Stressed` (erratic scrolling, quick exits from high-noise content), `Curious` (deep dwell on text), `Neutral`. 
3.  **Re-Ranking Logic:** 
*	Fetch `Batch_B` of 50 candidate items. 
*	Apply weights based on `MoodState`: 
*	*If Bored:* `Weight_Interactive = 1.8`, `Weight_Live = 1.5` (Prioritize novelty).         *   *If Stressed:* `Weight_Calming = 2.0`, `Weight_HighContrast/Loud = 0.0` (Filter unnecessary noise). 
*	Sort `Batch_B` by `FinalScore`. 
4.  **Override Mechanism:** 
    *   If user manually selects "Chill Mode" via UI, set `MoodState = Manual_Chill` and lock for Session Duration. 
 
### 5.3 Bond-Building Social Rituals (FR-SR1–FR-SR8) 
 
**How It Works:** 
"Daily Duo" and similar rituals enforce synchronized participation. Users cannot consume content until they contribute, breaking the passive scrolling loop. 
 
**Algorithm & Technical Logic:** 
1.  **Trigger Event (Scheduler):** 
*	`CronJob` runs at random time `T` for specific time zones. 
*	Select User Pair `(U_A, U_B)` based on `EdgeRank` (interaction frequency). 
2.  **Notification & State Machine:** 
*	Send Push Notification: "Daily Duo Time!". 
*	Initialize State: `Ritual_{ID} = {UserA: PENDING, UserB: PENDING, Locked: TRUE}`. 
3.  **Submission Flow:** 
*	`U_A` uploads content. Store in `Ritual_Bucket` with metadata `visibility=hidden`. 
*	Update State: `Ritual_{ID}.UserA = COMPLETED`. 
*	Check Lock: `if (UserA == COMPLETED && UserB == COMPLETED) -> Unlock`. 
*	*Feedback:* `U_A` sees "Waiting for U_B..." blurred placeholder. 
4.  **Unlock & Expiry:** 
*	Once `Locked == FALSE`, trigger push to `U_A` and `U_B`. Reveal content. 
*	Start `TTL_Timer` (24 hours). On expiry, hard delete content from DB. 
 
### 5.4 Identity Layers (FR-ID1–FR-ID6) 
 
**How It Works:** 
The system decouples "Account" (login) from "Persona" (identity). A user can switch contexts instantly. The backend must isolate data so actions in one persona never bleed into another.
 
**Request Decoration:** 
*	Client Header: `x-nexliox-persona-id: {UUID}`. 
*	Gateway Middleware: Verify that `persona_id` belongs to `user_id` (from JWT). If valid, inject `persona_ctx` into request scope. 
2.  **Data Isolation (Repository Layer):** 
*	*Read/Write Rule:* All database queries must include a `WHERE persona_id = ?` clause. 
*	*Graph Separation:* The Neo4j/GraphDB stores edges as 
`(PersonaA)-[:FOLLOWS]->(PersonaB)`. There is no edge between `AccountA` and `AccountB`. 
3.  **Context Switching (O(1) Complexity):** 
*	Client caches tokens for all active personas. 
*	On Switch UI action: Swap active `auth_token` and `persona_id` in local storage. 
*	Trigger `FeedRefresh` with new `persona_id`. 
*	*Latency:* Zero network calls required for the switch itself. 
 
### 5.5 Modular Content Formats (FR-CF1–FR-CF6) 
 
**How It Works:** 
Posts are not static assets but modular containers (Mini-Apps). Collaborative posts allow multi-user state synchronization. 
 
**Algorithm & Technical Logic:** 
1.  **Structure Definition:** 
    *   Post Object: `{ id, type: 'COLLAB_BOARD', modules: [ {type: 'canvas', data: ...}, {type: 
'chat', data: ...} ] }`. 
2.  **Concurrency Control (for Collaborative Posts):** 
*	Use **Operational Transformation (OT)** or **CRDTs (Conflict-free Replicated Data Types)** to merge edits from multiple users. 
*	*Flow:* User A draws line -> Send Vector Delta -> Server broadcasts Delta -> User B applies Delta. 
3.  **Versioning:** 
*	Store snapshots every N operations. 
*	If conflict detected (e.g., deleted object modified), generally "Last Writer Wins" or merge logic applies based on module type. 
 
### 5.6 Real-Time Social Spaces (FR-RS1–FR-RS7) 
 
**How It Works:** 
Ephemeral digital rooms for debates, co-watching, or hanging out. Prioritizes low latency and synchronization. 
**Matchmaking (Pop-up Debates):** 
*	Queue users subscribing to `Topic_X`. 
*	Algorithm: `FindMatch(U_A)` -> Search for `U_B` where `Abs(U_A.Elo - U_B.Elo) < Threshold` AND `U_B.Status == Ready`. 
*	Create `Room_{UUID}`. Assign generic WebSocket namespace. 
2.  **Synchronization (Co-Watching):** 
*	Host sends `Event: {Action: PLAY, Timestamp: T_Media, WallClock: T_Server}`. 
*	Server broadcasts to peers. 
*	Peer Client: Calculate `Lag = Now - T_Server`. Seek to `T_Media + Lag`. 
3.  **Time-Boxing:** 
*	Redis Key `Room_{UUID}_Expiry` set to 5 minutes. 
*	On Expiry: Server terminates WS connections and archives summary stats. 
 
### 5.7 Hyper-Local Discovery (FR-HD1–FR-HD6) 
 
**How It Works:** 
Allows users to discover content/events nearby without revealing their precise coordinate location to the server or other users. 
 
**Algorithm & Technical Logic:** 1.  **Privacy Fuzzing (Geo-Obfuscation):**     *   Input: Real GPS `(lat, lon)`. 
*	Process: Snap to grid (Geohash precision 6, ~1.2km) OR add random vector `(dx, dy)` within Radius R. 
*	Store `Fuzzed_Location`. 
2.  **Radius Query (Geospatial Index):** 
    *   Query: `SELECT * FROM Events WHERE ST_DWithin(location, user_fuzzed_loc, 5000_meters)`. 
3.  **Persona Filtering:** 
    *   Filter results: `Remove if Result.Owner is in User.BlockedList` OR `Result.Visibility != 'PUBLIC'`. 
4.  **Display:** 
*	Show "Within 5km" label rather than "At 123 Main St" unless explicitly tagged as a public venue. 
 
### 5.8 AI Social Companion (FR-AC1–FR-AC6) 
 
**How It Works:** 
An assistive AI interprets social context to suggest conversation starters or mediate conflicts, acting as a "wingman" rather than a bot. 
 
**Context Analysis:** 
*	Trigger: User opens empty DM with new connection. 
*	Input: Common interests (from bio/public tags), recent shared community activities. 
*	LLM Prompt: "Generate 3 icebreakers based on shared interest: 'Retro Gaming'. Tone: 
Casual." 
2.  **Response Guardrails:** 
*	Pipeline: `Raw_Output -> Toxicity_Filter -> Personal_Data_Scrubber -> User_UI`. 
*	*Rule:* AI suggestions are *never* auto-sent. User must tap to populate and send. 
3.  **Artifact Generation:** 
    *   Periodically summarize chat (local processing): "You both discussed hiking." -> Update `Relation_Memory` node (encrypted). 
 
### 5.9 Gamified Growth (FR-GG5) 
 
**How It Works:** 
Users earn cosmetics and feature unlocks through quests, driving engagement without predatory patterns. 
 
**Algorithm & Technical Logic:** 
1.  **Event Stream Processor:** 
    *   Listen to events: `POST_CREATED`, `ROOM_HOSTED`, `STREAK_MAINTAINED`. 
2.  **Quest Engine:** 
*	Check Rule: `If Event == POST_CREATED AND Count(Posts) == 10 AND Quest_Active('Novice Creator')`: 
*	Grant Reward: `Badge_Creator_Lv1`. 
*	Unlock Feature: `Custom_Profile_Themes`. 
3.  **Inventory System:** 
*	Store unlocks in `User_Inventory` table. 
*	Frontend queries inventory to toggle specific CSS/UI modules. 
 
### 5.10 Radical Privacy & Control (FR-RP1–FR-RP5) 
 
**How It Works:** 
Privacy is granular and controls the visibility of metrics and data ingests. 
 
**Algorithm & Technical Logic:** 
1.  **Zero-Algorithm Mode (Toggle):** 
*	User Action: Enable "Chronological Only". 
*	Backend: Bypass `Recommender_Service`. Execute `SELECT * FROM Posts WHERE Author IN (Followed_Users) ORDER BY CreatedAt DESC LIMIT 20`. 
*	*Side Effect:* Stop sending telemetry events to `Analytics_Pipeline` for this session. 
 
2.  **Invisible Mode:** 
*	Set Flag: `User.Discovery_Mode = INVISIBLE`. 
*	Search Service: `If Query matches User AND Discovery_Mode == INVISIBLE -> Return Empty`. 
*	Recommendation Engine: Exclude User ID from any "Suggested Users" list. 
 
### 5.11 Novelty Engine (FR-NE1–FR-NE5) 
 
**How It Works:** 
Keeps the platform fresh by rotating features and UI themes dynamically. 
 
**Algorithm & Technical Logic:** 1.  **Feature Flag Management:** 
*	Config File (Remote config): `{"Week_42_Theme": "Cyberpunk", "Active_MiniGame": "PixelHunt"}`. 
2.  **Rollout Strategy:** 
    *   Algorithm: `Hash(UserID) % 100 < Rollout_Percentage`. 
3.  **Seasonal Triggers:** 
    *   Scheduler activates specific CSS variables and assets for "Halloween Mode" automatically at `Start_Date`. 
 
### 5.12 Account & Identity Base (FR-A1–FR-A4) 
 
**How It Works:** 
Manages the lifecycle of the root account and its child personas. 
 
**Algorithm & Technical Logic:** 
1.  **TTL (Time-To-Live) Deletion:** 
*	User sets "Delete Account" -> Status = `SOFT_DELETED`. `Deletion_Date = Now + 30 Days`. 
*	Cron Job (Daily): `DELETE FROM All_Tables WHERE account_id IN (SELECT id FROM Accounts WHERE Deletion_Date < Now)`. 
*	*Cascading:* Ensure strictly consistent deletion across distributed shards (User Service -> Post Service -> Comment Service). 
2.  **PDF Signing:** 
*	Before final wipe, aggregate key memories. 
*	Generate PDF. Apply Server-Side Digital Signature. Email to user. 
 
### 5.13 Privacy Base (FR-P1–FR-P3) 
 
**How It Works:** 
Foundational privacy settings that override app-level features. 
 
**Algorithm & Technical Logic:** 
1.  **Permission Cascade:** 
*	Check `Global_Privacy_Settings` first. 
*	If `Global.Allow_Tagging == FALSE`, then `Post_Service` rejects tag attempts even if `Community_Rules` allow it. 
2.  **Data Inventory Tracker:** 
*	Log every data access: `{Service: "AdTech", Data: "Location", Timestamp: T}`. 
*	Display in Privacy Dashboard for transparency. 
 
### 5.14 Content Lifecycle (FR-C1–FR-C5) 
 
**How It Works:** 
Manages the birth and death of content types (Text, Image, Video). 
 
**Algorithm & Technical Logic:** 
1.  **Upload Pipeline:** 
*	Client -> (Presigned URL) -> Object Storage (S3). 
*	Trigger Lambda/Worker: `Virus_Scan` -> `Compression` -> `Thumbnail_Gen`. 2.  **Expiry Daemon:** 
*	For `View_Once` or `timed` posts: 
*	Redis Key: `Post_{ID}_Expiry`. 
*	On Key Expiry event: Call `DeletePost(ID)`. 
*	*Cleanup:* Remove metadata from SQL/NoSQL DB and verify deletion from CDN edge cache via invalidation. 
 
### 5.15 Media & AI Tools (FR-M1–FR-M4) 
 
**How It Works:** 
On-device or edge-based AI enhancement for media. 
 
**Algorithm & Technical Logic:** 1.  **Enhancement Pipeline:**     *   Input: `Raw_Image`. 
*	Process: `Auto_Level_Histogram` + `Noise_Reduction_Filter`. 
*	AI Tagging (Computer Vision): Detect objects `["Cat", "Beach"]` for accessibility Alt-Text and search indexing. 
2.  **Opt-Out Logging:** 
    *   If `User_Privacy.AI_Training == FALSE`, do not store image hash in `Training_Dataset`. 
 
5.16 Feed & Discovery Base (FR-F1–FR-F3) 
 
**How It Works:** 
The underlying engine for retrieving content, irrespective of the ranking algorithm. 
 
**Algorithm & Technical Logic:** 
1.  **Candidate Generation:** 
*	Fan-out on write: When User A posts, push ID to `Feedlists` of followers (for fast retrieval). 
*	Fan-out on read: Retrieve `Feedlist` + Query `Trending_Index`. 
2.  **Deduplication:** 
*	Maintain `BloomFilter` of recently seen IDs for the current session. 
*	Filter candidates: `if BloomFilter.contains(PostID) -> Skip`. 
 
### 5.17 Monetization & Economy (FR-E1–FR-E3) 
 
**How It Works:** 
Secure handling of virtual currency and real-money conversions. 
 
**Algorithm & Technical Logic:** 1.  **Transaction Ledger (Double-Entry):**     *   Action: User buys item. 
*	DB Transaction (ACID): 
*	`UPDATE Wallets SET Balance = Balance - Price WHERE User = A` 
*	`UPDATE System_Revenue SET Balance = Balance + Commision` 
*	`UPDATE Creator_Wallet SET Balance = Balance + (Price - Commision)` 
*	`INSERT INTO Audit_Log ...` 
2.  **Fraud Detection:** 
    *   Rule: If `Transaction_Volume_1h > Threshold`, trigger `Account_Freeze` and alert Admin. 
 
### 5.18 Moderation & Safety (FR-S1–FR-S3) 
 
**How It Works:** 
A layered safety net using AI and community signals. 
 
**Algorithm & Technical Logic:** 1.  **Toxicity Scoring (Pre-Post):**     *   User clicks "Send". 
*	Text -> `Toxicity_Model` -> Score (0-1). 
*	Logic: 
*	If `Score > 0.9`: Block post. Show error "Violates Community Standards". 
*	If `Score > 0.6`: Show "Are you sure?" Nudge (FR-S2). 
2.  **Screenshot Detection (Review/Privacy):** 
*	OS Callback `onTakeScreenshot`. 
*	App Logic: If `Screen == Encypted_Chat` -> Trigger `Send_System_Msg("User took a screenshot")` to chat. 
 
### 5.19 Security & Data Handling (FR-Sec1–FR-Sec3) 
**How It Works:** 
Ensures data is unreadable to unauthorized parties and compliant with regulations. 
 
**Algorithm & Technical Logic:** 
1.  **Encryption Strategy:** 
*	Data at Rest: DB volumes encrypted with AES-256 (KMS managed keys). 
*	Sensitive Fields (e.g., Medical info, if any): Column-level encryption. 
2.  **Key Management:** 
*	Rotate keys every 90 days. 
*	Master Key stored in Hardware Security Module (HSM). 
  
--- 
 
## 6. Non-Functional Requirements (NFR) 
 
### 6.1 Scalability & Availability (NFR-SC1–NFR-SC3) 
-	Scale to 10M MAU without redesign; microservices, horizontal scaling, stateless services; load tests with 100k concurrent users. 
-	Availability 99.95%; multi-zone, auto-failover, health checks. 
-	Graceful degradation offline: cached feeds, queued messages, auto-retry uploads. 
 
### 6.2 Security & Privacy (NFR-SEC1–NFR-SEC5) 
Encryption at rest (AES-256); TLS 1.3 transport; MFA + biometric unlock; data minimization; zero-knowledge KYC vault. 
 
### 6.3 Maintainability & Observability (NFR-MNT1–NFR-MNT3) 
Prometheus/Grafana metrics (latency, errors, CPU/memory, queue depth, room concurrency); automated CI/CD with canary + rollback; modular codebase ensuring mini-app isolation. 
 
### 6.4 Usability (NFR-UX1–NFR-UX3) 
Onboarding < 60 seconds; WCAG AA accessibility; smooth on 4 GB devices (tested also on 2 GB). 
 
6.5 Internationalization (NFR-I18N1–NFR-I18N2) 
English/Hindi/Bengali at launch with runtime switching; feed ranks local-language content when persona prefers it. 
 
### 6.6 Size & Resource Constraints (NFR-SIZE1, NFR-MEM1) 
APK ≤ 120 MB; memory usage ≤ 300 MB on 4 GB devices (optimize assets, dynamic feature modules, resource compression). 
 
--- 
 
## 7. Security, Privacy & Compliance 
Applies to shell, all mini-apps, backend services, data flows, and interactions. 
 
### 7.1 Security Architecture 
-	**Zero-Trust Model:** Authenticated/authorized API calls, short-lived JWTs/mTLS, strict RBAC, MFA for admins. 
-	**Encryption Standards:** AES-256 rest, TLS 1.3 transit, E2E for private chats, sensitive media, view-once/burn-after-reading content. 
-	**Secure Storage Zones:** General (posts/comments), Sensitive (messages/view-once/rituals with persona keys), KYC Vault (DPO only). 
-	**DRM & Anti-Abuse:** Ephemeral media tokens, watermarking, anti-screenshot mode, rate limits (login, API, reporting, messaging). 
 
### 7.2 Privacy Controls 
-	**Privacy Dashboard:** Permissions, timestamps, ingestion modules, real-time toggles. 
-	**Persona Privacy:** Independent visibility/search/discoverability per persona. - **Invisible Profile Mode:** Unsearchable, hidden from recommendations & discovery, accessible via invite code only. 
-	**Data Minimization:** Collect minimum necessary data, zero behavioral tracking in zero-algorithm mode, maintained data inventory. 
-	**Consent & Transparency:** Explicit consent for each data category, immediate cessation upon revocation. 
 
### 7.3 Compliance 
-	**Legal:** Indian IT laws, GDPR-like principles, rights to delete/export, minimal retention. 
-	**Data Retention/Deletion:** Account TTL, auto-deletion, signed PDF summary, ephemeral content enforcement. 
-	**Audit Trails:** Immutable logging of admin/moderation actions without sensitive content bodies. 
-	**KYC Compliance:** Encrypted vault, DPO access only, logging, required for high-value payouts/sellers/Skill Rooms. 
 
### 7.4 Threat Modeling 
-	**Threat Actors:** Malicious users, spam bots, insiders, compromised devices, nation states, social engineering. 
-	**Attack Vectors:** Account takeover, token theft, replay, DDoS, SQLi, XSS, CSRF, scraping, API abuse, fake KYC. 
-	**Mitigations:** MFA/biometrics, device binding, rate limiting, bot detection, suspicious login alerts, IP reputation, content hashing, AI spam detection. 
 
### 7.5 Moderation & Safety Compliance 
-	AI toxicity detection (FR-S1), rewrite suggestions (FR-S2), screenshot detection (FR-S3). 
-	Reporting/appeals workflows (rate-limited, SLA-driven). 
-	HiveSphere governance with elections, local enforcement, escalations. 
 
### 7.6 Data Governance & Access Control 
-	Role-based access (User, Creator, Seller, Moderator, Global Moderator, Support, SysAdmin, DPO). 
-	Internal restrictions (support agents restricted from private content, moderators from KYC, engineers need approvals). 
-	Immutable data access logs reviewed regularly. 
 
### 7.7 Incident Response & Recovery 
-	Detection of suspicious logins, breaches, abuse, DDoS via IDS/IPS. 
-	Incident response plan (containment → investigation → notification → recovery → post-mortem). 
-	Backups: daily encrypted, geo-replicated; RTO < 1h, RPO < 15m. 
 
--- 
 
## 8. Moderation, Governance & Safety 
 
### 8.1 Philosophy 
Safety is proactive (AI detection), community-first governance (HiveSphere moderators/elections), transparent enforcement (clear reasons + appeals). 
 
### 8.2 Moderation Layers 
1.	User self-control (block/mute, persona visibility, anti-screenshot, filters).   
2.	AI auto-moderation (toxicity scoring, spam detection, auto-flagging).   3. Community moderation (local moderators handle community scope).   
4. Global moderation (platform safety team for escalations/severe cases). 
 
8.3 AI Safety Systems 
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
Enforcement explanations, appeal paths, durations. Privacy dashboard exposes data usage. 
Communities publish rules, moderator lists, election results, anonymized enforcement logs. 
 
### 8.10 Creator Safety 
Tools for harassment filtering, keyword blocking, DM restrictions. Creator safety dashboard with toxicity trends, suspicious accounts, recommended actions. 
 
--- 
 
## 9. UX Flows & Screen Mapping 
-	End-to-end user flow diagram stored in **`assect/`** (PNG). Reference `C:\Nexliox\assect\<flow-diagram>.png` for the complete flow. 
-	Screens described in Section 5 align with shell + mini-app journeys. Routes map to front-end modules (platforms/frontend/apps/mobile|web) and backend domains. 
 
 
--- 
 
## 10. Testing Strategy & Acceptance Criteria 
 
### 10.1 Testing Rationale 
Given multiple mini-apps, real-time systems, AI tools, privacy-sensitive content, payments, personas, and governance, testing must be strict, automated, and continuous. 
 
### 10.2 Testing Types 
1.	**Unit Testing:** ≥90% coverage of business logic (expiry timers, toxicity scoring, persona switching). 
2.	**Integration Testing:** Validate microservice workflows (e.g., video post triggers media/feed/notification/AI caption services). 
3.	**End-to-End Testing:** Full journeys (onboarding, posting, rooms, NexMart purchase, persona switching, rituals, payouts). 
4.	**Performance Testing:** Startup <1s, fast feed loads/uploads, low-latency rooms; load testing with JMeter/Locust (100k concurrent users). 
5.	**Security Testing:** Pen tests + scanners for encryption, token safety, injection, XSS, CSRF, DDoS, permission bypass. 
6.	**Privacy Testing:** Ensure permissions enforced (location off, view-once, invisible mode, persona isolation). 
 
### 10.3 Acceptance Criteria 
-	**AC-1 Content Expiry:** Post set to 10s expires and disappears everywhere; API returns 404; logs show deletion. 
-	**AC-2 Payout:** Converting 1000 coins triggers SLA-compliant payout to UPI/Paytm, recorded in earnings history with confirmation. 
-	**AC-3 Toxic Comment Rewrite:** Toxicity > 60 prompts rewrite suggestions before posting. 
-	**AC-4 Persona Isolation:** Content from Persona A hidden from Persona B unless explicitly shared. 
 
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
-	**Identity Layers:** Public/close-circle/anonymous feeds and rules. 
-	**Mood-Aware Feed:** Dynamic across mood, energy, time, persona, context. - **Social Rituals:** Daily Duo, Ping Moments, Memory Threads replacing shallow metrics. 
-	**Creator-First Economy:** 90–95% revenue share, instant payouts, AI editing, Skill Rooms, zero ads/algorithm manipulation. 
-	**Radical Privacy:** Invisible mode, view-once, burn-after-reading, zero tracking, persona isolation. 
-	**Real-Time Social Life:** Micro rooms, co-watch, co-create, local hangouts. 
-	**Micro-Communities:** HiveSphere self-governed, safe, purpose-driven. 
 
### 12.3 Long-Term Goal 
Become the default digital home where users feel safe, seen, connected, creative, empowered, and part of something larger—rooted in Indian realities/devices yet built for global reach. 
 
### 12.4 Vision Lock 
Future decisions must align with privacy-first, creator-first, community-first, human-first values. Nexliox is a new social paradigm, not a conventional app. 
  
--- 
 
# Part II: Microservices Architecture 
 
This section details the functional specifications for the 22 core microservices of the Nexliox platform. 
 
**Microservices Inventory:** 
1.	[AI Gateway Service](#ai-gateway-service) 
2.	[Auth Service](#auth-service) 
3.	[Chat & Calls Service](#chat--calls-service) 
4.	[Community & Live Service](#community--live-service) 
5.	[Content Creation Service](#content-creation-service) 
6.	[Creator Studio & Analytics Service](#creator-studio--analytics-service) 
7.	[E-Commerce Service](#e-commerce-service) 
8.	[Events & Scheduling Service](#events--scheduling-service) 
9.	[Help & Support Service](#help--support-service) 
10.	[Job Search Service](#job-search-service) 
11.	[Knowledge QA Service](#knowledge-qa-service) 
12.	[Monetization & Ads Service](#monetization--ads-service) 
13.	[Payments Orchestration Service](#payments-orchestration-service) 
14.	[Recommendation Engine](#recommendation-engine) 
15.	[Search & Discovery Service](#search--discovery-service) 
16.	[Social Feed Service](#social-feed-service) 
17.	[Social Graph Service](#social-graph-service) 
18.	[Story & Status Service](#story--status-service) 
19.	[User Notification Service](#user-notification-service) 
20.	[User Profile Service](#user-profile-service) 
21.	[User Settings Privacy Service](#user-settings-privacy-service) 
22.	[Video Service](#video-service) 
 
--- 
 
# AI Gateway Service 
 
The AI Gateway is a centralized orchestration layer for all AI-powered services in the Nexliox platform. It provides a unified interface for accessing various AI capabilities while implementing robust observability, security, and compliance features. 
 
## API Endpoints 
 
### AI Service Endpoints 
 
#### POST /ai/moderate 
Content moderation using OpenAI's moderation API to detect inappropriate content. - **Purpose**: Analyze text content for potentially harmful, offensive, or policy-violating material. 
-	**Implementation Details**: Uses circuit breaker pattern to prevent cascading failures. Implements PII masking to protect user privacy. Tracks costs and model performance metrics. 
 
**Request Body**: `{ "content": "string" }` 
-	**Response**: `{ "score": number, "labels": string[], "confidence": number }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: OpenAI API, ModelService, FeatureFlagService, CircuitBreakerManager 
 
#### POST /ai/moderate/batch 
Batch content moderation for processing multiple content items efficiently. 
-	**Purpose**: Process large volumes of content for moderation in a single request. - **Implementation Details**: Parallel processing of content items with configurable batch size limits. Implements retry mechanisms for failed items. 
-	**Request Body**: `{ "contents": ["string"] }` 
-	**Response**: `{ "results": [{ "score": number, "labels": string[], "confidence": number }] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: OpenAI API, ModelService, FeatureFlagService 
 
#### POST /ai/embeddings 
Generate text embeddings for semantic search and similarity comparisons. 
-	**Purpose**: Convert text into numerical vectors that represent semantic meaning. - **Implementation Details**: Supports multiple AI providers (OpenAI, Cohere) with automatic fallback. Implements caching to reduce costs and improve performance. Tracks embedding dimensions and usage metrics. 
-	**Request Body**: `{ "text": "string" }` 
-	**Response**: `{ "vectorRef": "string", "vectorMeta": object }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers (OpenAI, Cohere), EmbeddingCacheRepository 
 
#### POST /ai/embeddings/batch 
Generate embeddings for multiple text items in batch. 
-	**Purpose**: Efficiently process large volumes of text for embedding generation. - **Implementation Details**: Optimized batching with configurable size limits. Parallel processing with error isolation for individual items. 
-	**Request Body**: `{ "texts": ["string"] }` 
-	**Response**: `{ "vectors": [{ "vectorRef": "string", "vectorMeta": object }] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers, EmbeddingCacheRepository 
 
#### POST /ai/rank 
Rank candidate items based on contextual relevance. 
-	**Purpose**: Sort items (content, products, recommendations) based on their relevance to a given context. 
-	**Implementation Details**: Uses machine learning models to evaluate contextual relevance. Supports customizable ranking algorithms based on feature flags. 
-	**Request Body**: `{ "candidates": [any], "context": any }` 
-	**Response**: `{ "rankedList": [any] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### POST /ai/caption 
Generate captions and transcripts for media content. 
-	**Purpose**: Automatically generate descriptive text for images, videos, and audio files. - **Implementation Details**: Integrates with media processing pipelines. Supports multiple caption languages and formats. Implements content-aware captioning. 
-	**Request Body**: `{ "mediaRef": "string" }` 
-	**Response**: `{ "captions": ["string"], "transcripts": ["string"] }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Media processing services 
 
#### POST /ai/summarize 
Generate concise summaries of longer text content. 
-	**Purpose**: Extract key points and create abridged versions of documents or articles. - **Implementation Details**: Supports multiple summarization techniques (extractive, abstractive). Adjustable summary length and detail level. 
-	**Request Body**: `{ "text": "string" }` 
-	**Response**: `{ "summary": "string" }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### POST /ai/chatbot/query 
Process natural language queries for chatbot interactions. 
-	**Purpose**: Enable conversational AI experiences with contextual understanding. - **Implementation Details**: Supports multiple AI providers (OpenAI, Anthropic) with load balancing. Maintains conversation context and history. Implements safety filters. 
-	**Request Body**: `{ "query": "string", "context": any }` 
-	**Response**: `{ "response": "string" }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: Multiple AI providers (OpenAI, Anthropic) 
 
#### POST /ai/classify 
Categorize text content into predefined classes or topics. 
-	**Purpose**: Automatically organize content into categories for better discoverability. - **Implementation Details**: Supports both pre-trained classifiers and custom training with examples. Confidence scoring for classification results. 
**Request Body**: `{ "text": "string", "examples": [{ "text": "string", "label": "string" }] }` 
-	**Response**: `{ "classification": "string", "confidence": number }` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: AI models, ModelService 
 
#### GET /ai/models 
Retrieve information about available AI models. 
-	**Purpose**: Provide clients with information about supported AI models and their capabilities. 
-	**Implementation Details**: Returns model metadata including performance characteristics, supported features, and version information. 
-	**Response**: `[{"id": "string", "name": "string", "version": "string", "latencyClass": 
"real-time|offline"}]` 
-	**File**: `src/presentation/controllers/AiController.ts` 
-	**Dependencies**: ModelService 
 
### Model Management Endpoints 
 
#### POST /models 
Register a new AI model in the system. 
-	**Purpose**: Add new AI models to the platform for use by services. 
-	**Implementation Details**: Validates model specifications and registers with feature flag service for controlled rollout. 
-	**Request Body**: `{ "provider": "string", "modelName": "string", "version": "string" }` 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService, FeatureFlagService 
 
#### GET /models/:id 
Retrieve detailed information about a specific AI model. 
-	**Purpose**: Get comprehensive information about a registered model including performance metrics. 
-	**Implementation Details**: Returns model metadata, health status, and usage statistics. 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### GET /models 
List all registered AI models. 
-	**Purpose**: Provide an overview of all available AI models in the system. 
-	**Implementation Details**: Supports filtering and pagination for large model catalogs. 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### PUT /models/:id/drift 
Update model drift score for monitoring purposes. 
-	**Purpose**: Track model performance degradation over time. 
-	**Implementation Details**: Updates statistical measures of model drift to trigger retraining alerts. 
-	**Request Body**: `{ "driftScore": number }` 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
#### GET /models/:id/drift 
Detect model drift based on statistical analysis. 
-	**Purpose**: Automatically identify when models need retraining or replacement. - **Implementation Details**: Compares current performance against baseline metrics with configurable thresholds. 
-	**Query Parameters**: `threshold` (optional, default: 0.2) 
-	**File**: `src/presentation/controllers/ModelController.ts` 
-	**Dependencies**: ModelService 
 
### Compliance Endpoints 
 
#### GET /compliance/dsr/export 
Export user data for Data Subject Rights (DSR) compliance requests. 
-	**Purpose**: Fulfill GDPR, CCPA, and other privacy regulation requirements for data portability. 
-	**Implementation Details**: Generates structured data exports in standard formats. 
Implements audit logging for compliance tracking. 
-	**Query Parameters**: `userId` (required) 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### POST /compliance/dsr/delete 
Permanently delete user data for right to erasure requests. 
-	**Purpose**: Comply with data deletion requests under privacy regulations. 
-	**Implementation Details**: Implements secure data deletion across all storage systems. 
Maintains deletion audit logs. 
-	**Request Body**: `{ "userId": "string" }` 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### POST /compliance/dsr/anonymize 
Anonymize user data to preserve utility while removing personal identifiers. 
-	**Purpose**: Retain data for analytics and research while protecting user privacy. **Implementation Details**: Applies advanced anonymization techniques including differential privacy where appropriate. - **Request Body**: `{ "userId": "string" }` 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
#### GET /compliance/dsr/exists 
Check if user data exists in the system. 
-	**Purpose**: Verify data presence for compliance audits and user inquiries. 
-	**Implementation Details**: Performs efficient existence checks without exposing actual data. 
-	**Query Parameters**: `userId` (required) 
-	**File**: `src/presentation/controllers/ComplianceController.ts` 
-	**Dependencies**: DsrComplianceService 
 
### System Endpoints 
 
#### GET /health 
Health check endpoint for monitoring service availability. 
-	**Purpose**: Enable infrastructure monitoring and automated failover. 
-	**Implementation Details**: Performs basic service checks without heavy dependencies. - **File**: `src/bootstrap/server.ts` 
 
#### GET / 
Service information endpoint. 
-	**Purpose**: Provide basic service identification and status information. 
-	**Implementation Details**: Returns service name, version, and brief description. 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus/OpenTelemetry metrics endpoint for observability. 
-	**Purpose**: Expose service metrics for monitoring, alerting, and performance analysis. - **Implementation Details**: Provides detailed metrics on request latency, error rates, resource usage, and business KPIs. - **File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Audit Log Cleanup Job 
Periodically cleans up old audit logs based on retention policy (default 90 days). 
 
**Purpose**: Maintain system performance by controlling log volume while meeting compliance requirements. 
-	**Implementation Details**: Runs daily to remove audit entries older than configured retention period. Implements safe deletion with transaction rollback capability. 
-	**Schedule**: Every 24 hours 
-	**Retention**: 90 days (configurable) 
-	**File**: `src/background-jobs/AuditLogCleanupJob.ts` 
-	**Dependencies**: AuditLogRepository 
 
### DSR Export Cleanup Job 
Cleans up expired DSR (Data Subject Rights) export requests. 
-	**Purpose**: Manage storage resources by removing temporary export files after expiration. 
-	**Implementation Details**: Identifies and removes export files that have exceeded their TTL (Time To Live). Maintains cleanup audit logs. 
-	**Schedule**: Every hour 
-	**File**: `src/background-jobs/DsrExportCleanupJob.ts` 
-	**Dependencies**: DsrExportRequestRepository 
 
### Model Drift Detection Job 
Detects model drift for registered AI models. 
-	**Purpose**: Identify performance degradation in AI models that may require retraining. - **Implementation Details**: Analyzes prediction accuracy trends and statistical distributions. Triggers alerts when drift exceeds thresholds. 
-	**Schedule**: On startup (demo), would run periodically in production 
-	**File**: `src/background-jobs/ModelDriftDetectionJob.ts` 
-	**Dependencies**: ModelVersionRepository 
 
### Cost Aggregation Job 
Aggregates and tracks AI model usage costs. 
-	**Purpose**: Monitor and control AI spending across the platform. 
-	**Implementation Details**: Collects usage data from various sources and calculates cost allocations. Generates cost reports for budgeting. 
-	**Schedule**: On startup (demo), would run periodically in production 
-	**File**: `src/background-jobs/CostAggregationJob.ts` 
-	**Dependencies**: ModelCostRepository 
 
### Model Health Check Job 
Monitors AI model health and disables models with high error rates. 
-	**Purpose**: Ensure service reliability by automatically disabling problematic models. 
-	**Implementation Details**: Tracks success/failure rates and response times. 
Implements circuit breaker pattern for unhealthy models. 
**Schedule**: Every 30 minutes 
-	**Thresholds**: 10% error rate, minimum 50 requests 
-	**File**: `src/background-jobs/ModelHealthCheckJob.ts` 
-	**Dependencies**: ModelHealthService, ModelVersionRepository 
 
## Integrations 
 
### AI Providers 
 
#### OpenAI 
Used for content moderation, text generation, and embeddings. 
-	**Services Used**: Moderation API, GPT models, Embedding models 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries 
-	**File**: `src/application/services/AiService.ts` 
-	**Configuration**: OPENAI_API_KEY environment variable 
 
#### Anthropic 
Used for chatbot and advanced text generation. 
-	**Services Used**: Claude models for conversational AI 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries 
-	**File**: `src/application/services/AiService.ts` 
-	**Configuration**: ANTHROPIC_API_KEY environment variable 
 
#### Cohere 
Used for embeddings and specialized text processing. 
-	**Services Used**: Embedding models, classification models 
-	**Authentication**: API key authentication 
-	**Resilience**: Circuit breaker protection, automatic retries - **File**: `src/application/services/AiService.ts` 
-	**Configuration**: COHERE_API_KEY environment variable 
 
### Vector Databases 
 
#### Pinecone 
Vector similarity search and storage for semantic applications. 
-	**Purpose**: Store and search high-dimensional vector embeddings 
-	**Features**: Real-time similarity search, scalable vector storage 
-	**File**: Various (through embedding services) 
-	**Configuration**: PINECONE_API_KEY, PINECONE_ENVIRONMENT, PINECONE_INDEX environment variables 
 
#### Weaviate 
Vector database for semantic search with graph capabilities. 
-	**Purpose**: Enhanced semantic search with relationship modeling 
-	**Features**: GraphQL API, schema management, hybrid search 
-	**File**: Various (through embedding services) 
-	**Configuration**: WEAVIATE_HOST, WEAVIATE_SCHEME environment variables 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming and messaging for distributed processing. 
-	**Purpose**: Enable asynchronous communication between services 
-	**Features**: High-throughput message processing, fault tolerance 
-	**File**: Various infrastructure components 
-	**Configuration**: KAFKA_BROKERS environment variable 
 
### Database 
 
#### PostgreSQL 
Primary relational database for structured data persistence. 
-	**Purpose**: Store application data, user information, and metadata 
-	**Features**: ACID transactions, advanced indexing, JSON support 
-	**File**: `src/infrastructure/db/DatabaseConnection.ts` 
-	**Configuration**: POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE, 
POSTGRES_USER, POSTGRES_PASSWORD environment variables 
 
### Cache 
 
#### Redis 
In-memory caching for performance optimization. 
-	**Purpose**: Reduce database load and improve response times 
-	**Features**: Key-value storage, pub/sub messaging, TTL expiration 
-	**File**: `src/infrastructure/cache/CacheService.ts` 
-	**Configuration**: REDIS_HOST, REDIS_PORT environment variables 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection for system monitoring. 
-	**Purpose**: Track requests across service boundaries and collect performance metrics 
-	**Features**: Automatic instrumentation, trace context propagation 
**File**: `src/bootstrap/telemetry.ts` 
-	**Configuration**: Auto-instrumentation 
 
#### Prometheus 
Metrics collection and querying for monitoring and alerting. 
-	**Purpose**: Collect and store time-series metrics for analysis 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/infrastructure/observability/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Circuit Breaker 
Prevents cascading failures by temporarily stopping requests to failing services. 
-	**Purpose**: Improve system resilience and prevent overload of failing dependencies - **Implementation Details**: Implements state machine with CLOSED, OPEN, HALF_OPEN states. Configurable failure thresholds and timeouts. 
-	**File**: `src/infrastructure/resilience/CircuitBreakerManager.ts` 
-	**Related Modules**: AiService 
 
### Async Queue Processor 
Processes asynchronous tasks in a controlled queue. 
-	**Purpose**: Handle background operations without blocking main request threads - **Implementation Details**: Thread-safe queue with configurable worker pools. 
Implements retry mechanisms and dead letter queues. 
-	**File**: `src/infrastructure/async/AsyncQueueProcessor.ts` 
-	**Related Modules**: AiService (cost tracking) 
 
### Compression Middleware 
Compresses HTTP responses for better performance. 
-	**Purpose**: Reduce bandwidth usage and improve response times 
-	**Implementation Details**: Supports gzip and deflate compression algorithms. Automatically selects optimal compression based on client capabilities. 
-	**File**: `src/infrastructure/middleware/CompressionMiddleware.ts` 
-	**Related Modules**: Server bootstrap 
 
### Cache Middleware 
Caches static content for improved response times. 
-	**Purpose**: Serve frequently requested static content without backend processing - **Implementation Details**: Implements HTTP caching headers (ETag, Last-Modified). 
Supports cache invalidation strategies. 
-	**File**: `src/infrastructure/middleware/CacheMiddleware.ts` 
 
**Related Modules**: Server bootstrap 
 
### Feature Flag Service 
Manages feature toggles for controlled rollouts. 
-	**Purpose**: Enable/disable features dynamically without code changes 
-	**Implementation Details**: Supports percentage-based rollouts, user targeting, and gradual feature deployment. 
-	**File**: `src/application/services/FeatureFlagService.ts` 
-	**Related Modules**: ModelService, AiService 
 
### Error Handler 
Standardized error handling across the service. 
-	**Purpose**: Consistent error responses and proper error categorization 
-	**Implementation Details**: Implements error classification, structured error responses, and error logging. 
-	**File**: `src/error-handler.ts` 
-	**Related Modules**: All controllers and services 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### AI Provider Keys 
-	**OPENAI_API_KEY** - OpenAI API key for AI services 
-	**ANTHROPIC_API_KEY** - Anthropic API key for AI services 
-	**COHERE_API_KEY** - Cohere API key for AI services 
 
#### Vector Database Configuration 
-	**PINECONE_API_KEY** - Pinecone vector database API key 
-	**PINECONE_ENVIRONMENT** - Pinecone environment 
-	**PINECONE_INDEX** - Pinecone index name 
-	**WEAVIATE_HOST** - Weaviate database host (default: "localhost:8080") 
-	**WEAVIATE_SCHEME** - Weaviate connection scheme (default: "http") 
 
#### Messaging Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (default: "localhost:9092") 
 
#### Database Configuration 
-	**POSTGRES_HOST** - PostgreSQL database host (default: "localhost") 
-	**POSTGRES_PORT** - PostgreSQL database port (default: 5432) 
-	**POSTGRES_DATABASE** - PostgreSQL database name (default: "ai_gateway") 
-	**POSTGRES_USER** - PostgreSQL database user (default: "postgres") 
-	**POSTGRES_PASSWORD** - PostgreSQL database password (default: "postgres") 
 
#### Cache Configuration 
-	**REDIS_HOST** - Redis cache host (default: "localhost") 
-	**REDIS_PORT** - Redis cache port (default: 6379) 
 
# Auth Service 
 
The Auth Service is responsible for user authentication, authorization, and identity management in the Nexliox platform. It provides secure user registration, login, session management, and compliance with data protection regulations. 
 
## API Endpoints 
 
### Authentication Endpoints 
 
#### POST /auth/signup 
User registration endpoint for creating new accounts. 
-	**Purpose**: Allows new users to register with the platform using phone number and password. 
-	**Implementation Details**: Validates phone number uniqueness, securely hashes passwords using Argon2, implements rate limiting to prevent abuse, and creates audit logs for compliance. Supports optional email and username fields. 
-	**Request Body**: `{ "phone": "string", "password": "string", "email": "string (optional)", 
"username": "string (optional)" }` 
-	**Response**: `{ "user": { "id": "string", "phone": "string", "email": "string", "username": "string", "createdAt": "date" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, RateLimitService 
 
#### POST /auth/request-otp 
Request a one-time password (OTP) for phone verification. 
-	**Purpose**: Sends an OTP code to a user's phone number for verification purposes. - **Implementation Details**: Integrates with Twilio for SMS delivery, implements rate limiting to prevent spam, and stores OTP requests with expiration times. OTP codes are cryptographically secure and time-limited. - **Request Body**: `{ "phone": "string" }` 
**Response**: `{ "otpRequest": { "id": "string", "phone": "string", "expiresAt": "date" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OTPService, Twilio, RateLimitService 
 
#### POST /auth/verify-otp 
Verify a one-time password (OTP) code. 
-	**Purpose**: Validates an OTP code sent to a user's phone number. 
-	**Implementation Details**: Checks OTP validity against stored codes, marks verified requests, and implements anti-brute-force measures. Expired or invalid codes are rejected with appropriate error messages. 
-	**Request Body**: `{ "phone": "string", "code": "string" }` 
-	**Response**: `{ "verified": true }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OTPService 
 
#### POST /auth/login 
Authenticate a user with phone number and password. 
-	**Purpose**: Authenticates users and generates access and refresh tokens for session management. 
-	**Implementation Details**: Validates credentials against securely hashed passwords, implements account lockout after failed attempts, generates JWT tokens with appropriate claims, and creates session records. Integrates with security services for anomaly detection. 
-	**Request Body**: `{ "phone": "string", "password": "string" }` 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string", "user": { "id": "string", 
"phone": "string", "email": "string", "username": "string" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, TokenService, SecurityService 
 
#### POST /auth/token/refresh 
Refresh an access token using a refresh token. 
-	**Purpose**: Obtain a new access token without requiring re-authentication. - **Implementation Details**: Validates refresh token signatures and expiration, rotates refresh tokens for security, and maintains session continuity. Implements token blacklisting to prevent replay attacks. 
-	**Request Body**: `{ "refreshToken": "string" }` 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: TokenService, RefreshTokenRepository 
 
#### POST /auth/logout 
Terminate a user session. 
-	**Purpose**: Invalidate a user's session and associated tokens. 
 
**Implementation Details**: Revokes refresh tokens, terminates active sessions, and updates audit logs. Optionally targets specific sessions by ID. - **Request Body**: `{ "sessionId": "string (optional)" }` 
-	**Response**: `{ "message": "Logged out successfully" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: AuthService, SessionRepository 
 
#### GET /auth/sessions 
Retrieve active user sessions. 
-	**Purpose**: List all active sessions for the authenticated user. 
-	**Implementation Details**: Requires valid authentication token, retrieves session information from database, and returns session metadata including creation time, IP address, and device information. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "sessions": [{ "id": "string", "userId": "string", "createdAt": "date", 
"lastActiveAt": "date", "ipAddress": "string", "userAgent": "string" }] }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: AuthService, SessionRepository 
 
#### GET /auth/oauth/callback Handle OAuth provider callbacks. 
-	**Purpose**: Process authentication responses from external OAuth providers (Google, Facebook). 
-	**Implementation Details**: Validates OAuth provider responses, exchanges authorization codes for access tokens, retrieves user information, and creates or links user accounts. Implements state parameter validation for CSRF protection. 
-	**Query Parameters**: `provider` (string), `code` (string), `redirect_uri` (string), `state` (string, optional) 
-	**Response**: `{ "accessToken": "string", "refreshToken": "string", "user": { "id": "string", 
"email": "string", "name": "string" } }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: OAuth providers (Google, Facebook), UserService, TokenService 
 
### Password Management Endpoints 
 
#### POST /auth/password/reset-request Request a password reset. 
-	**Purpose**: Initiate the password reset process by sending a reset link to the user's email. 
-	**Implementation Details**: Validates email existence (without revealing account status for security), generates secure reset tokens with expiration, and sends reset emails. 
Implements rate limiting to prevent abuse. 
**Request Body**: `{ "email": "string" }` 
-	**Response**: `{ "message": "Password reset email sent" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, TokenService 
 
#### POST /auth/password/reset 
Confirm password reset with a new password. 
-	**Purpose**: Set a new password using a valid reset token. 
-	**Implementation Details**: Validates reset token authenticity and expiration, securely hashes the new password, invalidates the reset token, and updates the user record. 
Implements password strength validation. 
-	**Request Body**: `{ "token": "string", "newPassword": "string" }` 
-	**Response**: `{ "message": "Password reset successfully" }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: UserService, PasswordService, TokenService 
 
### Compliance Endpoints 
 
#### GET /dsr/export 
Export user data for Data Subject Rights compliance. 
-	**Purpose**: Provide users with copies of their personal data as required by GDPR and other privacy regulations. 
-	**Implementation Details**: Authenticates requests, collects user data from various sources, formats data in standard export formats, and initiates export delivery. Implements audit logging for compliance tracking. 
-	**Query Parameters**: `userId` (string, required) 
-	**Response**: `{ "success": true, "data": [{ "service": "string", "data": "object" }], 
"message": "Data export initiated. You will receive an email when ready." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: DSR service integration 
 
#### POST /dsr/delete 
Request deletion of user data (Right to be Forgotten). 
-	**Purpose**: Allow users to request deletion of their personal data as mandated by privacy regulations. 
-	**Implementation Details**: Validates user identity, initiates data deletion workflows across services, schedules permanent deletion, and provides status updates. Implements soft deletion with retention periods for legal compliance. 
-	**Request Body**: `{ "userId": "string" }` 
-	**Response**: `{ "success": true, "message": "Data deletion request submitted. This process may take up to 30 days." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
**Dependencies**: DSR service integration 
 
#### POST /dsr/anonymize 
Request anonymization of user data. 
-	**Purpose**: Anonymize user data while preserving utility for analytics and research. - **Implementation Details**: Applies advanced anonymization techniques including data obfuscation, generalization, and pseudonymization. Maintains referential integrity while removing personal identifiers. 
-	**Request Body**: `{ "userId": "string" }` 
-	**Response**: `{ "success": true, "message": "Data anonymization request submitted." }` 
-	**File**: `src/presentation/controllers/AuthController.ts` 
-	**Dependencies**: DSR service integration 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Implementation Details**: Performs lightweight checks without heavy dependencies, returns service status and uptime information, and includes database and Redis connectivity status. 
-	**Response**: `{ "status": "ok", "service": "auth", "timestamp": "date", "uptime": 
"number", "database": { "status": "string" }, "redis": { "status": "string" } }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /health/liveness 
Liveness probe for Kubernetes. 
-	**Purpose**: Indicate if the application process is alive. 
-	**Implementation Details**: Simple endpoint that confirms the application is running without performing extensive checks. 
-	**Response**: `{ "status": "alive", "service": "auth", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /health/readiness 
Readiness probe for Kubernetes. 
-	**Purpose**: Indicate if the application is ready to serve requests. 
-	**Implementation Details**: Performs comprehensive checks of critical dependencies including database, Redis, and Vault connectivity. 
-	**Response**: `{ "status": "ready", "service": "auth", "timestamp": "date", "dependencies": 
{ "database": "string", "redis": "string", "vault": "string" } }` 
-	**File**: `src/bootstrap/server.ts` 
 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Implementation Details**: Provides detailed metrics on request rates, error rates, latency, and business KPIs. Integrates with OpenTelemetry for distributed tracing. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Session Cleanup Worker 
Periodically cleans up expired sessions and refresh tokens. 
-	**Purpose**: Maintain system performance by removing stale authentication data. - **Implementation Details**: Runs at regular intervals to identify and delete expired sessions and refresh tokens. Implements efficient database queries to minimize impact on performance. 
-	**Schedule**: Every 5 minutes 
-	**File**: `src/background-jobs/SessionCleanupWorker.ts` 
-	**Dependencies**: AuthService, SessionRepository, RefreshTokenRepository 
 
### OTP Expiry Sweeper 
Removes expired OTP requests from the system. 
-	**Purpose**: Free up database space by removing expired one-time password requests. - **Implementation Details**: Scans OTP requests table for expired entries and deletes them. Implements batch deletion to handle large volumes efficiently. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/OTPExpirySweeper.ts` 
-	**Dependencies**: AuthService, OTPRequestRepository 
 
### Data Retention Enforcement Job 
Enforces data retention policies for compliance. 
-	**Purpose**: Automatically delete or anonymize data according to regulatory requirements. 
-	**Implementation Details**: Implements configurable retention periods for different data types, applies appropriate deletion or anonymization techniques, and maintains audit logs of retention actions. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/DataRetentionEnforcementJob.ts` 
-	**Dependencies**: DataRetentionAdapter, various repositories 
 
### Failed Login Summarizer 
Analyzes failed login attempts for security insights. 
-	**Purpose**: Detect brute force attacks and suspicious login patterns. 
-	**Implementation Details**: Aggregates failed login data, identifies attack patterns, generates security alerts, and updates threat intelligence. Implements machine learning algorithms for anomaly detection. 
-	**Schedule**: Hourly 
-	**File**: `src/background-jobs/FailedLoginSummarizer.ts` 
-	**Dependencies**: FailedLoginRepository, SecurityService 
 
### Device Contact Deduper 
Identifies and merges duplicate device contacts. 
-	**Purpose**: Maintain clean device contact data for better user experience. - **Implementation Details**: Uses fuzzy matching algorithms to identify potential duplicates, applies merging rules to consolidate contact information, and updates user contact lists accordingly. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/DeviceContactDeduper.ts` 
-	**Dependencies**: DeviceContactRepository 
 
### Key Rotation Reconciler 
Manages cryptographic key rotation for security. 
-	**Purpose**: Ensure cryptographic keys are rotated regularly to maintain security. - **Implementation Details**: Tracks key expiration dates, generates new keys, updates key references in data, and retires old keys according to security policies. 
-	**Schedule**: Weekly 
-	**File**: `src/background-jobs/KeyRotationReconciler.ts` 
-	**Dependencies**: CryptoService 
 
### Refresh Token Reconciler 
Maintains refresh token integrity and security. 
-	**Purpose**: Ensure refresh tokens are properly managed and secured. 
-	**Implementation Details**: Identifies orphaned refresh tokens, validates token chains, and implements security measures such as token rotation and blacklisting. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/RefreshTokenReconciler.ts` 
-	**Dependencies**: RefreshTokenRepository 
 
### Audit Log Cleanup Worker 
Removes old audit logs according to retention policies. 
-	**Purpose**: Maintain audit log storage within defined limits while meeting compliance requirements. 
**Implementation Details**: Deletes audit logs older than configured retention period, implements safe deletion with transaction support, and maintains cleanup audit trails. - **Schedule**: Daily 
-	**File**: `src/background-jobs/AuditLogCleanupWorker.ts` 
-	**Dependencies**: AuditLogRepository 
 
## Integrations 
 
### Authentication Providers 
 
#### Phone/SMS Authentication 
Native phone number authentication with OTP verification. 
-	**Purpose**: Primary authentication method for mobile-first platform 
-	**Features**: Secure password hashing with Argon2, rate limiting, SMS delivery via Twilio 
-	**File**: Various authentication services 
-	**Configuration**: Twilio credentials, OTP settings 
 
#### OAuth Providers 
Integration with external authentication providers. 
-	**Supported Providers**: Google, Facebook 
-	**Purpose**: Allow users to authenticate with existing accounts 
-	**Features**: OAuth 2.0 implementation, state parameter validation, account linking 
-	**File**: OAuth provider services 
-	**Configuration**: Client IDs and secrets for each provider 
 
### Database 
 
#### PostgreSQL 
Primary relational database for user data and authentication records. 
-	**Purpose**: Persistent storage for user accounts, sessions, tokens, and audit logs 
-	**Features**: ACID transactions, connection pooling, JSON support 
-	**File**: `src/infrastructure/database/DatabaseConnection.ts` 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for rate limiting and session data. 
-	**Purpose**: Improve performance for rate limiting and temporary data storage 
-	**Features**: Key-value storage, TTL expiration, atomic operations 
`src/infrastructure/services/RedisRateLimitService.ts` 
 
**Configuration**: Redis connection parameters 
### Message Queue 
 
#### Apache Kafka 
Event streaming for authentication events and audit logging. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Security Services 
 
#### HashiCorp Vault 
Secrets management for sensitive configuration data. 
-	**Purpose**: Secure storage and retrieval of secrets such as API keys and encryption keys 
-	**Features**: Dynamic secrets, encryption as a service, audit logging 
-	**File**: `src/config/secrets.ts` 
-	**Configuration**: Vault address and authentication parameters 
 
#### AI Gateway 
Integration with AI services for security analysis. 
-	**Purpose**: Enhance security with AI-powered threat detection and anomaly analysis 
-	**Features**: Content moderation, behavioral analysis, fraud detection 
-	**File**: `src/infrastructure/services/AIGatewayClient.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) `src/infrastructure/observability/metrics.ts` 
**Endpoint**: `/metrics` 
## Utilities 
 
### Password Service 
Secure password handling and validation. 
-	**Purpose**: Ensure strong password security throughout the authentication system - **Implementation Details**: Uses Argon2 for password hashing, implements password strength validation, and provides secure password comparison - **File**: `src/infrastructure/services/PasswordServiceImpl.ts` 
-	**Related Modules**: AuthService, UserController 
 
### Token Service 
JWT token generation and validation. 
-	**Purpose**: Manage authentication tokens for secure session handling 
-	**Implementation Details**: Generates signed JWT tokens with appropriate claims, validates token signatures and expiration, and manages key rotation 
-	**File**: `src/infrastructure/services/TokenServiceImpl.ts` 
-	**Related Modules**: AuthService, AuthController 
 
### OTP Service 
One-time password generation and management. 
-	**Purpose**: Provide secure second-factor authentication 
-	**Implementation Details**: Generates cryptographically secure OTP codes, manages expiration and validation, and integrates with SMS providers 
-	**File**: `src/infrastructure/services/OTPServiceImpl.ts` 
-	**Related Modules**: AuthService, AuthController 
 
### Security Service 
Advanced security features and threat detection. 
-	**Purpose**: Protect against various security threats and attacks 
-	**Implementation Details**: Implements rate limiting, anomaly detection, account lockout mechanisms, and integration with AI security services - **File**: `src/infrastructure/services/SecurityServiceImpl.ts` 
-	**Related Modules**: AuthService, AuthController 
 
### Rate Limit Service 
Request rate limiting to prevent abuse. 
-	**Purpose**: Protect services from denial-of-service attacks and excessive usage - **Implementation Details**: Implements sliding window rate limiting with Redis backend, configurable limits per endpoint, and IP-based tracking 
`src/infrastructure/services/RedisRateLimitService.ts` 
**Related Modules**: AuthController, SecurityService 
### Crypto Service 
Cryptographic operations for data protection. 
-	**Purpose**: Provide encryption and decryption services for sensitive data 
-	**Implementation Details**: Uses AES encryption for data at rest, manages encryption keys through Vault, and provides secure key rotation - **File**: `src/infrastructure/services/AESCryptoService.ts` 
-	**Related Modules**: Various services requiring data encryption 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
-	**NEXLIOX_AUTH_CORS_ORIGIN** - Allowed CORS origins (comma-separated) 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**NEXLIOX_AUTH_REDIS_URL** - Redis connection URL (default: 
"redis://localhost:6379") 
-	**NEXLIOX_AUTH_REDIS_PASSWORD_REF** - Reference to Redis password in Vault 
 
#### OAuth Configuration 
-	**GOOGLE_OAUTH_CLIENT_ID** - Google OAuth client ID 
-	**NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF** - Reference to Google client secret in Vault 
-	**FACEBOOK_OAUTH_CLIENT_ID** - Facebook OAuth client ID 
-	**NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF** - Reference to Facebook client secret in Vault 
 
#### Security Configuration 
-	**JWT_PRIVATE_KEY_REF** - Reference to JWT private key in Vault 
-	**JWT_PUBLIC_KEY_REF** - Reference to JWT public key in Vault 
**ENCRYPTION_KEY_REF** - Reference to encryption key in Vault 
 
 
#### External Service Configuration 
-	**TWILIO_ACCOUNT_SID** - Twilio account SID 
-	**TWILIO_AUTH_TOKEN_REF** - Reference to Twilio auth token in Vault 
-	**NEXLIOX_AUTH_AI_GATEWAY_URL** - AI Gateway service URL 
-	**NEXLIOX_AUTH_AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### Kafka Configuration 
-	**NEXLIOX_AUTH_KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**NEXLIOX_AUTH_KAFKA_USERNAME_REF** - Reference to Kafka username in Vault 
-	**NEXLIOX_AUTH_KAFKA_PASSWORD_REF** - Reference to Kafka password in Vault 
 
#### Vault Configuration 
-	**VAULT_ADDR** - HashiCorp Vault address 
-	**VAULT_TOKEN_REF** - Reference to Vault token in Vault 
 
# Chat & Calls Service 
 
The Chat & Calls Service provides real-time communication capabilities for the Nexliox platform, supporting 1:1 and group messaging, persistent history, ephemeral messages, typing/read receipts, WebRTC signaling for voice/video calls, optional client-managed E2EE, multi-device sync, offline delivery, and push notifications. 
 
## API Endpoints 
 
### Chat Endpoints 
 
#### POST /conversations Create a new conversation. 
-	**Purpose**: Initialize a new chat conversation between users. 
-	**Implementation Details**: Supports both direct (1:1) and group conversations. Implements access controls and validates participant permissions. Optionally enables end-to-end encryption with client-managed keys. 
-	**Request Body**: `{ "creatorId": "string", "type": "direct|group", "title": "string 
(optional)", "meta": "object (optional)", "e2eeEnabled": "boolean (optional)", "e2eePublicKey": 
"string (optional)", "e2eeKeySignature": "string (optional)" }` 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object", "e2eeEnabled": "boolean" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:id 
Get conversation by ID. 
-	**Purpose**: Retrieve details of a specific conversation. 
-	**Implementation Details**: Requires membership in the conversation for access. 
Returns conversation metadata, participant list, and recent message previews. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object", "participants": [{ "userId": "string", "role": "string", "joinedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /conversations/:id Update conversation details. 
-	**Purpose**: Modify conversation metadata such as title or custom properties. - **Implementation Details**: Allows updating conversation title and metadata. Requires membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "title": "string (optional)", "meta": "object (optional)" }` 
-	**Response**: `{ "id": "string", "type": "string", "title": "string", "creatorId": "string", 
"createdAt": "date", "updatedAt": "date", "meta": "object" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /conversations/:id 
Delete a conversation (admin only). 
-	**Purpose**: Permanently remove a conversation and all associated data. 
-	**Implementation Details**: Administrator-only endpoint that permanently deletes conversation data including messages, attachments, and metadata. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "Conversation deleted successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### POST /conversations/:id/members Add member to conversation. 
-	**Purpose**: Invite a user to join an existing conversation. 
-	**Implementation Details**: Adds a user to a conversation with a specified role. Requires existing membership in the conversation. 
**Authentication**: Bearer token required 
**Authorization**: Conversation membership required 
-	**Request Body**: `{ "userId": "string", "role": "member|admin|moderator (optional)" }` - **Response**: `{ "conversationId": "string", "userId": "string", "role": "string", "joinedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /conversations/:id/members/:userId Remove member from conversation. 
-	**Purpose**: Remove a user from a conversation. 
-	**Implementation Details**: Removes a user from a conversation. Requires existing membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "message": "Member removed successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /conversations/:id/members/:userId/role Update member role in conversation. 
-	**Purpose**: Change a user's role within a conversation. 
-	**Implementation Details**: Updates a user's role in a conversation (member, admin, moderator). Requires existing membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "role": "member|admin|moderator" }` 
-	**Response**: `{ "conversationId": "string", "userId": "string", "role": "string", 
"updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:id/members Get conversation members. 
-	**Purpose**: Retrieve the list of members in a conversation. 
-	**Implementation Details**: Returns all members of a conversation with their roles and join dates. Requires membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "members": [{ "userId": "string", "role": "string", "joinedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### POST /messages Send a message. 
-	**Purpose**: Send a new message to a conversation. 
-	**Implementation Details**: Creates a new message in a conversation with support for various content types (text, image, video, file, system). Implements rate limiting and content validation. Supports optional metadata. - **Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "content": "string", "type": 
"text|image|video|file|system (optional)", "metadata": "object (optional)" }` 
-	**Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": 
"string", "type": "string", "metadata": "object", "createdAt": "date", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /conversations/:conversationId/messages Get messages from a conversation. 
-	**Purpose**: Retrieve messages from a conversation with pagination. 
-	**Implementation Details**: Returns messages from a conversation in chronological order with pagination support. Requires membership in the conversation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": 
"string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /search/messages 
Search messages across conversations. 
-	**Purpose**: Search for messages containing specific text across all accessible conversations. 
-	**Implementation Details**: Performs full-text search on message content with pagination. Results are filtered by conversation access permissions. 
-	**Authentication**: Bearer token required 
-	**Query Parameters**: `q` (string, required), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": 
"string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
**File**: `src/presentation/controllers/ChatController.ts` 
**Dependencies**: ChatService, RBAC middleware 
 
#### DELETE /messages/:messageId Delete a message (admin only). 
-	**Purpose**: Remove a message from a conversation. 
-	**Implementation Details**: Administrator-only endpoint that permanently deletes a message. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "Message deleted successfully" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### PUT /messages/:messageId/status Update message status. 
-	**Purpose**: Update the delivery or read status of a message. 
-	**Implementation Details**: Updates message status indicators such as "sent", "delivered", or "read". Used for read receipts and delivery confirmations. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "status": "sent|delivered|read" }` 
-	**Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService 
 
#### GET /messages/:messageId/status/:userId Get message status for a specific user. 
-	**Purpose**: Retrieve the status of a message for a specific recipient. 
-	**Implementation Details**: Returns the delivery or read status of a message for a particular user. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": 
"date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService 
 
#### POST /messages/ephemeral Send an ephemeral message. 
-	**Purpose**: Send a message that automatically expires after a specified time. 
-	**Implementation Details**: Creates a message that will be automatically deleted after a time-to-live (TTL) period. Supports various content types with configurable expiration. 
 
**Authentication**: Bearer token required 
**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "content": "string", "contentType": 
"text|image|video|audio|file|system (optional)", "ttl": "number (seconds, 1-86400)" }` - **Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": 
"string", "contentType": "string", "ttl": "number", "expiresAt": "date", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, EphemeralMessageService, RBAC middleware 
 
#### POST /messages/expire-sweep 
Trigger message expiration sweep (admin only). 
-	**Purpose**: Manually trigger cleanup of expired ephemeral messages. 
-	**Implementation Details**: Administrator-only endpoint that forces immediate cleanup of expired ephemeral messages and attachments. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Request Body**: `{ "maxAge": "number (seconds, optional)" }` 
-	**Response**: `{ "message": "Expiration sweep completed", "deletedCount": "number" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
### Call Endpoints 
 
#### POST /calls Start a new call. 
-	**Purpose**: Initiate a voice or video call within a conversation. 
-	**Implementation Details**: Creates a new call session with specified participants. 
Generates WebRTC signaling information and notifies participants. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "conversationId": "string", "initiatorId": "string", "participants": 
["string"] }` 
-	**Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### GET /calls/:id 
Get call session by ID. 
-	**Purpose**: Retrieve details of a specific call session. 
-	**Implementation Details**: Returns information about a call session including participants, status, and timing information. 
**Authentication**: Bearer token required 
**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date", "endedAt": "date (optional)", "duration": "number (optional)" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### PUT /calls/:id Update call session. 
-	**Purpose**: Modify call session information. 
-	**Implementation Details**: Updates call session details such as participant list or metadata. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "participants": ["string"] (optional), "meta": "object (optional)" }` 
-	**Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", 
"participants": ["string"], "status": "string", "startedAt": "date", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### DELETE /calls/:id End call session. 
-	**Purpose**: Terminate an ongoing call session. 
-	**Implementation Details**: Marks a call session as ended, records duration, and notifies participants. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "id": "string", "status": "ended", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### POST /calls/:id/recording Add recording to call. 
-	**Purpose**: Associate a recording with a completed call session. 
-	**Implementation Details**: Links a recording reference to a call session for later playback. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "recordingRef": "string" }` 
-	**Response**: `{ "id": "string", "recordingRef": "string", "updatedAt": "date" }` 
**File**: `src/presentation/controllers/CallController.ts` 
**Dependencies**: CallService, RBAC middleware 
 
#### POST /calls/:id/metrics Record call quality metrics. 
-	**Purpose**: Submit quality metrics for a call session. 
-	**Implementation Details**: Records technical metrics such as packet loss, round-trip time, jitter, and bitrate for quality analysis. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Request Body**: `{ "packetLoss": "number", "rtt": "number", "jitter": "number", "bitrate": "number" }` 
-	**Response**: `{ "message": "Metrics recorded successfully", "qosAction": "object (optional)" }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### GET /calls/:id/metrics Get call quality metrics. 
-	**Purpose**: Retrieve quality metrics for a call session. 
-	**Implementation Details**: Returns historical quality metrics for a call session with optional limit on results. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Query Parameters**: `limit` (number, optional) 
-	**Response**: `{ "metrics": [{ "packetLoss": "number", "rtt": "number", "jitter": "number", 
"bitrate": "number", "recordedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
#### GET /calls/:id/qos-actions Get QoS actions for a call. 
-	**Purpose**: Retrieve quality of service actions taken during a call. 
-	**Implementation Details**: Returns actions taken to maintain call quality such as bandwidth adjustments or codec changes. - **Authentication**: Bearer token required 
-	**Authorization**: Conversation membership required 
-	**Response**: `{ "actions": [{ "type": "string", "description": "string", "appliedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CallController.ts` 
-	**Dependencies**: CallService, RBAC middleware 
 
 
### WebRTC Endpoints 
 
#### POST /webrtc/offer Create WebRTC offer. 
-	**Purpose**: Initiate WebRTC connection by creating an offer. 
-	**Implementation Details**: Generates a WebRTC offer SDP for establishing peer-to-peer connections. Used during call setup. - **Authentication**: Bearer token required 
-	**Request Body**: `{ "conversationId": "string", "sdp": "string" }` 
-	**Response**: `{ "offerId": "string", "sdp": "string" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
#### POST /webrtc/answer Create WebRTC answer. 
-	**Purpose**: Respond to a WebRTC offer with an answer. 
-	**Implementation Details**: Generates a WebRTC answer SDP in response to an offer. 
Used during call setup. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "offerId": "string", "sdp": "string" }` 
-	**Response**: `{ "answerId": "string" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
#### POST /webrtc/candidates Exchange ICE candidates. 
-	**Purpose**: Exchange ICE candidates for NAT traversal. 
-	**Implementation Details**: Facilitates exchange of ICE candidates between peers to establish direct connections. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "sessionId": "string", "candidate": "string" }` 
-	**Response**: `{ "message": "ICE candidate exchanged successfully" }` 
-	**File**: `src/presentation/controllers/WebRTCController.ts` 
-	**Dependencies**: WebRTCService 
 
### Compliance Endpoints 
 
#### DELETE /dsr/user/:userId 
Delete user data for compliance (admin only). 
-	**Purpose**: Remove all chat and call data for a user as required by privacy regulations. **Implementation Details**: Administrator-only endpoint that permanently deletes all messages, conversations, and call records associated with a user. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "User data deletion initiated" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
#### GET /dsr/user/:userId/export 
Export user data for compliance (admin only). 
-	**Purpose**: Generate export of all chat and call data for a user as required by privacy regulations. 
-	**Implementation Details**: Administrator-only endpoint that collects all messages, conversations, and call records associated with a user for export. Formats data in standard export formats. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or Super Admin role required 
-	**Response**: `{ "message": "Data export initiated", "exportId": "string" }` 
-	**File**: `src/presentation/controllers/ChatController.ts` 
-	**Dependencies**: ChatService, RBAC middleware 
 
### System Endpoints 
 
#### GET /version 
Get service version. 
-	**Purpose**: Retrieve the current version of the service. 
-	**Response**: `{ "version": "string" }` 
-	**File**: `src/presentation/routes.ts` 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "chat-calls", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Expiry Sweeper 
Periodically cleans up expired ephemeral messages and blobs. 
-	**Purpose**: Maintain system performance by removing expired temporary data. - **Implementation Details**: Runs at regular intervals to identify and delete expired ephemeral messages and associated media blobs. Implements efficient database queries to minimize impact on performance. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/ExpirySweeper.ts` 
-	**Dependencies**: EphemeralMessageService 
 
### Delivery Reconciler 
Reconciles message delivery statuses. 
-	**Purpose**: Ensure message delivery statuses are accurately tracked and updated. - **Implementation Details**: Periodically checks delivery acknowledgments and updates message statuses. Handles delivery failures and retries undelivered messages. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/DeliveryReconciler.ts` 
-	**Dependencies**: MessageStatusRepository, NotificationService 
 
### Attachment Scanner 
Scans attachments for security and compliance. 
-	**Purpose**: Ensure attachments meet security and compliance requirements. - **Implementation Details**: Scans uploaded attachments for malware, inappropriate content, and policy violations. Integrates with AI services for content analysis. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/AttachmentScanner.ts` 
-	**Dependencies**: AttachmentRepository, AiIntegrationService 
 
### Conversation Compactor 
Optimizes conversation storage. 
-	**Purpose**: Reduce storage requirements by compacting conversation data. 
-	**Implementation Details**: Archives old conversations and compresses message data to optimize storage usage while maintaining accessibility. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/ConversationCompactor.ts` 
-	**Dependencies**: ConversationRepository, MessageRepository 
 
### Presence Heartbeat 
Maintains user presence information. 
 
**Purpose**: Track user online/offline status for real-time communication. 
**Implementation Details**: Updates user presence status based on heartbeat signals from clients. Manages presence timeouts and status transitions. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/PresenceHeartbeat.ts` 
 
### Call Cleanup 
Cleans up ended call sessions. 
-	**Purpose**: Maintain system performance by removing completed call session data. 
-	**Implementation Details**: Periodically identifies and cleans up ended call sessions. Emits call termination events and updates call statistics. 
-	**Schedule**: Every minute 
-	**File**: `src/background-jobs/CallCleanup.ts` 
 
### Call Recording Processor Processes call recordings. 
-	**Purpose**: Handle post-call recording processing and storage. 
-	**Implementation Details**: Transcodes call recordings to standard formats, applies metadata, and stores recordings securely. Implements retention policies for compliance. 
-	**Schedule**: Configurable 
-	**File**: `src/background-jobs/CallRecordingProcessor.ts` 
-	**Dependencies**: CallSessionRepository, StorageService 
 
## Integrations 
 
### WebSocket 
Real-time communication via WebSocket connections. 
-	**Purpose**: Enable real-time messaging and presence updates 
-	**Features**: Bidirectional communication, message broadcasting, presence notifications 
-	**File**: WebSocket server implementation 
-	**Configuration**: WebSocket server parameters 
 
### Database 
 
#### PostgreSQL 
Primary relational database for chat and call data. 
-	**Purpose**: Persistent storage for conversations, messages, call sessions, and metadata 
-	**Features**: ACID transactions, connection pooling, JSON support, full-text search 
-	**File**: Database connection management 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for session data and presence information. 
-	**Purpose**: Improve performance for real-time features and temporary data storage 
-	**Features**: Key-value storage, pub/sub messaging, TTL expiration 
-	**File**: Redis client implementation 
-	**Configuration**: Redis connection parameters 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming for chat and call events. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Storage 
 
#### Cloud Storage 
Object storage for media attachments and call recordings. 
-	**Purpose**: Store media files, images, videos, and call recordings - **Features**: Scalable storage, CDN integration, encryption at rest 
-	**File**: Storage service implementation 
-	**Configuration**: Storage provider credentials 
 
### AI Services 
 
#### AI Gateway Integration 
Integration with AI services for content analysis and moderation. 
-	**Purpose**: Enhance security and user experience with AI-powered features 
-	**Features**: Content moderation, sentiment analysis, spam detection 
-	**File**: `src/application/services/AiIntegrationService.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
**Features**: Automatic instrumentation, trace context propagation, metric collection **File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/infrastructure/observability/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Message Service 
Core messaging functionality. 
-	**Purpose**: Handle message creation, retrieval, and management 
-	**Implementation Details**: Implements message persistence, content validation, and access controls 
-	**File**: `src/application/services/ChatService.ts` 
-	**Related Modules**: ChatController, MessageRepository 
 
### Call Service 
Voice and video call management. 
-	**Purpose**: Manage real-time voice and video communications 
-	**Implementation Details**: Handles call session lifecycle, participant management, and quality monitoring 
-	**File**: `src/application/services/CallService.ts` 
-	**Related Modules**: CallController, CallSessionRepository 
 
### Presence Service User presence tracking. 
-	**Purpose**: Track and broadcast user online/offline status 
-	**Implementation Details**: Manages presence states, heartbeat processing, and status notifications 
-	**File**: `src/application/services/PresenceService.ts` 
-	**Related Modules**: PresenceController, PresenceRepository 
 
### Ephemeral Message Service Temporary message handling. 
-	**Purpose**: Manage messages that automatically expire 
-	**Implementation Details**: Handles message TTL, expiration scheduling, and cleanup 
-	**File**: `src/application/services/EphemeralMessageService.ts` 
 
**Related Modules**: EphemeralMessageController, ExpirySweeper 
 
### WebRTC Service 
WebRTC signaling and connection management. 
-	**Purpose**: Facilitate peer-to-peer real-time communication 
-	**Implementation Details**: Manages SDP offers/answers, ICE candidate exchange, and connection state 
-	**File**: `src/application/services/WebRTCService.ts` 
-	**Related Modules**: WebRTCController 
 
### Notification Service Push notification delivery. 
-	**Purpose**: Deliver push notifications for messages and calls 
-	**Implementation Details**: Integrates with mobile push providers and handles notification routing 
-	**File**: `src/application/services/NotificationService.ts` 
-	**Related Modules**: NotificationController 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3003) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
 
#### Kafka Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### Storage Configuration 
**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY** - Storage access key 
-	**STORAGE_SECRET_KEY** - Storage secret key 
 
#### AI Integration Configuration 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### WebRTC Configuration 
-	**TURN_SERVER_URL** - TURN server URL for NAT traversal 
-	**TURN_SERVER_USERNAME** - TURN server username 
-	**TURN_SERVER_CREDENTIAL** - TURN server credential 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Community & Live Service 
 
The Community & Live Service provides community management and live streaming capabilities for the Nexliox platform. It enables creators to build and manage communities, host live sessions, stream video content, and engage with their audience through various interactive features. 
 
## API Endpoints 
 
### Community Management Endpoints 
 
#### POST /communities Create a new community. 
-	**Purpose**: Allow users to create new communities with different access models. 
-	**Implementation Details**: Supports public, private, and premium community types. Premium communities require KYC2 verification. Implements validation for community names, descriptions, and fee structures. Integrates with user profile service to verify creator status. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "name": "string", "description": "string (optional)", "type": "public|private|premium", "joinFee": "number (optional)", "currency": "string (optional, default: USD)" }` 
**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", 
"joinFee": "number", "currency": "string", "ownerId": "string", "createdAt": "date", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, UserProfileServiceClient 
 
#### GET /communities Search for communities. 
-	**Purpose**: Discover and search for communities based on various criteria. 
-	**Implementation Details**: Supports text search, filtering by type, and pagination. Returns community metadata including member counts, recent activity, and creator information. 
-	**Query Parameters**: `q` (string, optional), `type` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "communities": [{ "id": "string", "name": "string", "description": "string", 
"type": "string", "memberCount": "number", "creator": { "id": "string", "username": "string" 
} }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id Get community details. 
-	**Purpose**: Retrieve detailed information about a specific community. 
-	**Implementation Details**: Returns comprehensive community information including description, member count, creator details, and recent posts. Requires membership for private communities. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", 
"joinFee": "number", "currency": "string", "ownerId": "string", "memberCount": "number", 
"createdAt": "date", "updatedAt": "date", "creator": { "id": "string", "username": "string" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### PATCH /communities/:id Update community details. 
-	**Purpose**: Modify community metadata and settings. 
-	**Implementation Details**: Allows community owners to update name, description, join fees, and status. Implements access control to ensure only owners can make changes. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
 
**Request Body**: `{ "name": "string (optional)", "description": "string (optional)", "joinFee": "number (optional)", "currency": "string (optional)", "status": 
"active|inactive|archived (optional)" }` 
-	**Response**: `{ "id": "string", "name": "string", "description": "string", "type": "string", "joinFee": "number", "currency": "string", "ownerId": "string", "status": "string", 
"updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### DELETE /communities/:id Delete a community. 
-	**Purpose**: Permanently remove a community and all associated data. - **Implementation Details**: Owner-only endpoint that permanently deletes a community, all posts, memberships, and related data. Implements audit logging for compliance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Response**: `{ "message": "Community deleted successfully" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Membership Endpoints 
 
#### POST /communities/:id/join Join a community. 
-	**Purpose**: Allow users to become members of a community. 
-	**Implementation Details**: Handles joining public communities directly, requesting access to private communities, and purchasing memberships for premium communities. 
Processes payments for premium communities. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "paymentMethodId": "string (optional, for premium communities)" 
}` 
-	**Response**: `{ "membershipId": "string", "userId": "string", "communityId": "string", 
"joinedAt": "date", "expiresAt": "date (optional, for premium communities)" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/leave Leave a community. 
-	**Purpose**: Allow users to leave a community they're a member of. 
-	**Implementation Details**: Removes user membership from a community. For premium communities, handles refund policies according to business rules. **Authentication**: Bearer token required 
-	**Response**: `{ "message": "Successfully left community" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/members Get community members. 
-	**Purpose**: Retrieve the list of members in a community. 
-	**Implementation Details**: Returns paginated list of community members with user profiles. Supports filtering by role and search by username. 
-	**Authentication**: Bearer token required 
-	**Query Parameters**: `role` (string, optional), `q` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "members": [{ "id": "string", "userId": "string", "username": "string", 
"role": "string", "joinedAt": "date" }], "pagination": { "limit": "number", "offset": "number", 
"total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/convert-to-premium Convert community to premium. 
-	**Purpose**: Upgrade a community to premium status with paid membership. - **Implementation Details**: Allows community owners to convert their community to premium with specified join fees. Implements validation for fee amounts and currency. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "joinFee": "number", "currency": "string (optional, default: USD)" }` 
-	**Response**: `{ "id": "string", "name": "string", "type": "premium", "joinFee": "number", 
"currency": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/purchase-membership Purchase premium membership. 
-	**Purpose**: Allow users to purchase membership to a premium community. - **Implementation Details**: Processes payments for premium community memberships. Integrates with payment services and handles subscription management. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "paymentMethodId": "string" }` 
-	**Response**: `{ "membershipId": "string", "userId": "string", "communityId": "string", 
"joinedAt": "date", "expiresAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService 
 
### Live Session Endpoints 
 
#### POST /communities/:id/live/start Start a live session. 
-	**Purpose**: Begin a live streaming session in a community. 
-	**Implementation Details**: Initializes a live session with streaming capabilities. Integrates with video service for stream provisioning and returns streaming credentials to clients. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "description": "string (optional)" }` 
-	**Response**: `{ "sessionId": "string", "streamKey": "string", "streamUrl": "string", "startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
#### POST /communities/:id/live/end End a live session. 
-	**Purpose**: Terminate an ongoing live streaming session. 
-	**Implementation Details**: Ends a live session and triggers recording archival process. 
Notifies participants and updates session metadata. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community moderator or owner required 
-	**Response**: `{ "sessionId": "string", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/video/start Start video streaming. 
-	**Purpose**: Begin video streaming in a community. 
-	**Implementation Details**: Initializes video streaming with recording capabilities. 
Integrates with video service for stream provisioning. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "description": "string (optional)" }` 
-	**Response**: `{ "streamId": "string", "streamKey": "string", "streamUrl": "string", "startedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService, VideoServiceClient 
 
 
#### POST /communities/:id/video/end End video streaming. 
-	**Purpose**: Terminate video streaming session. 
-	**Implementation Details**: Ends video streaming and triggers recording archival process. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community moderator or owner required 
-	**Response**: `{ "streamId": "string", "endedAt": "date", "duration": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/live/chat Send live chat message. 
-	**Purpose**: Send a message to the live chat during a session. 
-	**Implementation Details**: Posts messages to live chat with user attribution. 
Implements rate limiting and content moderation. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "message": "string" }` 
-	**Response**: `{ "messageId": "string", "userId": "string", "username": "string", 
"message": "string", "sentAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/live/chat Get live chat messages. 
-	**Purpose**: Retrieve messages from the live chat during a session. 
-	**Implementation Details**: Returns paginated list of live chat messages with user information. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) - **Response**: `{ "messages": [{ "messageId": "string", "userId": "string", "username": 
"string", "message": "string", "sentAt": "date" }], "pagination": { "limit": "number", "offset": 
"number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/live/replay Get live session replay. 
-	**Purpose**: Retrieve recorded replay of a completed live session. 
**Implementation Details**: Returns information about archived live session recordings. 
Integrates with video service to provide playback URLs. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "sessionId": "string", "recordingUrl": "string", "duration": "number", "recordedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
### Audio Room Endpoints 
 
#### POST /communities/:id/audio-rooms Create audio room. 
-	**Purpose**: Create a new audio room for voice conversations. 
-	**Implementation Details**: Initializes an audio room with voice conferencing capabilities. Integrates with audio service for session provisioning. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "name": "string", "description": "string (optional)", 
"maxParticipants": "number (optional)" }` 
-	**Response**: `{ "roomId": "string", "name": "string", "sessionId": "string", "createdAt": 
"date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/audio-rooms/:sessionId/join Join audio room. 
-	**Purpose**: Join an existing audio room session. 
-	**Implementation Details**: Adds user to an audio room session. Returns connection credentials for audio client. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "sessionId": "string", "connectionToken": "string", "joinedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /communities/:id/audio-rooms/:sessionId/leave Leave audio room. 
-	**Purpose**: Leave an audio room session. 
-	**Implementation Details**: Removes user from an audio room session. 
**Authentication**: Bearer token required 
**Authorization**: Community membership required 
**Response**: `{ "message": "Successfully left audio room" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/audio-rooms/:sessionId/participants Get audio room participants. 
-	**Purpose**: Retrieve list of participants in an audio room. 
-	**Implementation Details**: Returns current participants in an audio room with join timestamps. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "participants": [{ "userId": "string", "username": "string", "joinedAt": 
"date" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Exclusive Content Endpoints 
 
#### POST /communities/:id/exclusive-content Create exclusive content. 
-	**Purpose**: Create content that is only accessible to community members. 
-	**Implementation Details**: Creates exclusive posts, media, or other content. Supports various content types and access controls. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "content": "string", "contentType": 
"text|image|video", "accessLevel": "member|premium (optional)" }` 
-	**Response**: `{ "contentId": "string", "title": "string", "content": "string", "contentType": 
"string", "accessLevel": "string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/exclusive-content Get exclusive content. 
-	**Purpose**: Retrieve exclusive content for community members. 
-	**Implementation Details**: Returns paginated list of exclusive content. Filters based on user's membership level. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) **Response**: `{ "content": [{ "contentId": "string", "title": "string", "content": "string", 
"contentType": "string", "accessLevel": "string", "createdAt": "date" }], "pagination": { 
"limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Analytics Endpoints 
 
#### GET /communities/:id/analytics Get community analytics. 
-	**Purpose**: Retrieve analytics data for a community. 
-	**Implementation Details**: Returns engagement metrics, growth statistics, and activity data for community owners and moderators. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "memberCount": "number", "activeMembers": "number", 
"postsLastWeek": "number", "engagementRate": "number", "liveSessions": "number", 
"revenue": "number" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/leaderboard Get community leaderboard. 
-	**Purpose**: Retrieve ranking of communities by activity and engagement. 
-	**Implementation Details**: Returns ranked list of communities based on metrics like member count, activity level, and engagement. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "communities": [{ "id": "string", "name": "string", "rank": "number", 
"memberCount": "number", "activityScore": "number" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Automoderator Endpoints 
 
#### POST /communities/:id/automoderator/rules Create automoderator rule. 
-	**Purpose**: Define rules for automated content moderation. 
-	**Implementation Details**: Allows community owners to create custom moderation rules based on keywords, user behavior, or content patterns. Integrates with AI Gateway for content analysis. 
**Authentication**: Bearer token required 
**Authorization**: Community ownership required 
 
**Request Body**: `{ "pattern": "string", "action": "warn|mute|ban", "severity": 
"low|medium|high" }` 
-	**Response**: `{ "ruleId": "string", "pattern": "string", "action": "string", "severity": "string", "createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService, AIGatewayClient 
 
#### GET /communities/:id/automoderator/rules Get automoderator rules. 
-	**Purpose**: Retrieve list of automoderator rules for a community. 
-	**Implementation Details**: Returns all automoderator rules defined for a community. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "rules": [{ "ruleId": "string", "pattern": "string", "action": "string", 
"severity": "string", "createdAt": "date" }] }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Post Flair Endpoints 
 
#### POST /communities/:id/post-flairs Create post flair. 
-	**Purpose**: Create a new flair tag for community posts. 
-	**Implementation Details**: Allows community owners to create custom flair tags with colors and icons for categorizing posts. - **Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "name": "string", "color": "string", "icon": "string (optional)" }` 
-	**Response**: `{ "flairId": "string", "name": "string", "color": "string", "icon": "string", 
"createdAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/post-flairs Get post flairs. 
-	**Purpose**: Retrieve list of post flairs for a community. 
-	**Implementation Details**: Returns all post flair tags defined for a community. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "flairs": [{ "flairId": "string", "name": "string", "color": "string", "icon": "string", "createdAt": "date" }] }` 
**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService 
 
#### PATCH /communities/:id/post-flairs/:flairId Update post flair. 
-	**Purpose**: Modify an existing post flair tag. 
-	**Implementation Details**: Allows community owners to update flair name, color, or icon. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Request Body**: `{ "name": "string (optional)", "color": "string (optional)", "icon": 
"string (optional)" }` 
-	**Response**: `{ "flairId": "string", "name": "string", "color": "string", "icon": "string", "updatedAt": "date" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### DELETE /communities/:id/post-flairs/:flairId Delete post flair. 
-	**Purpose**: Remove a post flair tag from a community. 
-	**Implementation Details**: Deletes a flair tag and removes it from all associated posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community ownership required 
-	**Response**: `{ "message": "Post flair deleted successfully" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Post Endpoints 
 
#### POST /communities/:id/posts Create post. 
-	**Purpose**: Create a new post in a community. 
-	**Implementation Details**: Creates a new post with text, media, or other content. 
Supports flair tagging and exclusive content flags. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string", "content": "string", "contentType": 
"text|image|video", "flairId": "string (optional)", "isExclusive": "boolean (optional)" }` - **Response**: `{ "postId": "string", "title": "string", "content": "string", "contentType": 
"string", "flairId": "string", "isExclusive": "boolean", "authorId": "string", "createdAt": "date" }` 
**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService 
 
#### GET /communities/:id/posts Get posts. 
-	**Purpose**: Retrieve posts from a community. 
-	**Implementation Details**: Returns paginated list of community posts. Supports filtering by flair and search by content. - **Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Query Parameters**: `flairId` (string, optional), `q` (string, optional), `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "posts": [{ "postId": "string", "title": "string", "content": "string", 
"contentType": "string", "flairId": "string", "authorId": "string", "authorName": "string", "createdAt": "date" }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### GET /communities/:id/posts/exclusive Get exclusive posts. 
-	**Purpose**: Retrieve exclusive posts for premium community members. 
-	**Implementation Details**: Returns paginated list of exclusive content posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required (premium for exclusive content) 
-	**Query Parameters**: `limit` (number, optional), `offset` (number, optional) 
-	**Response**: `{ "posts": [{ "postId": "string", "title": "string", "content": "string", 
"contentType": "string", "authorId": "string", "authorName": "string", "createdAt": "date" }], 
"pagination": { "limit": "number", "offset": "number", "total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### PATCH /communities/:id/posts/:postId Update post. 
-	**Purpose**: Modify an existing post. 
-	**Implementation Details**: Allows post authors to update post content, title, or flair. 
Implements access control to ensure only authors can modify their posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Request Body**: `{ "title": "string (optional)", "content": "string (optional)", "flairId": 
"string (optional)", "isExclusive": "boolean (optional)" }` 
-	**Response**: `{ "postId": "string", "title": "string", "content": "string", "contentType": 
"string", "flairId": "string", "isExclusive": "boolean", "updatedAt": "date" }` **File**: `src/presentation/controllers/CommunityController.ts` **Dependencies**: CommunityService 
 
#### DELETE /communities/:id/posts/:postId Delete post. 
-	**Purpose**: Remove a post from a community. 
-	**Implementation Details**: Deletes a post and all associated comments. Implements access control to ensure only authors or moderators can delete posts. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Community membership required 
-	**Response**: `{ "message": "Post deleted successfully" }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
### Compliance Endpoints 
 
#### GET /dsr/audit-logs 
Get audit logs for compliance. 
-	**Purpose**: Retrieve audit logs for Data Subject Rights compliance. 
-	**Implementation Details**: Returns audit logs of user activities for compliance purposes. Implements access controls for authorized personnel only. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or compliance officer role required 
-	**Query Parameters**: `userId` (string, optional), `startDate` (date, optional), `endDate` (date, optional) 
-	**Response**: `{ "logs": [{ "id": "string", "userId": "string", "action": "string", "resource": 
"string", "timestamp": "date" }], "pagination": { "limit": "number", "offset": "number", 
"total": "number" } }` 
-	**File**: `src/presentation/controllers/CommunityController.ts` 
-	**Dependencies**: CommunityService 
 
#### POST /dsr/redact 
Redact user data for compliance. 
-	**Purpose**: Redact or delete user data as required by privacy regulations. - **Implementation Details**: Processes data redaction requests by removing or anonymizing user data while preserving system integrity. Implements audit logging for compliance tracking. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or compliance officer role required 
-	**Request Body**: `{ "userId": "string", "redactType": "anonymize|delete" }` 
-	**Response**: `{ "message": "User data redacted successfully", "redactId": "string" }` 
**File**: `src/presentation/controllers/CommunityController.ts` 
**Dependencies**: CommunityService 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "community-live", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Background Jobs 
 
### Live Session Job 
Handles various live session related background tasks. 
-	**Purpose**: Manage live session archival, metrics collection, auto-refunds, and retention cleanup. 
-	**Implementation Details**: Processes ended live sessions, archives recordings, collects metrics, processes refunds for short sessions, and cleans up expired recordings. 
 
#### Live Archive Uploader 
Uploads recordings of ended live sessions. 
-	**Schedule**: Regular intervals 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
#### Community Metric Snapshot 
Collects and stores community metrics. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService 
 
#### Auto Refund Processor 
Processes automatic refunds for failed or short live sessions. 
-	**Schedule**: Regular intervals 
-	**File**: `src/background-jobs/LiveSessionJob.ts` **Dependencies**: CommunityService 
 
 
#### Recording Retention Cleanup 
Deletes expired live session recordings. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/LiveSessionJob.ts` 
-	**Dependencies**: CommunityService, VideoServiceClient 
 
### Subscription Job 
Handles community membership subscription related background tasks. 
-	**Purpose**: Manage subscription grace periods and cleanup expired memberships. - **Implementation Details**: Extends grace periods for expiring memberships and cleans up expired memberships. 
 
#### Subscription Grace Handler 
Extends grace periods for expiring memberships. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/SubscriptionJob.ts` 
-	**Dependencies**: CommunityService 
 
#### Expired Membership Cleanup 
Cleans up expired community memberships. 
-	**Schedule**: Daily 
-	**File**: `src/background-jobs/SubscriptionJob.ts` 
-	**Dependencies**: CommunityService 
 
### Job Scheduler 
Coordinates execution of background jobs. 
-	**Purpose**: Schedule and run various background maintenance tasks. 
-	**Implementation Details**: Manages job scheduling, execution intervals, and error handling for all background jobs. 
-	**File**: `src/background-jobs/JobScheduler.ts` 
 
## Integrations 
 
### Video Service 
Streaming and recording management. 
-	**Purpose**: Handle live streaming, video recording, and playback 
-	**Features**: Stream provisioning, recording management, content delivery 
-	**File**: `src/infrastructure/services/VideoServiceClient.ts` 
-	**Configuration**: Video service URL and API key 
 
### User Profile Service 
User information and profile management. 
-	**Purpose**: Retrieve user profile information and verify user status 
-	**Features**: User lookup, profile retrieval, creator verification 
-	**File**: `src/infrastructure/services/UserProfileServiceClient.ts` 
-	**Configuration**: User profile service URL and API key 
 
### AI Gateway 
AI-powered content moderation and analysis. 
-	**Purpose**: Enhance community safety with AI-powered moderation 
-	**Features**: Content analysis, spam detection, inappropriate content identification 
-	**File**: `src/infrastructure/services/AIGatewayClient.ts` 
-	**Configuration**: AI Gateway URL and API key 
 
### Payment Service 
Payment processing for premium communities. 
-	**Purpose**: Handle membership payments and subscription management 
-	**Features**: Payment processing, subscription management, refund handling 
-	**File**: Integrated through CommunityService 
-	**Configuration**: Payment service credentials 
 
### Database 
 
#### Cassandra 
Primary database for community and live session data. 
-	**Purpose**: Scalable storage for community data, posts, and live session metadata 
-	**Features**: High availability, linear scalability, tunable consistency 
-	**File**: Database connection management 
-	**Configuration**: Cassandra cluster addresses, keyspace 
 
### Message Queue 
 
#### Apache Kafka 
Event streaming for community events. 
-	**Purpose**: Enable real-time event processing and system integration 
-	**Features**: High-throughput message processing, fault tolerance, partitioning 
-	**File**: EventBus implementation 
-	**Configuration**: Kafka broker addresses 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: `src/presentation/middleware/metrics.ts` 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Community Service 
Core community management functionality. 
-	**Purpose**: Handle community creation, membership management, and content moderation 
-	**Implementation Details**: Implements business logic for community operations, access controls, and data management 
-	**File**: `src/application/services/CommunityServiceImpl.ts` 
-	**Related Modules**: CommunityController, CommunityRepository 
 
### Live Session Service 
Live streaming and session management. 
-	**Purpose**: Manage live sessions, streaming, and recording 
-	**Implementation Details**: Handles live session lifecycle, streaming integration, and recording management 
-	**File**: Part of CommunityService 
-	**Related Modules**: CommunityController, VideoServiceClient 
 
### Audio Room Service 
Audio conferencing management. 
-	**Purpose**: Manage audio rooms and voice conversations 
-	**Implementation Details**: Handles audio room creation, participant management, and session control 
-	**File**: Part of CommunityService 
-	**Related Modules**: CommunityController 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**CASSANDRA_CONTACT_POINTS** - Cassandra cluster contact points 
-	**CASSANDRA_KEYSPACE** - Cassandra keyspace name 
-	**CASSANDRA_USERNAME** - Cassandra username 
-	**CASSANDRA_PASSWORD** - Cassandra password 
 
#### Kafka Configuration 
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### External Service Configuration 
-	**VIDEO_SERVICE_URL** - Video service URL 
-	**VIDEO_SERVICE_API_KEY** - Video service API key 
-	**USER_PROFILE_SERVICE_URL** - User profile service URL 
-	**USER_PROFILE_SERVICE_API_KEY** - User profile service API key 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Content Creation Service 
 
The Content Creation Service provides tools and infrastructure for creating, managing, and organizing digital content assets, drafts, and templates within the Nexliox platform. It enables users to store media assets, save works in progress, and utilize reusable templates for consistent content creation. 
 
## API Endpoints 
 
### Asset Management Endpoints 
 
#### POST /assets 
Create a new asset. 
-	**Purpose**: Register a new digital asset in the system. 
-	**Implementation Details**: Stores metadata and licensing information for digital assets such as images, videos, audio files, and documents. Integrates with cloud storage services to reference actual file locations. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "storageRef": "string", "metadata": "object (optional)", "licenseInfo": 
"object (optional)" }` 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /assets/:id Get asset by ID. 
-	**Purpose**: Retrieve details of a specific asset. 
-	**Implementation Details**: Returns complete asset information including metadata, licensing details, and storage references. - **Authentication**: Bearer token required 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### PUT /assets/:id Update an asset. 
-	**Purpose**: Modify metadata or licensing information for an asset. 
-	**Implementation Details**: Allows updating asset metadata and licensing information while preserving the original storage reference. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "metadata": "object (optional)", "licenseInfo": "object (optional)" }` 
-	**Response**: `{ "asset": { "id": "string", "storageRef": "string", "metadata": "object", 
"licenseInfo": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### DELETE /assets/:id Delete an asset. 
-	**Purpose**: Remove an asset from the system. 
-	**Implementation Details**: Deletes asset metadata and licensing information from the database. Does not automatically delete files from storage services. - **Authentication**: Bearer token required 
 
**Response**: `{ "message": "Asset deleted successfully" }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
### Asset Job Endpoints 
 
#### POST /asset-jobs Create an asset job. 
-	**Purpose**: Initiate background processing tasks for assets. 
-	**Implementation Details**: Creates jobs for asset processing such as format conversion, optimization, or analysis. Jobs are processed asynchronously by worker services. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "jobType": "string" }` 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "pending", 
"createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /asset-jobs/:id Get asset job by ID. 
-	**Purpose**: Retrieve details of a specific asset processing job. 
-	**Implementation Details**: Returns job status, progress information, and results when completed. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "string", "progress": "number", "result": "object", "createdAt": "date", "updatedAt": "date", "completedAt": "date (optional)" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### GET /asset-jobs/pending Get pending asset jobs. 
-	**Purpose**: Retrieve list of pending asset processing jobs. 
-	**Implementation Details**: Returns jobs that are waiting to be processed. Restricted to admin and worker roles. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin or worker role required 
-	**Response**: `{ "jobs": [{ "id": "string", "jobType": "string", "status": "pending", "createdAt": "date" }] }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### PUT /asset-jobs/:id Update an asset job. 
-	**Purpose**: Modify status or progress of an asset processing job. 
-	**Implementation Details**: Allows updating job status, progress percentage, and results. Used by worker services to report job progress. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "status": "string (optional)", "progress": "number (optional)", 
"result": "object (optional)" }` 
-	**Response**: `{ "job": { "id": "string", "jobType": "string", "status": "string", "progress": 
"number", "result": "object", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
#### DELETE /asset-jobs/:id Delete an asset job. 
-	**Purpose**: Remove an asset processing job from the system. 
-	**Implementation Details**: Deletes job record from the database. Does not affect associated assets or files. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Asset job deleted successfully" }` 
-	**File**: `src/presentation/controllers/AssetController.ts` 
-	**Dependencies**: AssetService 
 
### Draft Management Endpoints 
 
#### POST /drafts Create a new draft. 
-	**Purpose**: Save a work in progress for later editing. 
-	**Implementation Details**: Stores draft content with user association and version tracking. Supports rich content specifications including text, media references, and layout information. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "userId": "string", "spec": "object" }` 
-	**Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### GET /drafts/:id Get draft by ID. 
-	**Purpose**: Retrieve a specific draft for editing. 
**Implementation Details**: Returns complete draft content and metadata for continued editing. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### GET /drafts/user/:userId Get drafts by user ID. 
-	**Purpose**: Retrieve all drafts belonging to a specific user. 
-	**Implementation Details**: Returns paginated list of user's drafts with basic metadata. 
Supports filtering and sorting. 
-	**Authentication**: Bearer token required 
-	**Authorization**: User or admin role required 
-	**Response**: `{ "drafts": [{ "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### PUT /drafts/:id Update a draft. 
-	**Purpose**: Modify content of an existing draft. 
-	**Implementation Details**: Updates draft content and increments version number. 
Implements optimistic locking to prevent concurrent modification conflicts. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "spec": "object (optional)", "version": "number (optional)" }` - **Response**: `{ "draft": { "id": "string", "userId": "string", "spec": "object", "version": 
"number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### DELETE /drafts/:id Delete a draft. 
-	**Purpose**: Remove a draft from the system. 
-	**Implementation Details**: Permanently deletes a draft and all associated content. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Draft deleted successfully" }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
#### POST /drafts/cleanup-expired 
Cleanup expired drafts. 
-	**Purpose**: Remove old drafts that have exceeded their retention period. 
-	**Implementation Details**: Deletes drafts that have not been modified for a specified period. Administrative endpoint for maintenance. 
-	**Authentication**: Bearer token required 
-	**Authorization**: Admin role required 
-	**Response**: `{ "message": "Cleaned up X expired drafts", "deletedCount": "number" }` 
-	**File**: `src/presentation/controllers/DraftController.ts` 
-	**Dependencies**: DraftService 
 
### Template Management Endpoints 
 
#### POST /templates Create a new template. 
-	**Purpose**: Save content as a reusable template. 
-	**Implementation Details**: Stores template content with ownership and sharing settings. Templates can be marked as public for community use. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "ownerId": "string", "metadata": "object (optional)" }` 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### GET /templates/:id Get template by ID. 
-	**Purpose**: Retrieve a specific template for use. 
-	**Implementation Details**: Returns complete template content and metadata for instantiation in new content. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### GET /templates/user/:ownerId Get templates by owner ID. 
-	**Purpose**: Retrieve all templates owned by a specific user. 
-	**Implementation Details**: Returns list of user's templates with metadata. Supports filtering by public/private status. 
-	**Authentication**: Bearer token required 
-	**Authorization**: User or admin role required 
 
**Response**: `{ "templates": [{ "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### GET /templates/public Get public templates. 
-	**Purpose**: Retrieve publicly available templates for community use. 
-	**Implementation Details**: Returns list of public templates sorted by popularity or recency. 
-	**Response**: `{ "templates": [{ "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" }] }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### PUT /templates/:id Update a template. 
-	**Purpose**: Modify template metadata or sharing settings. 
-	**Implementation Details**: Allows updating template metadata and changing public/private status. 
-	**Authentication**: Bearer token required 
-	**Request Body**: `{ "public": "boolean (optional)", "metadata": "object (optional)" }` 
-	**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### DELETE /templates/:id Delete a template. 
-	**Purpose**: Remove a template from the system. 
-	**Implementation Details**: Permanently deletes a template and all associated metadata. 
-	**Authentication**: Bearer token required 
-	**Response**: `{ "message": "Template deleted successfully" }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
#### POST /templates/:id/increment-usage Increment template usage count. 
-	**Purpose**: Track template popularity and usage statistics. 
-	**Implementation Details**: Increments the usage counter for a template when it's instantiated in new content. 
**Authentication**: Bearer token required 
**Response**: `{ "template": { "id": "string", "ownerId": "string", "metadata": "object", 
"public": "boolean", "usageCount": "number", "createdAt": "date", "updatedAt": "date" } }` 
-	**File**: `src/presentation/controllers/TemplateController.ts` 
-	**Dependencies**: TemplateService 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "content-creation", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
## Integrations 
 
### Storage Services 
Cloud storage integration for asset files. 
-	**Purpose**: Store and retrieve digital asset files 
-	**Features**: Multiple storage provider support, secure access controls, CDN integration 
-	**File**: Integrated through AssetService 
-	**Configuration**: Storage provider credentials and endpoints 
 
### Database 
 
#### PostgreSQL 
Primary relational database for content metadata. 
-	**Purpose**: Persistent storage for assets, drafts, templates, and job metadata 
-	**Features**: ACID transactions, connection pooling, JSON support 
-	**File**: Database connection management 
-	**Configuration**: Database connection parameters 
 
### Cache 
 
#### Redis 
In-memory cache for frequently accessed content. 
**Purpose**: Improve performance for template retrieval and draft access 
-	**Features**: Key-value storage, TTL expiration, pub/sub messaging 
-	**File**: Cache service implementation 
-	**Configuration**: Redis connection parameters 
 
### Observability 
 
#### OpenTelemetry 
Distributed tracing and metrics collection. 
-	**Purpose**: Monitor service performance and troubleshoot issues across service boundaries 
-	**Features**: Automatic instrumentation, trace context propagation, metric collection 
-	**File**: Bootstrap telemetry configuration 
-	**Configuration**: Telemetry collector endpoints 
 
#### Prometheus 
Metrics collection and querying. 
-	**Purpose**: Collect and store time-series metrics for analysis and alerting 
-	**Features**: Multi-dimensional data model, powerful query language (PromQL) 
-	**File**: Metrics collection implementation 
-	**Endpoint**: `/metrics` 
 
## Utilities 
 
### Asset Service 
Digital asset management functionality. 
-	**Purpose**: Handle asset registration, metadata management, and job coordination 
-	**Implementation Details**: Implements business logic for asset lifecycle management 
-	**File**: `src/application/services/AssetService.ts` 
-	**Related Modules**: AssetController, AssetRepository 
 
### Draft Service 
Content draft management functionality. 
-	**Purpose**: Handle draft creation, retrieval, updating, and cleanup 
-	**Implementation Details**: Implements version control and expiration management for drafts 
-	**File**: `src/application/services/DraftService.ts` 
-	**Related Modules**: DraftController, DraftRepository 
 
### Template Service 
Content template management functionality. 
**Purpose**: Handle template creation, sharing, and usage tracking 
**Implementation Details**: Implements template discovery and popularity metrics 
-	**File**: `src/application/services/TemplateService.ts` 
-	**Related Modules**: TemplateController, TemplateRepository 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3000) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL connection URL - **DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
 
#### Storage Configuration 
-	**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
-	**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY_ID** - Storage access key ID 
-	**STORAGE_SECRET_ACCESS_KEY** - Storage secret access key 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
# Creator Studio & Analytics Service 
 
## Overview 
The Creator Studio & Analytics Service manages creator profiles, content scheduling, analytics dashboards, and payout processing for the Nexliox platform. It provides APIs for creator management, content scheduling workflows, analytics reporting, and automated payout processing. 
 
## API Endpoints 
 
 
### Creator Management 
-	`GET /creators/:id` - Retrieve a creator's profile information 
-	`POST /creators` - Create a new creator profile 
 
### Creator Dashboard & Analytics 
-	`GET /creators/:id/dashboard` - Retrieve a creator's dashboard with key metrics 
-	`GET /analytics?creatorId=:id&metric=:metric&range=:range` - Retrieve analytics data for a creator 
 
### Content Scheduling 
-	`POST /schedules` - Create a new content schedule 
-	`POST /content/:id/claim` - Claim content for a creator 
 
### Payout Processing 
-	`GET /creators/:id/payouts` - Retrieve all payout requests for a creator 
-	`POST /payouts` - Initiate a new payout request 
 
## Background Jobs 
 
### PayoutProcessorJob 
Processes pending payout requests by communicating with the payments orchestration service. Updates payout statuses upon completion or failure. 
 
### RevenueVerificationJob 
Verifies creator revenue by checking views, conversions, and refund window expirations. Updates revenue status for creators with pending verification. 
 
### ScheduledPostExecutorJob 
Executes scheduled posts that are due to be published. Communicates with the social feed service to publish content and updates schedule statuses. 
 
### SnapshotExporterJob 
Exports creator data snapshots to CSV files and uploads them to BigQuery or other data warehouses for analytical purposes. 
 
## Integrations 
 
### Internal Services 
-	**Payments Orchestration Service** - Processes actual financial transactions for creator payouts 
**Social Feed Service** - Publishes scheduled content on behalf of creators 
**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
-	**Kafka** - Event streaming for real-time analytics and notifications 
-	**PostgreSQL** - Primary database for storing creator, schedule, and payout data 
-	**Redis** - Caching layer for improved performance 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**uuid** - UUID generation for unique identifiers 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payments orchestration service `SOCIAL_FEED_SERVICE_URL` - Base URL for the social feed service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle analytics processing on/off for maintenance periods 
 
## Domain Models 
 
### Creator 
Represents a content creator with attributes like user ID, tier level, and KYC status. 
 
### Schedule 
Manages content scheduling with post specifications, scheduled times, and status tracking. 
 
### PayoutRequest 
Handles payout requests with amounts, currencies, and processing status. 
 
### CreatorEvent 
Tracks various events in a creator's lifecycle for analytics purposes. 
 
# E-Commerce Service 
 
## Overview 
The E-Commerce Service manages the complete online shopping experience for the Nexliox platform, including product catalogs, order processing, seller management, and dispute resolution. It handles the full lifecycle of e-commerce transactions from product listing to order fulfillment and post-purchase support. 
 
## API Endpoints 
 
### Product Management 
-	`POST /catalog/products` - Create a new product listing 
-	`GET /catalog/products/:id` - Retrieve product details by ID 
-	`PATCH /catalog/products/:id` - Update product information 
-	`DELETE /catalog/products/:id` - Remove a product from the catalog 
-	`GET /catalog/search?q=:query` - Search products by keyword 
 
### Order Processing 
`POST /orders/checkout` - Create a new order (checkout) 
 
`POST /orders/:id/confirm` - Confirm an order (after payment) 
-	`POST /orders/:id/cancel` - Cancel an order 
-	`POST /orders/:id/ship` - Mark order as shipped 
-	`POST /orders/:id/deliver` - Mark order as delivered 
-	`GET /orders/:id` - Retrieve order details by ID 
-	`GET /orders/user/:userId` - Retrieve orders for a specific user 
-	`GET /seller/:sellerId/orders` - Retrieve orders for a specific seller 
 
### Seller Management 
-	`POST /sellers` - Create a new seller profile 
-	`GET /sellers/:id` - Retrieve seller profile by ID 
-	`PATCH /sellers/:id` - Update seller profile information 
-	`POST /sellers/:id/kyc` - Update seller KYC level 
-	`POST /sellers/:id/status` - Update seller status 
-	`POST /sellers/:id/rating` - Update seller rating 
 
### Dispute Resolution 
-	`POST /orders/:orderId/dispute` - Create a new dispute for an order 
-	`POST /disputes/:id/resolve` - Resolve a dispute 
-	`GET /disputes/:id` - Retrieve dispute details by ID 
-	`GET /orders/:orderId/disputes` - Retrieve all disputes for an order 
-	`GET /users/:userId/disputes` - Retrieve all disputes for a user 
-	`GET /disputes/unresolved` - Retrieve all unresolved disputes 
 
## Background Jobs 
 
### FraudDetectionJob 
Detects fraudulent activities by analyzing order patterns, user behavior, and applying machine learning models to score transactions. Flags high-risk orders for manual review and blocks accounts with fraudulent activity. 
 
### InventoryCleanupJob 
Cleans up expired inventory locks to free up reserved stock that is no longer needed. Runs periodically to maintain accurate inventory counts. 
 
### LedgerCompactionJob 
Archives old order events and ledger entries to separate tables, compresses data to save storage space, removes duplicate entries, and optimizes database indexes for better performance. 
 
### OrderReconciliationJob 
Reconciles orders by automatically cancelling orders that have been in 'placed' status for more than 24 hours without confirmation. 
 
### RefundProcessingJob 
Processes refunds by communicating with payment gateways to execute actual refund transactions and updating order statuses accordingly. 
 
## Integrations 
 
### Internal Services 
-	**Payments Orchestration Service** - Handles payment processing and refunds 
-	**User Profile Service** - Retrieves user information for orders and disputes 
-	**Notification Service** - Sends order status updates and dispute notifications 
-	**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
-	**PostgreSQL** - Primary database for storing product, order, and seller data 
-	**Payment Gateways** - External payment processors for transaction handling 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
 
### Configuration & Utilities 
**uuid** - UUID generation for unique identifiers 
**axios** - HTTP client for external API calls 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payments orchestration service 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle fraud detection on/off for maintenance periods 
 
## Domain Models 
 
### Product 
Represents a product listing with attributes like name, description, price, inventory, and seller information. 
 
### Order 
Manages the complete order lifecycle with statuses including placed, confirmed, shipped, delivered, cancelled, and refunded. 
 
### Seller 
Handles seller profiles with KYC levels, ratings, and status information. 
 
### Dispute 
Manages dispute resolution processes with statuses and resolution information. 
 
# Events & Scheduling Service 
 
## Overview 
The Events & Scheduling Service manages event creation, scheduling, ticketing, and RSVP functionality for the Nexliox platform. It handles the complete lifecycle of events from creation to completion, including attendee management, ticket issuance, and automated notifications. 
 
 
## API Endpoints 
 
### Event Management 
-	`POST /events` - Create a new event 
-	`GET /events/:id` - Retrieve event details by ID 
-	`PATCH /events/:id` - Update event information 
-	`DELETE /events/:id` - Delete an event 
-	`POST /events/:id/publish` - Publish an event 
-	`POST /events/:id/cancel` - Cancel an event 
-	`POST /events/:id/complete` - Mark an event as completed 
 
### Ticket Management 
-	`POST /events/:eventId/tickets` - Create a new ticket for an event 
-	`GET /tickets/:id` - Retrieve ticket details by ID 
-	`PATCH /tickets/:id` - Update ticket information 
-	`DELETE /tickets/:id` - Delete a ticket 
-	`POST /tickets/:id/pay` - Mark a ticket as paid 
-	`POST /tickets/:id/refund` - Refund a ticket 
-	`POST /tickets/:id/cancel` - Cancel a ticket 
-	`GET /events/:eventId/tickets` - Retrieve all tickets for an event 
-	`GET /users/:userId/tickets` - Retrieve all tickets for a user 
 
### RSVP Management 
-	`POST /events/:eventId/rsvp` - Create a new RSVP for an event 
-	`GET /rsvps/:id` - Retrieve RSVP details by ID 
-	`PATCH /rsvps/:id` - Update RSVP information 
-	`DELETE /rsvps/:id` - Delete an RSVP 
-	`POST /rsvps/:id/confirm` - Confirm an RSVP 
-	`POST /rsvps/:id/cancel` - Cancel an RSVP 
-	`GET /events/:eventId/rsvps` - Retrieve all RSVPs for an event 
-	`GET /users/:userId/rsvps` - Retrieve all RSVPs for a user 
 
## Background Jobs 
 
### ExpiredRSVPCleanupJob 
Automatically cleans up expired RSVPs by finding pending RSVPs that have passed their expiration date and cancelling them. This helps maintain accurate attendance counts for events. 
 
### ReminderDispatchJob 
Sends automated reminders to event attendees for upcoming events. The job identifies events happening within a specific time window (e.g., 1-2 hours) and sends notifications to all confirmed attendees. 
 
### TicketIssuanceJob 
Processes paid tickets by generating ticket artifacts (such as QR codes or PDFs) and updating ticket records with artifact references. This ensures attendees receive their tickets after payment. 
 
### JobScheduler 
Coordinates and schedules the execution of various background jobs at appropriate intervals to maintain system functionality. 
 
### ScheduledJobExecutor 
Executes scheduled jobs based on predefined triggers and timing requirements. 
 
## Integrations 
 
### Internal Services 
-	**Notification Service** - Sends event reminders and ticket notifications to users 
-	**User Profile Service** - Retrieves user information for event attendees 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Payment Service** - Processes ticket payments and refunds 
 
### External Services 
-	**Apache Cassandra** - Primary database for storing event, ticket, and RSVP data 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**cassandra-driver** - Apache Cassandra client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`CASSANDRA_HOSTS` - Comma-separated list of Cassandra hosts 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`PAYMENT_SERVICE_URL` - Base URL for the payment service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle background job execution on/off for maintenance periods 
 
## Domain Models 
 
### Event 
Represents an event with attributes like title, description, start/end times, location, status, and type. Supports both one-time and recurring events. 
 
### Ticket 
Manages ticketing for events with pricing, ownership, and status tracking. Handles both free and paid tickets. 
 
### RSVP 
Manages event attendance confirmations with expiration dates and status tracking. Allows users to confirm or cancel their attendance. 
 
# Help & Support Service 
 
## Overview 
The Help & Support Service provides comprehensive customer support functionality for the Nexliox platform, including ticket management, knowledge base articles, automated triaging, auditing, and statistical reporting. It enables users to submit support requests, search for solutions, and tracks support metrics. 
 
## API Endpoints 
 
### Ticket Management 
-	`POST /support/tickets` - Create a new support ticket 
-	`GET /support/tickets/:id` - Retrieve ticket details by ID 
-	`PATCH /support/tickets/:id` - Update ticket information 
-	`DELETE /support/tickets/:id` - Delete a ticket 
-	`GET /support/tickets` - Retrieve tickets with filtering and pagination 
-	`POST /support/tickets/:id/assign` - Assign a ticket to an agent 
-	`POST /support/tickets/:id/escalate` - Escalate a ticket to a higher tier 
-	`POST /support/tickets/:id/close` - Close a ticket 
-	`POST /support/tickets/:id/reopen` - Reopen a closed ticket 
 
### Knowledge Base 
-	`POST /kb/articles` - Create a new knowledge base article 
-	`GET /kb/articles/:id` - Retrieve article details by ID 
-	`PATCH /kb/articles/:id` - Update article information 
-	`DELETE /kb/articles/:id` - Delete an article 
-	`GET /kb/search?q=:query` - Search knowledge base articles 
-	`GET /kb/articles` - Retrieve articles with filtering and pagination 
 
### Support Statistics 
-	`GET /support/stats` - Retrieve support statistics and metrics 
 
### Automated Triage 
-	`POST /support/triage` - AI-powered triage of support content 
 
### Audit Logs 
-	`GET /audit/logs` - Retrieve audit logs 
-	`POST /audit/logs/export` - Export audit logs 
 
## Background Jobs 
 
### SLAMonitor 
Monitors Service Level Agreement (SLA) compliance by tracking response and resolution times for support tickets. Alerts when tickets are approaching or have breached their SLA thresholds. 
 
### TicketAutoClose 
Automatically closes unresolved tickets after a specified period of inactivity (default: 30 days) to maintain a clean support queue and reduce clutter. 
 
### AuditLogArchiver 
Archives old audit logs to separate storage to maintain database performance while preserving historical records for compliance purposes. 
 
### AttachmentCleanup 
Removes orphaned attachments that are no longer associated with any active tickets to free up storage space. 
 
### KBEmbeddingRefresher 
Refreshes embeddings for knowledge base articles to ensure search functionality remains accurate and up-to-date with the latest content. 
 
### BotConfidenceCalibrator 
Calibrates confidence scores for AI-powered support bots to improve the accuracy of automated responses and triaging. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for support tickets 
-	**Notification Service** - Sends notifications about ticket updates to users and agents 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides AI-powered triaging and bot responses 
 
### External Services 
-	**PostgreSQL** - Primary database for storing tickets, knowledge base articles, and audit logs 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications and analytics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle AI-powered features on/off for maintenance periods 
 
## Domain Models 
 
### Ticket 
Represents a support ticket with attributes like subject, description, priority, status, and assignment information. Tracks the complete lifecycle of a support request from creation to resolution. 
 
### KnowledgeBaseArticle 
Manages knowledge base articles with titles, content, tags, and metadata. Enables users to find self-service solutions to common problems. 
 
### AuditLog 
Records all support-related actions for compliance and troubleshooting purposes, including who performed what action when. 
 
### SLAPolicy 
Defines Service Level Agreements with response and resolution time requirements based on ticket priority and customer tier. 
 
# Job Search Service 
 
## Overview 
The Job Search & Career Tools Service provides job listing, search, and application functionality for the Nexliox platform. It enables users to search for jobs, apply to positions, and set up job alerts. Recruiters can post and manage job listings. 
 
## API Endpoints 
 
### Job Listings 
-	`GET /jobs` - Retrieve all available jobs 
-	`POST /jobs/search` - Search jobs with filters (keywords, location, role, job type, experience level, salary range) 
-	`GET /jobs/:jobId` - Retrieve job details by ID 
 
### Job Applications 
-	`POST /jobs/:jobId/apply` - Apply for a job with optional cover letter and resume
-	`GET /applications` - Retrieve all job applications for the authenticated user 
 
### Job Alerts 
-	`POST /alerts` - Create a new job alert based on search criteria 
-	`GET /alerts` - Retrieve all job alerts for the authenticated user 
 
## Background Jobs 
 
The job-search-service does not appear to have dedicated background jobs based on the directory structure. However, typical background jobs for such a service might include: 
 
### Potential Background Jobs (Not Currently Implemented) 
-	**Job Alert Dispatcher** - Sends email notifications when new jobs match user alerts 
-	**Application Status Updater** - Updates application statuses based on recruiter actions 
-	**Job Posting Expiration** - Automatically expires job postings after a certain period 
-	**Resume Parser** - Processes uploaded resumes to extract relevant information 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for job applications 
-	**Notification Service** - Sends notifications about application status updates 
-	**Auth Service** - Validates authentication tokens for API requests 
 
### External Services 
-	**PostgreSQL** - Primary database for storing job listings, applications, and alerts 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**@fastify/jwt** - JWT handling for authentication 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle job alert functionality on/off for maintenance periods 
 
## Domain Models 
 
### Job 
Represents a job listing with attributes like title, description, company, location, salary, job type, experience level, and application deadline. 
 
### Application 
Manages job applications with applicant information, cover letter, resume, and application status. 
 
### JobAlert 
Stores user-defined job search criteria to send notifications when new jobs match their preferences. 
 
# Knowledge QA Service 
 
## Overview 
The Knowledge & Q/A Service provides a community-driven question and answer platform for the Nexliox platform. Users can ask questions, provide answers, vote on content, and earn reputation points. The service includes AI-powered features for generating suggested answers and summaries. 
 
## API Endpoints 
 
### Questions 
-	`POST /qa/questions` - Create a new question 
-	`GET /qa/questions/:id` - Retrieve question details by ID 
-	`PATCH /qa/questions/:id` - Update a question 
-	`DELETE /qa/questions/:id` - Delete a question 
-	`GET /qa/questions` - Search questions with query parameters 
-	`GET /qa/:id/summary` - Generate a summary for a question 
 
### Answers 
-	`POST /qa/questions/:questionId/answers` - Create a new answer for a question 
-	`GET /qa/answers/:id` - Retrieve answer details by ID 
-	`PATCH /qa/answers/:id` - Update an answer 
-	`DELETE /qa/answers/:id` - Delete an answer 
-	`POST /qa/answers/:id/vote` - Vote on an answer (upvote/downvote) 
-	`POST /qa/answers/:id/accept` - Accept an answer as the best solution 
-	`POST /qa/answer/generate-suggestion` - Generate a suggested answer using AI 
 
### Topics 
-	`POST /qa/topics` - Create a new topic 
-	`GET /qa/topics/:id` - Retrieve topic details by ID 
-	`PATCH /qa/topics/:id` - Update a topic 
-	`DELETE /qa/topics/:id` - Delete a topic 
-	`GET /qa/topics` - Retrieve all topics 
 
### Reputation 
-	`GET /qa/reputation/:userId` - Retrieve reputation score for a user 
-	`POST /qa/reputation/:userId/adjust` - Adjust a user's reputation score 
 
## Background Jobs 
 
The knowledge-qa-service does not appear to have dedicated background jobs based on the directory structure. However, typical background jobs for such a service might include: 
 
### Potential Background Jobs (Not Currently Implemented) 
-	**Reputation Calculator** - Periodically recalculates user reputation scores based on recent activity 
-	**Content Quality Analyzer** - Analyzes questions and answers for quality metrics 
-	**Duplicate Detector** - Identifies and flags potential duplicate questions 
-	**Inactive Question Closer** - Automatically closes questions that have been inactive for a long period 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for questions and answers - **Notification Service** - Sends notifications about new answers, accepted answers, and reputation changes 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides AI-powered features for answer suggestions and summaries 
 
### External Services 
-	**PostgreSQL** - Primary database for storing questions, answers, topics, and user interactions 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time notifications 
-	**ClickHouse** - Analytics database for tracking user engagement and content metrics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**clickhouse** - ClickHouse client for analytics 
 
### AI Integration 
-	**openai** - OpenAI client for AI-powered features 
 
### Configuration & Utilities 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`OPENAI_API_KEY` - API key for OpenAI integration 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle AI-powered features on/off for maintenance periods 
 
## Domain Models 
 
### Question 
Represents a question posted by a user with attributes like title, body, topics, author, and status. Tracks engagement metrics like views, votes, and answer count. 
 
### Answer 
Represents an answer to a question with attributes like body, author, and acceptance status. Tracks voting metrics and timestamps. 
 
### Topic 
Represents a category or subject area for organizing questions. Used for tagging and search functionality. 
 
### Reputation 
Tracks user reputation scores based on their contributions to the Q/A community, including asking good questions, providing helpful answers, and receiving votes. 
 
# Monetization & Ads Service 
 
## Overview 
The Monetization & Ads Service manages advertising campaigns, auctions, creatives, and analytics for the Nexliox platform. It enables advertisers to create campaigns, creators to opt into monetization, and handles the real-time bidding (RTB) auction process for ad placement. 
 
## API Endpoints 
 
### Campaigns 
-	`POST /campaigns` - Create a new advertising campaign - `GET /campaigns/:id` - Retrieve campaign details by ID 
-	`GET /campaigns` - Retrieve campaigns by advertiser ID 
-	`PATCH /campaigns/:id` - Update a campaign 
-	`DELETE /campaigns/:id` - Delete a campaign 
 
### Auctions 
-	`POST /auctions/bid` - Submit a bid in an auction 
-	`GET /auctions/:id/result` - Retrieve auction result by ID 
-	`POST /auctions/:id/determine-winner` - Determine the winner of an auction 
 
### Creatives 
-	`POST /creatives` - Create a new creative 
-	`GET /creatives/:id` - Retrieve creative details by ID 
-	`GET /creatives` - Retrieve creatives by advertiser ID 
-	`PATCH /creatives/:id` - Update a creative 
-	`DELETE /creatives/:id` - Delete a creative 
 
### Advertisers 
-	`POST /advertisers` - Register a new advertiser 
-	`GET /advertisers/:id` - Retrieve advertiser details by ID 
-	`PATCH /advertisers/:id` - Update an advertiser 
-	`DELETE /advertisers/:id` - Delete an advertiser 
 
### Creators (Monetization) 
-	`POST /creators/opt-in` - Opt a creator into monetization 
-	`GET /creators/:id` - Retrieve creator monetization details by ID 
-	`PATCH /creators/:id` - Update creator monetization settings 
 
### Impressions & Clicks 
-	`POST /impressions` - Record an ad impression 
-	`POST /clicks` - Record an ad click 
 
### Compliance 
-	`POST /compliance/check` - Check if an ad complies with platform policies 
-	`GET /compliance/reports` - Retrieve compliance reports 
 
## Background Jobs 
 
### AnalyticsExporter 
Exports analytics data to ClickHouse for reporting and analysis. Handles the export of impressions, clicks, and pre-aggregated campaign data on a regular basis (default: hourly). 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for advertisers and creators - **Notification Service** - Sends notifications about campaign performance and policy violations 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Payment Service** - Processes billing for advertising campaigns 
 
### External Services 
-	**PostgreSQL** - Primary database for storing campaigns, creatives, and auction data 
-	**Redis** - Caching layer for improved performance 
-	**Kafka** - Event streaming for real-time bidding and analytics 
-	**ClickHouse** - Analytics database for tracking ad performance metrics 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**Joi** - Schema validation for API requests 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**@fastify/helmet** - Security headers for HTTP responses - **@fastify/cors** - CORS handling for cross-origin requests 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**clickhouse** - ClickHouse client for analytics 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`PAYMENT_SERVICE_URL` - Base URL for the payment service 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle real-time bidding functionality on/off for maintenance periods 
 
## Domain Models 
 
### Campaign 
Represents an advertising campaign with attributes like name, budget, bidding strategy, targeting criteria, and status. Tracks performance metrics and spending. 
 
### Creative 
Represents an ad creative with attributes like title, description, media assets, and approval status. Associated with one or more campaigns. 
 
### Auction 
Manages the real-time bidding process for ad placement with attributes like auction ID, participating campaigns, and winning bid information. 
 
### Advertiser 
Represents an advertising entity with attributes like company name, contact information, and billing details. 
 
### Creator 
Represents a content creator who has opted into monetization with attributes like earnings, payout preferences, and compliance status. 
 
### Impression & Click 
Track ad performance metrics with detailed information about when and where ads were displayed and interacted with. 
 
# Payments Orchestration Service 
 
## Overview 
The Payments Orchestration Service manages payment processing, ledger accounting, refunds, and payouts for the Nexliox platform. It provides secure tokenized payment processing, maintains detailed financial records, handles dispute resolution, and automates escrow release mechanisms. 
 
## API Endpoints 
 
### Payments 
-	`POST /payments/intent` - Create a new payment intent 
-	`POST /payments/capture` - Capture a payment intent 
-	`POST /payments/refund` - Refund a payment 
 
### Payouts 
-	`POST /payouts/initiate` - Initiate a new payout 
-	`POST /payouts/create` - Create a scheduled payout 
-	`POST /payouts/:id/process` - Process a payout 
-	`POST /payouts/:id/complete` - Complete a payout 
-	`POST /payouts/:id/fail` - Mark a payout as failed 
-	`POST /payouts/:id/cancel` - Cancel a payout 
-	`GET /payouts/:id` - Retrieve payout details by ID 
-	`GET /payouts/user/:userId` - Retrieve payouts for a user 
 
### Ledger 
-	`GET /ledger` - Retrieve ledger entries for a user 
-	`POST /ledger/reconcile` - Reconcile ledger entries
 
### Disputes 
-	`POST /disputes` - Create a new dispute 
-	`POST /disputes/:id/resolve` - Resolve a dispute 
-	`GET /disputes/:id` - Retrieve dispute details by ID 
-	`GET /disputes/user/:userId` - Retrieve disputes for a user 
 
### Compliance 
-	`POST /compliance/check` - Check payment compliance 
-	`GET /compliance/reports` - Retrieve compliance reports 
 
## Background Jobs 
 
### LedgerReconciliationJob 
Reconciles ledger entries with external payment systems like Stripe. Verifies payment statuses, reconciles user balances, and identifies discrepancies. Ensures financial data integrity across systems. 
 
### EscrowAutoReleaseJob 
Automatically releases funds from escrow accounts when predetermined conditions are met. Ensures timely payout processing without manual intervention. 
 
### DisputeResolutionWorker 
Processes dispute cases by analyzing evidence, communicating with involved parties, and making resolution decisions based on platform policies. 
 
### AnalyticsExporter 
Exports payment analytics data to ClickHouse for reporting and business intelligence purposes. 
 
### AuditLogCleanupJob 
Periodically cleans up old audit logs to maintain database performance while preserving compliance records. 
 
### LedgerIntegrityCheckJob 
Performs integrity checks on ledger entries to identify inconsistencies, duplicates, or corrupted data. 
 
### MetricsCollector 
Collects and aggregates payment metrics for monitoring service health and performance. ### NotificationWorker 
Sends payment-related notifications to users about transaction status, payout processing, and dispute updates. 
 
### DsrExportCleanupJob 
Cleans up exported data subject requests to maintain system performance and storage efficiency. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for payment processing 
-	**Notification Service** - Sends payment notifications and alerts 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Creator Studio Analytics Service** - Processes creator payouts 
 
### External Services 
-	**PostgreSQL** - Primary database for storing payment intents, ledger entries, and payout records 
-	**Kafka** - Event streaming for real-time payment notifications 
-	**ClickHouse** - Analytics database for payment metrics and reporting 
-	**Stripe** - Payment processing gateway for credit card transactions 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**clickhouse** - ClickHouse client for analytics 
 
### Payment Processing 
-	**stripe** - Stripe SDK for payment gateway integration 
 
### Configuration & Utilities 
-	**uuid** - UUID generation for unique identifiers
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`STRIPE_SECRET_KEY` - Secret key for Stripe API integration 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle payment processing functionality on/off for maintenance periods 
 
## Domain Models 
 
### PaymentIntent 
Represents a payment transaction with attributes like amount, currency, payer, payee, and status. Tracks the complete lifecycle from creation to capture or cancellation. 
 
### LedgerEntry 
Records all financial transactions in a double-entry bookkeeping system with attributes like debit/credit amounts, account references, and timestamps. Maintains financial audit trails. 
 
### Payout 
Manages fund disbursement to users with attributes like amount, currency, recipient, and processing status. Handles scheduled and immediate payouts. 
 
### Dispute 
Represents a payment dispute with attributes like reason, evidence, and resolution status. Tracks the dispute resolution process. 
 
### Escrow 
Manages funds held in escrow during transactions with attributes like amount, parties involved, and release conditions. Ensures secure fund handling. 
 
# Recommendation Engine 
 
## Overview 
The Recommendation Engine provides personalized content recommendations for users across the Nexliox platform. It uses collaborative filtering, content-based filtering, and deep learning techniques to suggest relevant content based on user interactions, preferences, and behavior patterns. 
 
## API Endpoints 
 
### Recommendations 
-	`GET /recommendations` - Generate recommendations for a user with optional filters 
-	`GET /recommendations/:id` - Retrieve a specific recommendation by ID 
-	`GET /recommendations/user/:userId` - Retrieve recommendations for a specific user 
-	`POST /recommendations/interaction` - Record a user interaction with content 
-	`POST /recommendations/refresh/:userId` - Refresh recommendations for a user 
 
### Internal Endpoints 
-	`POST /recommend/serve` - Serve recommendations to clients 
-	`POST /recommend/feedback` - Record feedback on served recommendations 
-	`GET /recommend/candidates` - Retrieve candidate items for recommendation 
-	`POST /recommend/model/tune` - Tune recommendation models (protected endpoint) 
 
## Background Jobs 
 
### ModelTrainingJob 
Trains recommendation models using the latest user interaction data. Fetches training data from ClickHouse, preprocesses it, trains multiple models (collaborative filtering, content-based, etc.), evaluates their performance, and registers new models if they perform better than existing ones. 
 
### DataIngestionJob 
Ingests and processes user interaction data from various sources. Fetches recent user interactions, cleans and deduplicates the data, updates user preference profiles, updates content engagement scores, and stores processed data for model training. 
 
### FeaturePrecomputeJob 
Precomputes features for users and content items to improve recommendation serving speed. Calculates user preference vectors, content similarity matrices, and other features used in the recommendation algorithms. 
 
### FeedbackAggregationJob 
Aggregates feedback on served recommendations to improve model accuracy. Collects implicit feedback (clicks, views, likes) and explicit feedback (ratings, thumbs up/down) to refine recommendation algorithms. 
 
### ModelRefreshJob 
Refreshes recommendation models in production when new versions are available. Manages the transition from old to new models with proper fallback mechanisms. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information and preferences 
-	**Content Creation Service** - Retrieves content metadata for recommendation 
-	**Social Feed Service** - Receives user interactions for recommendation training 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides access to advanced ML models for recommendation 
 
### External Services 
-	**PostgreSQL** - Primary database for storing user preferences and content metadata 
-	**Redis** - Caching layer for improved recommendation serving performance - **ClickHouse** - Analytics database for storing user interaction data and training datasets 
-	**Kafka** - Event streaming for real-time user interaction processing 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js  
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**Winston** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**@clickhouse/client** - ClickHouse client for analytics 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**axios** - HTTP client for external API calls 
-	**zod** - Schema validation for data integrity 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feature Flags 
-	Enable/disable specific recommendation algorithms 
-	Toggle real-time recommendation serving on/off for maintenance periods 
-	Control A/B testing of different recommendation models 
 
## Domain Models 
 
### Recommendation 
Represents a content recommendation with attributes like user ID, content item ID, recommendation score, and serving context. Tracks when recommendations were served and how users interacted with them. 
 
### UserPreference 
Stores user preference profiles with weighted categories and interests derived from interaction history. Updated regularly based on recent user behavior. 
 
### ContentItem 
Represents content items that can be recommended with attributes like category, engagement score, and metadata used in content-based filtering. 
 
### Interaction 
Records user interactions with content items including views, likes, shares, and comments. 
Used as training data for recommendation models. 
 
 
### Model 
Represents trained recommendation models with attributes like algorithm type, version, training date, and performance metrics. Managed through the model lifecycle from training to deployment. 
 
# Search & Discovery Service 
 
## Overview 
The Search & Discovery Service provides unified search capabilities across all content types in the Nexliox platform. It supports full-text search, semantic search, geospatial search, autocomplete, and trending topic discovery. The service uses Elasticsearch for indexing and retrieval with advanced ranking algorithms. 
 
## API Endpoints 
 
### Search 
-	`GET /search` - Full-text search across all content types with filters, geo-search, and highlighting options 
-	`POST /search/semantic` - Semantic search using vector embeddings 
-	`GET /search/autocomplete` - Autocomplete suggestions for search queries 
 
### Indexing 
-	`POST /index/bulk` - Bulk index content 
-	`POST /index/content` - Index a single content item 
-	`DELETE /index/content/:id` - Remove content from index 
 
### Trending 
-	`GET /trending` - Retrieve trending topics 
-	`GET /trending/predict` - Predict future trending topics 
 
### Personalization 
-	`GET /search/personalized` - Personalized search results based on user preferences 
 
## Background Jobs 
 
### IndexingWorker 
Manages content indexing processes including full reindexing, incremental indexing, and eventual consistency indexing. Handles indexing tasks in batches and processes indexing backlogs to ensure all content is properly indexed. 
TrendingWorker 
Calculates trending topics based on engagement signals. Performs comprehensive trending analysis across different time windows and regions. Updates trending scores based on recent user interactions. 
 
### EventualConsistencyWorker 
Ensures eventual consistency between the primary database and search index. 
Continuously monitors for content that needs to be indexed and processes indexing tasks in real-time. 
 
### IndexMaintenanceWorker 
Performs routine maintenance tasks on search indices including optimization, cleanup, and health checks. Ensures optimal search performance and index integrity. 
 
### RealTimeIndexingWorker 
Handles real-time indexing of newly created or updated content. Processes indexing tasks as they arrive to keep the search index up-to-date. 
 
### AuditLogCleanupJob 
Periodically cleans up old audit logs to maintain database performance while preserving compliance records. 
 
## Integrations 
 
### Internal Services 
-	**Content Creation Service** - Retrieves content metadata for indexing 
-	**User Profile Service** - Retrieves user information for personalized search 
-	**Social Feed Service** - Receives engagement data for trending calculations 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides access to embedding models for semantic search 
 
### External Services 
-	**Elasticsearch** - Primary search engine for indexing and retrieval 
-	**PostgreSQL** - Database for storing search-related metadata 
-	**Redis** - Caching layer for improved search performance 
-	**Kafka** - Event streaming for real-time indexing and trending analysis 
 
## Utilities & Libraries 
 
### Core Framework 
**Fastify** - High performance web framework for Node.js 
Observability 
**OpenTelemetry** - Distributed tracing and metrics collection 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
-	**@fastify/cors** - CORS handling for cross-origin requests 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
-	**@elastic/elasticsearch** - Elasticsearch client for search operations 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**axios** - HTTP client for external API calls 
-	**uuid** - UUID generation for unique identifiers 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`ELASTICSEARCH_HOST` - Elasticsearch cluster host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Search Configuration 
-	**Indexing strategies** - Configure full vs incremental indexing approaches - **Ranking algorithms** - Customize search result ranking based on relevance, popularity, or freshness 
-	**Geo-search settings** - Configure geospatial search parameters and distance calculations 
-	**Highlighting options** - Customize search result highlighting for better user experience 
 
### Rate Limiting 
-	Configurable rate limits for search endpoints to prevent abuse 
Customizable window and request count settings 
Feature Flags 
 
Enable/disable specific search features based on deployment environment 
Toggle semantic search functionality on/off for maintenance periods Control A/B testing of different ranking algorithms 
 
## Domain Models 
 
### SearchResult 
Represents a search result with attributes like content ID, type, relevance score, and highlighted snippets. Includes metadata used for ranking and personalization. 
 
### SearchIndex 
Manages search indices for different content types with attributes like index name, version, and health status. Tracks index creation and update timestamps. 
 
### TrendingTopic 
Represents trending topics with attributes like text, type, score, and time window. Tracks trending topics globally and by region. 
 
### AutocompleteSuggestion 
Stores autocomplete suggestions with attributes like text, frequency, and context. Updated based on popular search queries. 
 
### ContentItem 
Represents content items that can be searched with attributes like title, description, tags, and metadata. Used for indexing and retrieval. 
 
# Social Feed Service 
 
## Overview 
The Social Feed Service manages user posts, comments, likes, and social feeds for the Nexliox platform. It provides APIs for creating and interacting with social content, as well as generating personalized feeds for users based on their connections and interests. 
 
## API Endpoints 
 
### Posts 
-	`POST /posts` - Create a new post with content, media, and visibility settings 
-	`GET /posts/:postId` - Retrieve a post by ID 
-	`PUT /posts/:postId` - Update a post 
`DELETE /posts/:postId` - Delete a post 
Comments 
`POST /comments` - Create a new comment on a post 
`GET /comments/:commentId` - Retrieve a comment by ID 
`PUT /comments/:commentId` - Update a comment 
-	`DELETE /comments/:commentId` - Delete a comment 
-	`GET /posts/:postId/comments` - Retrieve comments for a post 
 
### Likes 
-	`POST /likes` - Like a post or comment 
-	`DELETE /likes/:likeId` - Unlike a post or comment 
-	`GET /posts/:postId/likes` - Retrieve likes for a post 
 
### Feeds 
-	`GET /feeds/me` - Retrieve the authenticated user's personalized feed 
-	`POST /feeds/me/refresh` - Refresh the user's feed 
 
## Background Jobs 
 
### FeedMaterializer 
Materializes personalized feeds for users by processing new posts and updating user timelines. Runs periodically to ensure feeds are up-to-date with the latest content from users' connections. 
 
### EngagementSnapshotExporter 
Exports engagement metrics (likes, comments, shares) to ClickHouse for analytics and reporting. Helps track content performance and user engagement patterns. 
 
### ModerationRecheckSweeper 
Periodically rechecks posts and comments for policy violations using updated moderation rules. Ensures content continues to comply with platform guidelines over time. 
 
### ScheduledPostsWorker 
Processes scheduled posts, publishing them at their designated times. Handles time zone conversions and ensures posts go live as intended. 
 
### RerankPipeline 
Reranks feed content based on real-time engagement signals and user preferences. Improves feed relevance by dynamically adjusting content ordering. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for posts and feeds 
**Notification Service** - Sends notifications for likes, comments, and mentions 
**Auth Service** - Validates authentication tokens for API requests 
**AI Gateway** - Provides content moderation and recommendation services 
 
### External Services 
-	**Apache Cassandra** - Primary database for storing posts, comments, and social graph data 
-	**Redis** - Caching layer for improved feed retrieval performance 
-	**Kafka** - Event streaming for real-time notifications and analytics 
-	**ClickHouse** - Analytics database for engagement metrics and reporting 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**fastify-cors** - CORS handling for cross-origin requests 
-	**fastify-helmet** - Security headers for HTTP responses 
-	**fastify-swagger** - API documentation generation 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**pino** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**cassandra-driver** - Apache Cassandra client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**zod** - Schema validation for data integrity 
-	**ws** - WebSocket support for real-time features 
 
## Configurable Options 
 
### Environment Variables 
`PORT` - Server port (default: 3000) 
`CASSANDRA_HOSTS` - Comma-separated list of Cassandra hosts 
`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`CLICKHOUSE_HOST` - ClickHouse database host 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Feed Configuration 
-	**Feed algorithms** - Configure different algorithms for feed personalization 
-	**Content filtering** - Customize content filtering based on user preferences 
-	**Pagination settings** - Adjust feed pagination limits and behavior 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific features based on deployment environment 
-	Toggle real-time feed updates on/off for maintenance periods 
 
## Domain Models 
 
### Post 
Represents a social media post with attributes like content, media URLs, visibility settings, and engagement metrics. Tracks likes, comments, and shares counts. 
 
### Comment 
Represents a comment on a post with attributes like content, parent comment reference, and engagement metrics. Supports nested replies. 
 
### Like 
Represents a like on a post or comment with attributes like user ID and target reference. Tracks user engagement with content. 
 
### Feed 
Manages personalized content feeds for users based on their connections, interests, and engagement history. Supports different feed types (home, following, trending). 
 
### UserConnection 
 
Represents social connections between users (follows, friendships) used to determine feed content. 
 
# Social Graph Service 
 
## Overview 
The Social Graph Service manages user relationships and connections within the Nexliox platform. It handles follow relationships, block lists, mute settings, and follow requests. The service maintains the social graph data structure that powers features like feeds, recommendations, and privacy controls. 
 
## API Endpoints 
 
### Relationships 
-	`POST /graph/follow` - Follow a user 
-	`POST /graph/unfollow` - Unfollow a user 
-	`POST /graph/block` - Block a user 
-	`POST /graph/unblock` - Unblock a user 
-	`POST /graph/mute` - Mute a user 
-	`POST /graph/unmute` - Unmute a user 
 
### Follow Requests 
-	`POST /graph/follow-requests` - Create a follow request (for private accounts) 
-	`POST /graph/follow-requests/:requestId/accept` - Accept a follow request 
-	`POST /graph/follow-requests/:requestId/reject` - Reject a follow request 
-	`GET /graph/follow-requests` - Retrieve pending follow requests 
 
### Graph Queries 
-	`GET /graph/followers/:userId` - Retrieve followers for a user 
-	`GET /graph/following/:userId` - Retrieve users that a user is following 
-	`GET /graph/blocks/:userId` - Retrieve blocked users for a user 
-	`GET /graph/mutes/:userId` - Retrieve muted users for a user 
-	`GET /graph/mutuals/:userId` - Retrieve mutual connections for a user 
 
## Background Jobs 
 
### FollowRequestExpiryJob 
Automatically expires follow requests that have not been accepted or rejected within a specified time period. Cleans up stale follow requests to maintain data integrity. 
 
### CounterRepairJob 
Repairs inconsistencies in relationship counters (follower count, following count, etc.) by recalculating values from the underlying graph data. Ensures accurate metrics display. 
 
### CacheReconciliationJob 
Reconciles cached relationship data with the authoritative data store. Updates caches when discrepancies are detected to ensure data consistency. 
 
### MutualSuggestionJob 
Generates mutual connection suggestions for users based on their existing relationships. Identifies potential connections through shared contacts. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for relationship displays 
-	**Notification Service** - Sends notifications for follow requests, new followers, etc. 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**Social Feed Service** - Provides relationship data for feed personalization 
 
### External Services 
-	**PostgreSQL** - Primary database for storing relationship data 
-	**Redis** - Caching layer for improved query performance 
-	**Kafka** - Event streaming for real-time notifications 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**fastify-cors** - CORS handling for cross-origin requests 
-	**fastify-helmet** - Security headers for HTTP responses 
-	**fastify-swagger** - API documentation generation 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
-	**pino** - Logging framework 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**zod** - Schema validation for data integrity 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
 
### Relationship Settings 
-	**Follow request expiry time** - Configure how long follow requests remain valid 
-	**Privacy settings** - Customize default privacy settings for new users 
-	**Relationship limits** - Set limits on the number of relationships a user can have 
 
### Cache Configuration 
-	**Cache TTL** - Configure time-to-live for cached relationship data 
-	**Cache warming strategies** - Define when and how to pre-populate caches 
 
### Feature Flags 
-	Enable/disable specific relationship types based on deployment environment 
-	Toggle follow request functionality on/off for maintenance periods 
 
## Domain Models 
 
### Edge 
Represents a relationship between two users with attributes like type (follow, block, mute), direction, and metadata. Edges form the fundamental connections in the social graph. 
 
### FollowRequest 
Represents a pending follow request with attributes like requester, target user, status, and expiration time. Manages the workflow for private account follows. 
 
### UserRelationship 
Aggregates relationship information for a user including follower count, following count, and lists of related users. Provides a consolidated view of a user's social connections. 
 
### RelationshipCounter 
Maintains counters for relationship metrics like follower count and following count. Ensures efficient retrieval of relationship statistics. 
 
# Story & Status Service 
 
## Overview 
The Story & Status Service manages ephemeral content sharing for the Nexliox platform. It handles story creation, viewing, interactions, and automatic expiration. The service supports various story types including photos, videos, and interactive content with features like highlights, templates, and drafts. 
 
## API Endpoints 
 
### Story Management 
-	`POST /stories/upload-init` - Initialize story upload and get presigned URL 
-	`POST /stories/upload-complete` - Complete story upload and create story record 
-	`GET /stories/:userId/timeline` - Retrieve stories for a user 
-	`GET /stories/:storyId` - Retrieve a specific story 
-	`DELETE /stories/:storyId` - Delete a story 
 
### Story Interactions 
-	`POST /stories/:storyId/interact` - Interact with a story (view, like, reply, etc.) 
-	`POST /stories/:storyId/save-highlight` - Save a story to highlights 
 
### Drafts 
-	`POST /drafts` - Create or update a story draft 
-	`GET /drafts/:draftId` - Retrieve a draft 
-	`PUT /drafts/:draftId` - Update a draft 
-	`DELETE /drafts/:draftId` - Delete a draft 
-	`GET /drafts/user/:userId` - Retrieve all drafts for a user 
 
### Templates 
-	`POST /templates` - Create a new story template 
-	`GET /templates/:templateId` - Retrieve a template 
-	`PUT /templates/:templateId` - Update a template 
-	`DELETE /templates/:templateId` - Delete a template 
-	`GET /templates/user/:userId` - Retrieve all templates for a user 
 
### Assets 
-	`POST /assets/upload-init` - Initialize asset upload and get presigned URL 
-	`POST /assets/upload-complete` - Complete asset upload and create asset record 
 
## Background Jobs 
 
### ExpirySweeperJob 
Automatically cleans up expired stories and drafts to maintain storage efficiency and data integrity. Runs periodically to remove content that has exceeded its 24-hour lifespan. 
 
### HighlightsSnapshotterJob 
Creates periodic snapshots of user highlights for analytics and backup purposes. Ensures highlight data is preserved for longer-term access and analysis. 
 
### InteractionAggregatorJob 
Aggregates story interaction data (views, likes, replies) for analytics and metrics reporting. Processes interaction events to generate engagement statistics. 
 
### RendererJob 
Processes and renders story content for optimized delivery. Handles transcoding, compression, and format conversion for various device types. 
 
### LicenseCheckerJob 
Validates licensing for premium story features and third-party assets. Ensures compliance with usage rights for templates, effects, and other premium content. 
 
## Integrations 
 
### Internal Services 
-	**User Profile Service** - Retrieves user information for story attribution 
-	**Notification Service** - Sends notifications for story interactions and mentions 
-	**Auth Service** - Validates authentication tokens for API requests 
-	**AI Gateway** - Provides content moderation and enhancement services 
 
### External Services 
-	**PostgreSQL** - Primary database for storing story metadata and user content 
-	**Redis** - Caching layer for improved performance and temporary data storage 
-	**Kafka** - Event streaming for real-time notifications and analytics 
-	**Object Storage** - Cloud storage for media assets (photos, videos, etc.) 
 
## Utilities & Libraries 
 
### Core Framework 
-	**Fastify** - High performance web framework for Node.js 
-	**@fastify/cors** - CORS handling for cross-origin requests - **@fastify/helmet** - Security headers for HTTP responses 
-	**@fastify/rate-limit** - Rate limiting to prevent abuse 
-	**@fastify/multipart** - Multipart form data handling for uploads 
 
### Observability 
-	**OpenTelemetry** - Distributed tracing and metrics collection 
-	**Prometheus** - Metrics exposition and monitoring 
-	**prom-client** - Prometheus client library for Node.js 
 
### Security 
-	**jose** - JWT handling and cryptographic operations 
-	**joi** - Schema validation for API requests 
 
### Database & Storage 
-	**pg** - PostgreSQL client for Node.js 
-	**redis** - Redis client for caching 
 
### Configuration & Utilities 
-	**dotenv** - Environment variable management 
-	**kafkajs** - Kafka client for event streaming 
-	**uuid** - UUID generation for unique identifiers 
-	**axios** - HTTP client for external API calls 
 
## Configurable Options 
 
### Environment Variables 
-	`PORT` - Server port (default: 3000) 
-	`DATABASE_URL` - PostgreSQL connection string 
-	`REDIS_URL` - Redis connection string 
-	`KAFKA_BROKERS` - Comma-separated list of Kafka brokers 
-	`OBJECT_STORAGE_ENDPOINT` - Object storage service endpoint 
-	`JWT_SECRET` - Secret key for JWT signing 
-	`NOTIFICATION_SERVICE_URL` - Base URL for the notification service 
-	`AI_GATEWAY_URL` - Base URL for the AI gateway service 
 
### Story Settings 
-	**Expiration time** - Configure default story lifespan (default: 24 hours) 
-	**Storage limits** - Set limits on story size and quantity per user 
-	**Interactive elements** - Enable/disable interactive story features 
 
### Rate Limiting 
-	Configurable rate limits for API endpoints to prevent abuse 
-	Customizable window and request count settings 
 
### Feature Flags 
-	Enable/disable specific story types based on deployment environment 
-	Toggle premium features on/off for different user tiers 
 
## Domain Models 
 
### Story 
Represents a story with attributes like media references, type (photo/video), interactive elements, visibility settings, and expiration time. Tracks engagement metrics and moderation status. 
 
### Draft 
Represents an unfinished story that a user is working on. Contains story content and metadata but hasn't been published yet. Drafts can be saved and resumed later. 
 
### Template 
Represents a reusable story template with predefined layouts, effects, and styling. Users can apply templates to quickly create consistent-looking stories. 
 
### Highlight 
Represents a saved story that a user wants to keep beyond the normal expiration period. Highlights are organized collections of favorite stories. 
 
### StoryView 
Represents a user's interaction with a story, including view duration and timestamp. Used for engagement analytics and metrics. 
 
### Asset 
Represents a media asset (image, video, audio) used in stories. Contains references to stored files and metadata about the asset. 
 
# User Notification Service 
 
## Overview 
The User Notification Service handles all notification-related functionality for the Nexliox platform. It manages push notifications, email notifications, SMS notifications, notification templates, user preferences, and Data Subject Requests (DSR) compliance. The service provides APIs for sending notifications, managing notification preferences, creating templates, and handling privacy compliance requirements. 
 
## API Endpoints 
 
### Health Check 
-	`GET /health` - Service health check endpoint 
 
### Notification Management 
-	`POST /notifications` - Send a notification to a user 
-	`GET /notifications` - Get notifications for a user with pagination and filtering 
-	`GET /notifications/{id}` - Get a specific notification by ID 
-	`PUT /notifications/{id}/read` - Mark a notification as read 
-	`DELETE /notifications/{id}` - Delete a notification 
 
### Notification Preferences 
-	`GET /notifications/preferences` - Get user notification preferences 
-	`PUT /notifications/preferences` - Update user notification preferences 
 
### Notification Templates 
-	`POST /notifications/templates` - Create a new notification template 
-	`GET /notifications/templates` - Get all notification templates 
-	`GET /notifications/templates/{id}` - Get a specific template by ID 
-	`PUT /notifications/templates/{id}` - Update a notification template 
-	`DELETE /notifications/templates/{id}` - Delete a notification template 
-	`POST /notifications/templates/send` - Send a templated notification 
 
### Data Subject Requests (DSR) 
-	`POST /dsr/request` - Submit a DSR request (export, correction, or deletion) 
-	`POST /dsr/export` - Export user notification data 
-	`POST /dsr/correct` - Correct user notification data 
-	`POST /dsr/delete` - Delete user notification data 
 
## Background Jobs 
 
### NotificationRetryJob 
Periodically retries failed notifications with exponential backoff. Handles push, email, and SMS notifications that initially failed to send. Implements a maximum retry limit of 3 attempts with increasing delays between retries. 
 
### ProcessScheduledNotificationsJob 
Processes scheduled notifications that are due to be sent. Also handles retrying failed notifications and cleaning up old notifications. Runs periodically to ensure timely delivery of scheduled notifications. 
 
### NotificationCleanupJob 
Removes old notifications from the system based on retention policies. Helps maintain database performance by removing outdated notification records. 
 
### NotificationArchivingJob 
Archives old notifications to long-term storage for compliance and analytics purposes while keeping the active database size manageable. 
 
### PreferenceMigrationJob 
Handles migration of user notification preferences when schema or format changes occur. Ensures backward compatibility during system updates. 
 
## Integrations 
 
### Firebase Cloud Messaging (FCM) 
Used for sending push notifications to Android devices. The service integrates with FCM to deliver push notifications reliably to users' devices. 
 
### Apple Push Notification Service (APNs) 
Used for sending push notifications to iOS devices. The service supports both FCM and APNs to cover all major mobile platforms. 
 
### Cassandra Database 
Primary data store for notifications, templates, and user preferences. Uses Cassandra for its scalability and high availability characteristics. 
 
### Kafka 
Used for event streaming and asynchronous processing of notifications. Enables decoupling of notification processing from the main API flow. 
 
### Redis 
Used for caching frequently accessed notification templates and user preferences to improve performance. 
 
## Utilities & Libraries 
 
### RBACService 
Role-Based Access Control service that ensures proper authorization for notification operations. Validates that users have appropriate permissions before allowing notification actions. 
 
### RateLimitingService 
Implements rate limiting to prevent abuse of notification endpoints. Protects the service from spam and denial-of-service attacks. 
 
### DeduplicationService 
Prevents duplicate notifications from being sent to users. Uses deduplication keys to identify and suppress redundant notifications. 
 
### AuditLoggingService 
Maintains audit logs of all notification-related activities for compliance and troubleshooting purposes. 
 
### DSRService 
Handles Data Subject Requests for GDPR, CCPA, and other privacy compliance requirements. Manages export, correction, and deletion of user notification data. 
 
### DigestService 
Aggregates multiple notifications into digest emails to reduce notification frequency and improve user experience. 
 
### DoNotDisturbService 
Respects user-defined do-not-disturb windows to avoid sending notifications during specified time periods. 
 
## Configurable Options 
 
### Notification Types 
Supports three primary notification types: 
-	Push notifications (mobile and web) 
-	Email notifications 
-	SMS notifications 
 
### Priority Levels 
Notifications support priority levels from 0-10, affecting delivery timing and handling. 
 
### Scheduling 
Notifications can be scheduled for future delivery with flexible scheduling options. 
 
### Retention Policies 
Configurable retention periods for different types of notifications and user data. 
 
### Retry Logic 
Customizable retry policies with exponential backoff for failed notifications. 
 
### Rate Limits 
Adjustable rate limits for API endpoints to prevent abuse. 
 
### DND Windows 
Configurable do-not-disturb windows to respect user preferences for notification timing. 
 
## Domain Models 
 
### Notification 
Main entity representing a notification with the following attributes: 
-	id: Unique identifier 
-	userId: Target user ID 
-	type: Notification type (push, email, SMS) 
-	title: Notification title 
-	content: Notification content 
-	status: Current status (pending, sent, failed, read) 
-	priority: Priority level (0-10) 
-	scheduledAt: Scheduled delivery time 
-	sentAt: Actual delivery time 
-	readAt: Time when marked as read 
-	deviceId: Target device ID 
-	deviceType: Target device type - metadata: Additional metadata 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### NotificationTemplate 
Reusable templates for consistent notification formatting: 
-	id: Unique identifier 
-	name: Template name 
-	type: Notification type 
-	subject: Email subject (for email templates) 
-	content: Template content with variable placeholders
-	variables: List of supported variables 
-	metadata: Additional metadata 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### NotificationPreference 
User-specific notification preferences: 
-	userId: User identifier 
-	pushEnabled: Whether push notifications are enabled 
-	emailEnabled: Whether email notifications are enabled 
-	smsEnabled: Whether SMS notifications are enabled 
-	categories: Enabled notification categories 
-	dndWindows: Do-not-disturb time windows 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
# User Profile Service 
 
## Overview 
The User Profile Service manages user profiles, including personal information, privacy settings, social connections, verification status, and payout accounts. It handles profile creation, updates, search functionality, and maintains social graphs for following/blocking relationships. The service also integrates with KYC providers for identity verification and supports GDPR compliance with data export and deletion capabilities. 
 
## API Endpoints 
 
### Profile Management 
-	`GET /profiles/{id}` - Get a user profile by ID 
-	`GET /profiles/{id}/privacy` - Get a user profile with privacy controls applied 
-	`PATCH /profiles/{id}` - Update a user profile 
-	`GET /profiles/resolve?handle={handle}` - Resolve a profile by handle 
-	`GET /profiles/search?q={query}&limit={limit}` - Search profiles by query term 
 
### Profile Verification & Compliance 
-	`POST /profiles/{id}/kyc` - Submit a KYC request for identity verification 
-	`GET /profiles/{id}/verification` - Get user verification details 
-	`GET /profiles/{id}/export` - Export user data for GDPR compliance 
-	`DELETE /profiles/{id}` - Delete user data for GDPR compliance 
 
### Social Features 
-	`POST /profiles/{id}/follow` - Follow a user 
-	`DELETE /profiles/{id}/follow` - Unfollow a user 
-	`GET /profiles/{id}/followers?limit={limit}` - Get followers of a user 
-	`GET /profiles/{id}/following?limit={limit}` - Get users that a user is following 
-	`GET /profiles/{id}/is-following?targetId={targetId}` - Check if a user is following another user 
-	`POST /profiles/{id}/block` - Block a user 
-	`DELETE /profiles/{id}/block` - Unblock a user 
-	`GET /profiles/{id}/blocked` - Get blocked users 
-	`GET /profiles/{id}/is-blocked?targetId={targetId}` - Check if a user is blocked by another user 
 
### User Preferences 
-	`PATCH /profiles/{id}/preferences` - Update user preferences 
-	`GET /profiles/{id}/completeness` - Get profile completeness score 
-	`POST /profiles/{id}/completeness` - Calculate and update profile completeness 
 
### Payout Accounts 
-	`POST /profiles/{id}/payouts` - Add a payout account 
-	`GET /profiles/{id}/payouts` - Get payout accounts for a user 
 
### Audit & Monitoring 
-	`GET /profiles/{id}/audit` - Get profile audit log 
 
## Background Jobs 
 
### KYCStatusPoller 
Periodically polls KYC providers for status updates on pending verification requests. Checks the status of submitted KYC requests and updates the user's verification status accordingly. Runs at configurable intervals to ensure timely processing of verification requests. 
 
### ProfileMetricsSnapshotter 
Takes periodic snapshots of profile metrics such as follower counts, following counts, and reputation scores. Stores these metrics for analytics and monitoring purposes. Helps track user engagement and profile growth over time. 
 
### ProfileCacheInvalidator 
Invalidates cached profile data when profiles are updated to ensure data consistency. 
Monitors profile changes and triggers cache invalidation events to keep cached data fresh. 
 
### AuditLogCompactor 
Compacts and archives old audit log entries to maintain database performance. Reduces the size of audit logs while preserving important historical data for compliance purposes. 
 
## Integrations 
 
### PostgreSQL Database 
Primary data store for user profiles, social connections, verification requests, and preferences. Uses PostgreSQL for its reliability and ACID compliance. 
 
### Redis Cache 
Used for caching frequently accessed profile data to improve performance. Reduces database load and improves response times for profile lookups. 
 
### Kafka 
Used for event streaming and asynchronous processing of profile updates and social graph changes. Enables decoupling of profile operations from other services. 
 
### AI Gateway 
Integrates with the AI Gateway for content moderation, embedding generation, and candidate ranking. Enhances profile functionality with AI-powered features. 
 
### KYC Providers (Jumio, Trulioo, Onfido) 
Integrates with third-party KYC providers for identity verification. Supports multiple providers for redundancy and global coverage. 
 
## Utilities & Libraries 
 
### JWTAuthService 
Handles JWT-based authentication for secure API access. Validates authentication tokens and extracts user context for authorization checks. 
 
### AdvancedRateLimitService 
Implements advanced rate limiting to prevent abuse of profile endpoints. Protects the service from spam and denial-of-service attacks. 
 
### SimpleRBACService 
Provides Role-Based Access Control for profile operations. Ensures users can only access and modify their own profile data. 
 
### RedisCacheService 
Manages caching of profile data in Redis for improved performance. Handles cache invalidation and data consistency. 
 
### AESCryptoService 
Provides encryption services for sensitive profile data. Encrypts payout account information and other sensitive user data. 
 
### SimpleMetricsService 
Collects and exposes metrics for monitoring profile service performance. Tracks key indicators such as response times and error rates. 
 
## Configurable Options 
 
### Privacy Settings 
Configurable privacy controls for profile visibility, search visibility, and contact visibility. Users can control who can see their profile information. 
 
### Rate Limits 
Adjustable rate limits for API endpoints to prevent abuse. Different limits for various operations based on their sensitivity and resource usage. 
 
### KYC Integration 
Configurable KYC providers and verification levels. Supports different verification requirements for different user types or jurisdictions. 
 
### Cache TTL 
Configurable cache expiration times for different types of profile data. Balances performance with data freshness requirements. 
 
### Profile Completeness 
Configurable weights for different profile fields when calculating completeness scores. Allows customization of what constitutes a "complete" profile. 
 
## Domain Models 
 
### Profile 
Main entity representing a user profile with the following attributes: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	displayName: User's display name 
-	handle: Unique username/handle 
-	bio: User biography 
-	avatarRef: Reference to avatar image 
-	privacyFlags: Privacy settings for search, profile, and contact visibility 
-	metricsSnapshot: Cached metrics including followers, following, posts, and reputation 
-	preferences: User preferences for language, timezone, notifications, and theme 
-	version: Version number for optimistic locking 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
-	deletedAt: Deletion timestamp (for soft deletes) 
 
### KYCRequest 
Entity representing a Know Your Customer verification request: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	providerId: KYC provider identifier (Jumio, Trulioo, Onfido, etc.) 
-	kycLevel: Verification level (level_1, level_2, level_3) 
-	status: Current status (pending, submitted, verified, rejected, failed) 
-	resultMeta: Provider-specific result data 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### PayoutAccount 
Entity representing a user's payout account for monetization: 
-	id: Unique identifier 
-	userId: Associated user ID 
-	encryptedAccountDataRef: Reference to encrypted account data in secure storage 
-	accountType: Account type (bank, paypal, stripe, etc.) 
-	status: Account status (active, inactive, suspended) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### Following 
Entity representing a following relationship between users: 
-	id: Unique identifier 
-	followerId: User ID of the follower 
-	followingId: User ID of the user being followed 
-	createdAt: Creation timestamp 
 
### Blocking 
Entity representing a blocking relationship between users: 
-	id: Unique identifier 
-	blockerId: User ID of the blocker 
-	blockedId: User ID of the user being blocked 
-	createdAt: Creation timestamp 
 
### ProfileCompleteness 
Entity tracking profile completeness metrics: 
-	profileId: Associated profile ID 
-	completenessScore: Completeness percentage (0-100) 
-	missingFields: List of missing required fields 
-	lastCalculated: Timestamp of last calculation 
 
# User Settings Privacy Service 
 
## Overview 
The User Settings & Privacy Service manages user preferences, privacy settings, connected accounts, and handles Data Subject Requests (DSR) for GDPR, CCPA, and other privacy compliance requirements. It provides secure storage of user settings with encryption for sensitive data like OAuth tokens, and implements comprehensive privacy controls for data export, deletion, and correction requests. 
 
## API Endpoints 
 
### Settings Management 
-	`GET /settings` - Get user settings including privacy, notifications, ad preferences, and feature flags 
-	`PUT /settings` - Update user settings with partial updates for privacy, notifications, ad preferences, and feature flags 
 
### OAuth Account Management 
-	`POST /settings/oauth/link` - Link a connected account with OAuth token 
-	`POST /settings/oauth/unlink` - Unlink a connected account 
 
### Data Subject Requests (DSR) 
-	`POST /settings/dsr/export` - Request data export 
-	`POST /settings/dsr/delete` - Request data deletion with MFA verification 
-	`POST /settings/dsr/delete/mfa-challenge` - Initiate MFA challenge for deletion 
-	`POST /settings/dsr/mfa-verify` - Verify MFA challenge 
-	`POST /settings/dsr/correct` - Request data correction 
-	`POST /settings/dsr/export/{id}/download-token` - Generate download token for export package 
-	`GET /settings/dsr/export/download` - Download export package using token 
-	`GET /settings/dsr/requests` - Get user's DSR requests with pagination 
 
## Background Jobs 
 
### DSRProcessor 
Processes Data Subject Requests in the background, handling export, deletion, and correction requests. Implements legal hold checking before processing deletions and propagates changes through Kafka events. Processes requests in batches and tracks metrics for monitoring. 
 
### OAuthTokenRotator 
Rotates OAuth tokens for connected accounts to maintain security and prevent token expiration. Periodically refreshes access tokens using refresh tokens and updates encrypted token storage. 
 
## Integrations 
 
### PostgreSQL Database 
Primary data store for user settings, privacy preferences, connected accounts, and DSR requests. Uses PostgreSQL for its reliability and ACID compliance. 
 
### Redis Cache 
Used for caching frequently accessed settings and storing temporary data like DSR download tokens. Provides fast access to user settings with appropriate TTL expiration. 
 
### Kafka 
Used for event streaming and propagation of DSR-related changes to other services. Enables real-time enforcement of privacy requests across the platform. 
 
### AWS S3 
Stores exported user data packages for DSR requests. Generates presigned URLs for secure download of export packages. 
 
### OAuth Providers 
Integrates with external OAuth providers for account linking functionality. Securely stores encrypted OAuth tokens for connected accounts. 
 
## Utilities & Libraries 
 
### JWTService 
Handles JWT-based authentication for secure API access. Validates authentication tokens and extracts user context. 
 
### RBACService 
Provides Role-Based Access Control for settings operations. Ensures users can only access and modify their own settings. 
 
### MFAService 
Implements Multi-Factor Authentication for sensitive operations like account deletion. Requires additional verification for critical actions. 
 
### AESCryptoService 
 
Provides encryption services for sensitive data like OAuth tokens. Encrypts tokens before storage and decrypts when needed. 
 
### S3Service 
Manages storage and retrieval of exported user data packages. Handles upload and download operations with presigned URLs. 
 
### LegalHoldService 
Checks for legal holds before processing deletion requests. Prevents deletion of data that is subject to legal proceedings. 
 
### NotificationService 
Sends notifications to users about DSR request status and other settings-related events. 
 
## Configurable Options 
 
### Privacy Settings 
Configurable privacy controls for search visibility, feed visibility, ad personalization, and data sharing preferences. 
 
### Notification Preferences 
Granular notification settings for email (marketing, updates, security) and push notifications (messages, mentions, comments). 
 
### Ad Preferences 
Controls for personalized advertising and third-party data sharing. 
 
### Feature Flags 
User-specific feature flags for enabling/disabling experimental features. 
 
### Connected Accounts 
Management of linked OAuth accounts with automatic token rotation. 
 
### Consent Tracking 
Tracking of user consent timestamps for privacy policy, terms of service, and other agreements. 
 
## Domain Models 
 
### UserSettings 
Main entity representing user settings with the following attributes: user_id: Unique user identifier 
-	privacy: Privacy settings including search visibility, feed visibility, ad personalization, and data sharing 
-	notifications: Notification preferences for email and push notifications 
-	ad_prefs: Advertising preferences for personalization and third-party sharing 
-	feature_flags: User-specific feature flags 
-	connected_accounts: Map of connected OAuth accounts with encrypted tokens 
-	consent_timestamps: Timestamps for various user consents 
-	created_at: Creation timestamp 
-	updated_at: Last update timestamp 
 
### ConnectedAccount 
Entity representing a connected OAuth account: 
-	provider: OAuth provider name 
-	account_id: Provider-specific account identifier 
-	encrypted_token: Encrypted OAuth token (preferred storage method) 
-	token: Plaintext OAuth token (deprecated) 
-	expires_at: Token expiration timestamp 
-	connected_at: Account connection timestamp 
-	last_verified: Last verification timestamp 
-	requires_reauth: Flag indicating if re-authentication is required 
-	scopes: OAuth scopes granted to the connection 
 
### DSRRequest 
Entity representing a Data Subject Request: 
-	id: Unique request identifier 
-	user_id: Associated user identifier 
-	type: Request type (export, delete, correct) 
-	scope: Scope of the request 
-	status: Current status (pending, processing, completed, failed) 
-	requested_at: Request submission timestamp 
-	completed_at: Request completion timestamp 
-	region: User's geographic region for compliance purposes 
 
### ConsentAudit 
Entity tracking user consent actions: 
-	id: Unique audit entry identifier 
-	user_id: Associated user identifier 
-	consent_type: Type of consent given 
-	action: Action taken (grant, revoke, update) 
-	timestamp: When the action occurred ip_address: IP address of the user user_agent: Browser/user agent information ### PrivacySettings 
Structure defining user privacy preferences: 
-	search_visibility: Whether the user appears in search results 
-	feed_visibility: Visibility level for user's feed (public, followers_only, private) 
-	ad_personalization: Whether to personalize ads based on user data 
-	data_sharing: Whether to share data with third parties 
 
### NotificationPreferences 
Structure defining user notification preferences: 
-	email: Email notification preferences (marketing, updates, security) 
-	push: Push notification preferences (messages, mentions, comments) 
 
# Video Service 
 
The Video Service provides a comprehensive video infrastructure for the Nexliox platform, supporting resumable uploads, transcoding, HLS packaging, thumbnail & caption generation, CDN signed manifests, view tracking, anti-fraud measures, and copyright detection. It handles the complete video lifecycle from upload to publication, including content moderation, rights management, and analytics. 
 
## API Endpoints 
 
### System Endpoints 
 
#### GET /health 
Basic health check endpoint. 
-	**Purpose**: Monitor service availability and basic functionality. 
-	**Response**: `{ "status": "ok", "service": "video", "timestamp": "date" }` 
-	**File**: `src/bootstrap/server.ts` 
 
#### GET /metrics 
Prometheus metrics endpoint. 
-	**Purpose**: Expose service metrics for monitoring and alerting. 
-	**Response**: Prometheus-formatted metrics 
-	**File**: `src/bootstrap/server.ts` 
-	**Dependencies**: Prometheus client 
 
#### GET /version 
Get service version. 
**Purpose**: Retrieve the current version of the service. **Response**: `{ "version": "string" }` 
-	**File**: `src/presentation/routes.ts` 
 
### Video Management 
-	`GET /videos/{id}` - Get video by ID with detailed metadata 
-	`POST /videos/upload-init` - Initialize video upload with filename and content type 
-	`POST /videos/upload-complete` - Complete video upload process 
-	`GET /videos/{id}/manifest` - Get video manifest for streaming 
-	`POST /videos/{id}/caption-request` - Request captions for a video 
-	`GET /videos/playlist-patterns` - Get available playlist patterns 
-	`POST /videos/fingerprint-match` - Match video fingerprint against copyright database 
 
### Upload Operations 
-	`POST /upload-init` - Initialize upload process 
-	`POST /upload-complete` - Complete upload process 
-	`POST /copyright/dispute` - File copyright dispute for matched content 
 
### Collaborative Videos 
-	`POST /collaborative-video/init` - Initialize collaborative video project 
-	`POST /collaborative-video/{id}/invite` - Invite collaborators to a video project 
-	`POST /collaborative-video/{id}/accept` - Accept invitation to collaborate 
-	`POST /collaborative-video/{id}/decline` - Decline invitation to collaborate 
-	`POST /collaborative-video/{id}/submit` - Submit collaborative video for processing 
-	`GET /collaborative-video/{id}` - Get collaborative video details 
-	`GET /collaborative-video/user/{userId}` - Get user's collaborative videos 
 
### Scheduled Videos 
-	`POST /scheduled-video/create` - Create scheduled video 
-	`PUT /scheduled-video/{id}` - Update scheduled video 
-	`DELETE /scheduled-video/{id}` - Delete scheduled video 
-	`GET /scheduled-video/{id}` - Get scheduled video details 
-	`GET /scheduled-video/user/{userId}` - Get user's scheduled videos 
-	`POST /scheduled-video/{id}/publish` - Immediately publish scheduled video 
 
### Super Chat 
-	`POST /superchat/send` - Send Super Chat message during live stream 
-	`GET /superchat/video/{videoId}` - Get Super Chat messages for a video 
-	`GET /superchat/user/{userId}` - Get user's Super Chat messages 
-	`DELETE /superchat/{id}` - Delete Super Chat message 
 
### DRM Protection 
`POST /drm/enable` - Enable DRM protection for a video 
`POST /drm/disable` - Disable DRM protection for a video 
 
-	`GET /drm/status/{videoId}` - Get DRM status for a video 
 
### Geo-Restrictions 
-	`POST /georestrict/set` - Set geo-restrictions for a video 
-	`DELETE /georestrict/remove/{videoId}` - Remove geo-restrictions for a video 
-	`GET /georestrict/check` - Check if video is accessible from a region 
 
### Copyright Management 
-	`POST /copyright/report` - Report copyright infringement 
-	`GET /copyright/matches/{videoId}` - Get copyright matches for a video 
-	`POST /copyright/dispute` - File copyright dispute 
 
### Data Retention 
-	`POST /data-retention/policy` - Set data retention policy for user content 
-	`GET /data-retention/policy/{userId}` - Get data retention policy for user 
 
### Compliance Endpoints 
-	`POST /dsr/user/{userId}/delete` - Delete user data for compliance (admin only) - `GET /dsr/user/{userId}/export` - Export user data for compliance (admin only) 
-	`POST /dsr/user/{userId}/anonymize` - Anonymize user data for compliance (admin only) 
 
## Background Jobs 
 
### TranscodingWorker 
Processes video transcoding jobs to convert uploaded videos into multiple formats and resolutions. Supports both CPU and GPU-based transcoding with FFmpeg. Automatically generates different quality profiles for adaptive streaming. 
 
### ViewAggregator 
Aggregates video view data by deduplicating heartbeat events and computing view credits based on viewing thresholds. Updates video view counts and exports analytics data to ClickHouse for reporting. 
 
### ThumbnailGenerator 
Generates thumbnails and preview images for videos at various timecodes. Creates multiple thumbnail sizes for different UI contexts and stores them in cloud storage. 
 
### CaptioningWorker 
Generates captions for videos using AI-powered speech recognition. Processes audio tracks to create subtitle files in multiple formats and languages. 
FingerprintMatcher 
Matches video fingerprints against a database of copyrighted content to detect potential infringements. Uses audio and visual fingerprinting techniques to identify matches. 
 
### FraudDetectionWorker 
Detects and prevents fraudulent view activity through behavioral analysis and anomaly detection. Identifies bot traffic, click farms, and other manipulative viewing patterns. 
 
### ScheduledVideoExecutor 
Executes scheduled video publishing tasks at their designated times. Handles the automated release of time-sensitive content. 
 
### DRMEnforcer 
Enforces Digital Rights Management policies for protected content. Ensures only authorized users can access DRM-protected videos. 
 
### GeoRestrictionEnforcer 
Enforces geographic restrictions on video content. Blocks access to videos based on user location according to configured policies. 
 
### AIContentAnalyzer 
Analyzes video content using AI to detect inappropriate material, violence, or other policy violations. Automatically flags content that requires human review. 
 
### DisputeResolutionWorker 
Processes copyright disputes and infringement reports. Facilitates the resolution workflow between content creators and rights holders. 
 
### AuditLogCleanupJob 
Cleans up old audit log entries to maintain database performance. Archives or deletes audit records according to retention policies. 
 
### TranscodingPoolManager 
Manages pools of transcoding workers to optimize resource utilization. Dynamically scales transcoding capacity based on demand and system load. 
 
## Integrations 
 
### MinIO/S3 Storage 
Cloud storage for video files, thumbnails, and transcoded variants. Provides scalable object storage with built-in CDN integration. 
FFmpeg 
Video processing library for transcoding, format conversion, and media manipulation. Used for generating multiple quality profiles and adaptive streaming manifests. 
 
### ClickHouse 
Analytics database for storing and querying video view statistics, engagement metrics, and user behavior data. 
 
### Redis Cache 
In-memory cache for frequently accessed video metadata, manifests, and session data. Improves performance for hot content. 
 
### Kafka 
Event streaming platform for distributing video processing events, view notifications, and system alerts to other services. 
 
### Cassandra 
Database for storing video metadata, user preferences, and collaborative video projects. Provides high availability and linear scalability. 
 
### AI Gateway 
Integration with AI services for content analysis, caption generation, and copyright detection. Leverages machine learning models for automated content moderation. 
 
### CDN 
Content Delivery Network for distributing video content globally. Provides low-latency streaming with edge caching and adaptive bitrate delivery. 
 
## Utilities & Libraries 
 
### TUSServer 
Implementation of the Tus protocol for resumable file uploads. Enables reliable large file transfers with automatic retry and resume capabilities. 
 
### ManifestService 
Generates HLS and DASH manifests for adaptive streaming. Creates playlist files that enable seamless quality switching during video playback. 
 
### DRMService 
Manages Digital Rights Management for premium content. Integrates with Widevine, PlayReady, and FairPlay DRM systems. 
StorageService 
 
Abstracts cloud storage operations for uploading, downloading, and managing video files. Provides a unified interface for different storage backends. 
 
### FFmpegService 
Wrapper around FFmpeg for video processing operations. Handles transcoding, format conversion, and media analysis tasks. 
 
### AIGatewayClient 
Client for communicating with AI services for content analysis, captioning, and copyright detection. 
 
### RedisCacheService 
Provides caching functionality for video metadata and session data to improve performance. 
 
### RedisRateLimitService 
Implements rate limiting for API endpoints to prevent abuse and ensure fair resource allocation. 
 
### GPUDetectionService 
Detects and manages GPU resources for accelerated video processing. Optimizes transcoding performance using hardware acceleration. 
 
## Configurable Options 
 
### Environment Variables 
 
#### Service Configuration 
-	**PORT** - Server port (default: 3004) 
-	**HOST** - Server host (default: "0.0.0.0") 
-	**LOG_LEVEL** - Logging level (default: "info") 
 
#### Database Configuration 
-	**DATABASE_URL** - PostgreSQL/Cassandra connection URL 
-	**DATABASE_POOL_SIZE** - Connection pool size 
-	**DATABASE_SSL** - Enable SSL for database connections 
 
#### Redis Configuration 
-	**REDIS_URL** - Redis connection URL 
-	**REDIS_PASSWORD** - Redis password (if required) 
 
#### Kafka Configuration
-	**KAFKA_BROKERS** - Kafka broker addresses (comma-separated) 
-	**KAFKA_USERNAME** - Kafka username (if required) 
-	**KAFKA_PASSWORD** - Kafka password (if required) 
 
#### Storage Configuration 
-	**STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure) 
-	**STORAGE_BUCKET** - Storage bucket name 
-	**STORAGE_REGION** - Storage region 
-	**STORAGE_ACCESS_KEY** - Storage access key 
-	**STORAGE_SECRET_KEY** - Storage secret key 
 
#### AI Integration Configuration 
-	**AI_GATEWAY_URL** - AI Gateway service URL 
-	**AI_GATEWAY_API_KEY** - AI Gateway API key 
 
#### CDN Configuration 
-	**CDN_URL** - CDN base URL for content delivery 
-	**CDN_SIGNING_KEY** - Key for generating signed URLs 
 
#### Security Configuration 
-	**JWT_SECRET** - JWT signing secret 
-	**ENCRYPTION_KEY** - Encryption key for sensitive data 
 
### Video Profiles 
Multiple transcoding profiles for different quality levels: - 240p, 360p, 480p, 720p, 1080p, 4K resolutions 
-	Various bitrate options for different network conditions 
-	Support for both progressive and adaptive streaming 
 
### Storage Policies 
Configurable storage policies for video retention, backup, and archiving. Automatic tiering of content based on age and popularity. 
 
### DRM Settings 
Flexible DRM configuration with support for multiple providers: 
-	Widevine for Chrome and Android 
-	PlayReady for Edge and Internet Explorer 
-	FairPlay for Safari and iOS 
 
### Geo-Restriction Rules 
Comprehensive geo-blocking capabilities with allowlists and blocklists. Supports country-level and regional restrictions. 
 
### View Credit Thresholds 
Configurable rules for determining when a view should be credited: 
-	Short videos (≤3 minutes): 20 seconds or 50% watched 
-	Long videos: 30 seconds or 50% watched (whichever is smaller) 
 
### Copyright Detection 
Adjustable sensitivity settings for copyright fingerprint matching. Configurable actions for detected matches (block, monetize, track). 
 
## Domain Models 
 
### Video 
Main entity representing a video with the following attributes: 
-	id: Unique identifier 
-	userId: Owner user ID 
-	title: Video title 
-	description: Video description 
-	duration: Video duration in seconds 
-	storageRefs: References to stored video files (original, transcoded variants, thumbnail) 
-	captionsRef: Reference to captions file 
-	viewCounts: View statistics (total and credited views) 
-	drm: DRM protection settings 
-	geoRestrictions: Geographic access restrictions 
-	status: Processing status (processing, published, blocked, deleted) 
-	visibility: Content visibility (public, followers_only, private) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### TranscodingJob 
Entity representing a video transcoding task: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	profile: Target transcoding profile 
-	status: Job status (pending, processing, completed, failed) 
-	priority: Processing priority 
-	assignedWorker: Worker assigned to process the job 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### VideoView 
Entity representing a video view event: 
-	id: Unique identifier 
-	videoId: Associated video ID - userId: Viewing user ID 
-	sessionId: Session identifier 
-	playbackPosition: Position where playback occurred 
-	viewportFraction: Fraction of video visible in viewport 
-	userAgent: Browser/device information 
-	ipAddress: Viewer's IP address 
-	counted: Whether this view counts toward statistics 
-	createdAt: Creation timestamp 
 
### CollaborativeVideo 
Entity representing a collaborative video project: 
-	id: Unique identifier 
-	ownerId: Project owner ID 
-	title: Project title 
-	description: Project description 
-	collaborators: List of invited collaborators 
-	submissions: Submitted video segments 
-	status: Project status (draft, submitted, processing, published) 
-	deadline: Submission deadline 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### ScheduledVideo 
Entity representing a video scheduled for future publication: 
-	id: Unique identifier 
-	userId: Owner user ID 
-	videoId: Associated video ID 
-	title: Scheduled title 
-	description: Scheduled description 
-	publishAt: Scheduled publication time 
-	visibility: Scheduled visibility setting 
-	status: Scheduling status (scheduled, published, cancelled) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### SuperChat 
Entity representing a paid chat message during live streaming: 
-	id: Unique identifier 
-	videoId: Associated video/live stream ID 
-	userId: Sending user ID 
-	amount: Payment amount 
-	currency: Payment currency 
-	message: Chat message content 
-	color: Display color preference 
-	createdAt: Creation timestamp 
 
### CopyrightMatch 
Entity representing a detected copyright match: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	referenceId: Reference content ID 
-	matchScore: Confidence score of the match 
-	policy: Applied copyright policy 
-	status: Match status (detected, disputed, resolved) 
-	createdAt: Creation timestamp 
 
### CopyrightDispute 
Entity representing a copyright dispute filed by a content creator: 
-	id: Unique identifier 
-	matchId: Associated copyright match ID 
-	filerUserId: User who filed the dispute 
-	reason: Reason for the dispute 
-	description: Detailed explanation 
-	evidenceUrls: Supporting evidence files 
-	status: Dispute status (filed, reviewed, resolved) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
### GeoRestriction 
Entity representing geographic access restrictions for content: 
-	id: Unique identifier 
-	videoId: Associated video ID 
-	allowedRegions: List of allowed country codes 
-	blockedRegions: List of blocked country codes 
-	whitelistMode: Whether to use allowlist (true) or blocklist (false) 
-	createdAt: Creation timestamp 
-	updatedAt: Last update timestamp 
 
and the user flow will be like this from the shell app to the mini app , c:\Nexliox\assect\pngs\Screenshot 2025-12-19 103935.png 
 
 
