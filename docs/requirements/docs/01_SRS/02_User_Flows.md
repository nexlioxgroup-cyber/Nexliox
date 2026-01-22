# Nexliox User Flows & Data Flows (Shell + Mini-Apps)

This document is the implementation-grade source of truth for:
- Page-to-page user flows (what screen leads to what screen)
- Data flows (what services are called, what entities are read/written)
- Cross-app routing rules in the Nexliox Shell

Mini-apps in scope (v1): **QuickCast, Pixora, StreamSphere, ProLink, Questora, Pinglo, NexMart, HiveSphere, VisionDesk**.

---

## 0. Conventions

### 0.1 Identity headers (all API calls)
- `Authorization: Bearer <JWT>` (Root Account session)
- `x-nexliox-persona-id: <UUID>` (active Persona)
- `x-nexliox-client: web|ios|android`

### 0.2 Core shared entities
- **Account**: login/billing container
- **Persona**: social identity context (privacy + visibility)
- **ContentRef**: `{ mini_app, content_type, content_id }`
- **MediaAsset**: `{ asset_id, kind, url, codecs, duration, size_bytes }`
- **Interaction**: `{ like, comment, share, recast, vote, report, save }`
- **Notification**: `{ id, type, actor_persona, target_ref, read_at }`
- **Transaction**: `{ id, type, amount, currency, status, escrow }`

### 0.3 Services (backend domains)
- `auth-service`, `user-profile-service`, `user-settings-privacy-service`
- `social-feed-service`, `social-graph-service`, `search-discovery-service`, `recommendation-engine`
- `video-service`, `content-creation-service`, `ai-gateway`
- `chat-calls-service`, `community-live-service`
- `ecommerce-service`, `payments-orchestration-service`
- `user-notification-service`, `help-support-service`, `events-scheduling-service`, `job-search-service`, `knowledge-qa-service`, `monetization-ads-service`

---

## 1. Shell (Nexliox OS) — Global Page Map

These are Shell-owned screens shared by every mini-app.

| Shell Page | Route | Primary Reads/Writes | Notes |
| --- | --- | --- | --- |
| Splash / Boot | `nexliox://shell/splash` | Secure storage (tokens), remote config | Decides next route |
| Login | `nexliox://shell/auth/login` | `auth-service` | Phone/email OTP + optional MFA |
| Persona Picker | `nexliox://shell/auth/persona` | `auth-service` | Select/create persona |
| Home (One Feed) | `nexliox://shell/home` | `social-feed-service`, `recommendation-engine` | Mixed content cards |
| Search (Global) | `nexliox://shell/search` | `search-discovery-service` | Unified search across apps |
| Notifications Inbox | `nexliox://shell/notifications` | `user-notification-service` | Aggregated events |
| Profile (Unified) | `nexliox://shell/profile/:personaId` | `user-profile-service`, `social-graph-service` | Entry to app-specific tabs |
| Settings Hub | `nexliox://shell/settings` | `user-settings-privacy-service` | Privacy + security + devices |
| Wallet / Payments | `nexliox://shell/wallet` | `payments-orchestration-service` | Coins, payouts, escrow |
| Safety Center | `nexliox://shell/safety` | `help-support-service`, `ai-gateway` | Reports, appeals, blocks |

---

## 2. Shell — Critical Flows (Page-to-Page + Data)

### 2.1 App launch → session restore → home
**Pages:** Splash → (Home | Login)

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant A as App Shell
    participant S as Secure Storage
    participant AUTH as auth-service
    participant FEED as social-feed-service

    U->>A: Open app
    A->>S: Read refresh_token
    alt token exists
        A->>AUTH: POST /session/refresh
        AUTH-->>A: {jwt, personas[]}
        A->>A: Load last persona OR show Persona Picker
        A->>FEED: GET /feed/home (x-persona-id)
        FEED-->>A: feed_items[]
        A-->>U: Home (One Feed)
    else no token
        A-->>U: Login
    end
```

**Data rules:**
- No mini-app API may be called until Persona is selected.
- If Persona changes, clear cached sensitive state (drafts, DMs preview, hidden content).

### 2.2 Login / signup (OTP) → persona selection
**Pages:** Login → OTP Verify → Persona Picker → Home

**Data flow:**
1. `auth-service`: `POST /otp/request` (phone/email)
2. `auth-service`: `POST /otp/verify` → returns `{ jwt, refresh_token, personas[] }`
3. `auth-service`: `POST /persona/select` (or `POST /persona/create`) → returns updated persona claims

### 2.3 Cross-app routing from “One Feed” cards
**Pages:** Home → (Mini-app deep route) → Content Detail

**Routing rule:** every feed item includes `ContentRef`:
```json
{ "mini_app": "pixora", "content_type": "reel", "content_id": "..." }
```

**Page-to-page:**
1. User taps a card → Shell resolves `nexliox://{mini_app}/{page}?id=...`.
2. Shell opens mini-app container and injects: `{ jwt, persona_id, theme, privacy }`.
3. Mini-app loads detail page and fetches content by ID.

### 2.4 Global search (unified)
**Pages:** Search → Results → (Mini-app detail)

**Data flow:**
- `search-discovery-service`: `GET /search?q=&type=all&filters=...` → returns mixed results including `ContentRef`.

### 2.5 Notifications routing
**Pages:** Notifications Inbox → (Mini-app detail OR Shell settings)

**Data flow:**
- `user-notification-service`: `GET /notifications` → each notification includes `target_ref`.
- On open: `PATCH /notifications/:id/read`.

---

## 3. Shared Cross-Cutting Flows (All Mini-Apps)

### 3.1 Upload media (shared pipeline)
**Pages:** Create/Edit → Upload Progress → Publish Success

```mermaid
flowchart LR
    C[Client] -->|POST /uploads/init| V[video-service]
    V -->|signed URLs| C
    C -->|PUT chunks| S3[(Object Storage)]
    V -->|enqueue transcode| Q[(Jobs/Queue)]
    Q --> T[Transcode Workers]
    T --> S3
    T -->|emit MediaReady| E[(Event Bus)]
    E --> FEED[social-feed-service]
    E --> REC[recommendation-engine]
```

**Rules:**
- Always support resumable upload (mobile networks).
- Publishing a post references `asset_id`(s) produced by the pipeline.

### 3.2 Report / block / appeal
**Pages:** (Any content) → More Menu → Report Sheet → Confirmation → (Safety Center status)

**Data flow:**
- `help-support-service`: `POST /reports` with `{ reporter_persona, target_ref, reason, evidence_asset_ids[] }`
- `ai-gateway`: optional auto-triage (toxicity, nudity) to prioritize.

### 3.3 Privacy propagation
**Pages:** Settings Hub → Privacy → Save → Return to app

**Data rules:**
- Privacy settings are Shell-owned and must be applied at write time in every mini-app.
- Mini-app UIs must reflect the effective privacy (e.g., “Unlisted”, “Friends-only”).

---

## 4. QuickCast (Micro-Blogging) — Page Map + Flows

### 4.1 Page map
Grouped by navigation surface. (All pages exist even if hidden behind feature flags.)

**Timeline & discovery**
- Home (For You / Following)
- Explore
- Trending Topic
- Hashtag / Topic
- Search Results

**Content**
- Cast Detail
- Thread View
- Compose Cast
- Media Viewer
- Poll View

**Engagement & identity**
- Notifications
- Profile (own/other)
- Bookmarks
- Lists

**Realtime**
- Spaces (Host)
- Spaces (Listener)

**Messaging (QuickCast DM)**
- Messages (DM Inbox)
- DM Conversation
- Group DM
- Message Requests

**Settings & support**
- Account Settings
- Privacy & Safety
- Notification Settings
- Security Settings
- Help & Support

### 4.2 Cast creation (page-to-page)
**Pages:** Home → Compose Cast → (Media Picker) → Review → Publish → Cast Detail

**Data flow:**
1. (Optional) media upload pipeline → `asset_id`.
2. `social-feed-service`: `POST /quickcast/casts` `{ text, asset_ids[], reply_settings, visibility, persona_id }`
3. Event: `ContentCreated` → `user-notification-service` (followers) and `search-discovery-service` (index).

### 4.3 Thread reply
**Pages:** Cast Detail → Reply Composer → Publish → Thread View

**Data flow:**
- `social-feed-service`: `POST /quickcast/replies` `{ parent_id, text, ... }`

---

## 5. Pixora (Visual Stories) — Page Map + Flows

### 5.1 Page map (funnels)
**Consumption**: Home, Explore, Reels, Post Detail, Reels Viewer, Stories Viewer, Live Video Viewer, Comments Thread, Likes & Reactions, Save/Collections

**Creation**: Create (+) Menu → Create Post / Photo Editor / Video Editor / Reel Editor / Story Editor / Live Setup → Drafts → Publish

**Messaging**: Messages Inbox, Chat Conversation, Group Chat, Message Requests, Vanish Mode

**Commerce (Pixora Shopping)**: Shopping, Product Tagging, Orders & Payments

**Account**: Profile (own/other), Notifications, Account Settings, Privacy & Security, Ads & Promotions, Monetization/Badges, Creator/Professional Dashboard, Insights/Analytics

### 5.2 Reel creation
**Pages:** Reels → Create (+) → Reel Editor → Upload → Publish → Reels Viewer

**Data flow:**
1. Media pipeline (vertical video) → `asset_id`.
2. `video-service`: stores/transcodes, emits `MediaReady`.
3. `social-feed-service`: `POST /pixora/reels` `{ caption, asset_id, audio_id?, visibility, persona_id }`
4. `ai-gateway`: optional CV tagging → `recommendation-engine` for Explore.

### 5.3 Story (ephemeral) post + view
**Pages:** Home → Stories Ring → (Story Viewer) OR Create (+) → Story Editor → Publish

**Data rules:**
- TTL is enforced at storage + index.
- Viewer writes are write-only analytics events; do not expose public counters unless product requires.

---

## 6. StreamSphere (Video) — Page Map + Flows

### 6.1 Page map (grouped)
**Viewer**: Home, Explore, Trending, Video Watch, Live Stream Watch, Premiere Watch, Shorts, Shorts Viewer, Miniplayer, Picture-in-Picture

**Library**: Subscriptions, Library, History, Watch Later, Liked Videos, Playlists (View/Edit)

**Channel**: Your Channel, Channel (other), Comments Section, Replies Thread, Community Post View/Creation, Poll View

**Search**: Search Results, Search Filters, Topic/Category, Hashtag

**Studio (creator surfaces)**: StreamSphere Studio Dashboard, Content (Videos List), Video Upload, Video Details Editor, Analytics (Channel), Comments Moderation, Monetization, Copyright/Content ID, Customization, Audio Library

**Account/Help**: Account Settings, Privacy Settings, Notification Settings, Playback Settings, Language/Region, Purchases & Memberships, Help & Support

### 6.2 VOD upload & publish
**Pages:** Studio → Video Upload → Upload Progress → Video Details Editor → Visibility & Scheduling → Publish → Video Watch

**Data flow:**
1. Media pipeline (resumable) → `asset_id`.
2. `content-creation-service`: captions, chapters, thumbnail suggestions.
3. `video-service`: `POST /streamsphere/videos` `{ asset_id, title, description, tags, visibility, scheduled_at? }`
4. Events: `VideoPublished` → notifications to subscribers.

### 6.3 Live streaming
**Pages:** Live Setup → Live Stream Watch (+ chat)

**Data flow:**
- `video-service`: create stream key and ingest session.
- `chat-calls-service`: live chat room + moderation.
- Paid events (SuperChat): `payments-orchestration-service`.

---

## 7. ProLink (Professional) — Page Map + Flows

### 7.1 Page map (funnels)
**Core**: Home, My Network, Messaging, Notifications
**Identity**: Profile (own/other), Creator Mode Dashboard, Analytics (Creator)
**Jobs**: Jobs, Jobs Discovery, Job Detail, Job Application Flow, Saved Jobs, Job Alerts, Resume Builder, Interview Prep
**Publishing**: Create Post, Post Detail, Article Editor, Article Reader, Newsletter View/Management
**Discovery**: Search Results/Filters, People Directory, Companies Directory, Hashtag Page, Topic/Skill Page
**Orgs**: Company Pages, Groups, Events, Live Events Dashboard
**Ads**: Ads Manager, Campaign Creation, Analytics (Ads), Lead Gen Forms, Billing & Payments
**Settings**: Account Settings, Privacy & Visibility, Notification Settings, Security Settings, Language & Region, Premium Subscriptions, Connections Management

### 7.2 Easy Apply
**Pages:** Jobs Discovery → Job Detail → Easy Apply → Review → Submit → Confirmation

**Data flow:**
- `job-search-service`: `POST /applications` with resume pulled from `user-profile-service`.
- Notification to recruiter via `user-notification-service`.

### 7.3 Connection request
**Pages:** Profile (other) → Connect Sheet → Pending state → (Accepted) → Connection view

**Data flow:**
- `social-graph-service`: `POST /connections` (pending)
- `user-notification-service`: connection request notification

---

## 8. Questora (Knowledge Q&A) — Page Map + Flows

### 8.1 Page map (grouped)
Home (For You), Following, Answer Requests, Notifications
Question Detail, Ask a Question
Answer Editor, Answer View, Answer Comments, Answer Suggestions
Topic Page, Topic Hierarchy, Trending Questions
Spaces Discovery, Space Home, Space Posts, Space Members, Space Admin Dashboard, Space Moderation
Bookmarks, Drafts, Draft Management, Post Editor
Monetization (Quora+/Payouts), Writer Stats, Earnings Dashboard
Account Settings, Privacy Settings, Notification Settings, Content Preferences
Login/Signup/Reset, Restricted/Collapsed Content, Help & Support

### 8.2 Ask question → dedupe → publish
**Pages:** Home → Ask a Question → Similar Questions → (Select existing OR Create new) → Question Detail

**Data flow:**
- `knowledge-qa-service`: `GET /questions/similar?q=...`
- `knowledge-qa-service`: `POST /questions` `{ title, details, topics[], visibility, persona_id }`

### 8.3 Answer + revisions (wiki mode)
**Pages:** Question Detail → Answer Editor → Publish → Answer View → (Edit) → Revision History

**Data flow:**
- `knowledge-qa-service`: versioned writes with diff storage.

---

## 9. Pinglo (Messaging & Calls) — Page Map + Flows

### 9.1 Page map (grouped)
Chats List, One-to-One Chat, Group Chat, Community Chat
Updates/Status, Status Viewer, Status Creation
Calls, Voice Call Screen, Video Call Screen, Call History, Group Call
New Chat / Contacts List, Contact Profile, Blocked Contacts
Settings Home, Account, Privacy, Security, Chats Settings, Notifications, Storage & Data, Backup & Restore, Linked Devices
Message Requests, Verification/OTP, Profile Setup, Terms & Privacy, Help & Support

### 9.2 Secure message send (E2E)
**Pages:** Chats List → One-to-One Chat → Send → Delivered/Read

**Data flow (high level):**
1. Client performs key agreement (Signal-style).
2. `chat-calls-service` only receives ciphertext + metadata.
3. Server fan-out via sockets; deletes transient message once ACK is received (subject to policy for offline delivery).

### 9.3 Voice/video call
**Pages:** Chat → Call Sheet → Call Screen

**Data flow:**
- Signaling: `chat-calls-service`
- Media: WebRTC (TURN/STUN) with server-side relay when required.

---

## 10. NexMart (Commerce) — Page Map + Flows

### 10.1 Page map (by funnel)
**Browse**: Home, Category Navigation, Deals, New Releases, Best Sellers, Gift Cards
**Search**: Search Results, Search Filters, Category Listing, Brand Storefront
**Product**: Product Detail, Image Gallery/Media Viewer, Product Comparison, Q&A, Customer Reviews, Seller Information, Recently Viewed, Recommendations
**Cart/Checkout**: Add to Cart, Buy Now, Cart, Saved for Later, Checkout – Address, Checkout – Delivery Options, Checkout – Payment, Checkout – Review Order, Order Confirmation
**Orders**: Orders List, Order Detail, Track Shipment, Cancel Order, Return/Replace Item, Refund Status
**Account**: Your Account, Login & Security, Addresses, Payment Methods, Subscriptions, Notifications, Language & Region, Tax Settings
**Seller**: Sell on NexMart, Seller Central Dashboard, Product Listing Management, Inventory Management, Orders (Seller), Advertising Console, Seller Analytics, Brand Registry
**Support/Policies**: Customer Service, Help Center, Contact Customer Service, Chat Support, Return Support Flow, Report an Issue, Terms & Policies, Privacy & Cookies

### 10.2 Buyer checkout
**Pages:** Product Detail → Add to Cart → Cart → Checkout (Address → Delivery → Payment → Review) → Order Confirmation

```mermaid
sequenceDiagram
    autonumber
    actor U as Buyer
    participant UI as NexMart UI
    participant ECO as ecommerce-service
    participant PAY as payments-orchestration-service
    participant NOTIF as user-notification-service

    U->>UI: Tap Buy Now
    UI->>ECO: POST /cart/lock (sku, qty)
    ECO-->>UI: {lock_id, expires_at}
    UI->>PAY: POST /payments/intent (order_draft)
    PAY-->>UI: {payment_intent, next_action}
    UI->>PAY: Confirm payment
    PAY-->>UI: {status: succeeded}
    UI->>ECO: POST /orders (lock_id, payment_id)
    ECO-->>UI: {order_id, status}
    ECO->>NOTIF: emit OrderPlaced
    UI-->>U: Order Confirmation
```

**Rules:**
- Escrow is mandatory for marketplace physical goods.
- Lock expiry must be visible to user.

### 10.3 Seller listing
**Pages:** Seller Central → Product Listing Management → Create Listing → Publish → Listing Detail

**Data flow:**
- `ecommerce-service`: create SKU, inventory, pricing, media.

---

## 11. HiveSphere (Communities) — Page Map + Flows

### 11.1 Page map (grouped)
**Feeds**: Home (Best/Hot/New), Popular, All, Explore, Custom Feeds
**Community**: Communities List, Create Community, Subreddit/Community Page, Wiki, Rules, Flair Selection
**Content**: Post Creation, Post Detail, Comment Thread, Media Viewer, Poll View, Crosspost View, Awards & Reactions
**Search**: Search Results, Search Filters, Hashtag/Topic Page
**Moderation**: Moderator Dashboard, Mod Queue, User Moderation, Content Moderation, Automod Configuration, Reports & Insights
**Account**: Profile (own/other), Saved, History, Settings (privacy/safety/content prefs/security), Premium, Coins & Awards
**Messaging**: Messages (DM), Chat (Live), Message Requests

### 11.2 Create post + vote
**Pages:** Community Page → Post Creation → Post Detail → Vote → Updated sort positions

**Data flow:**
- `community-live-service` (community config, rules, mod state)
- `social-feed-service` (post storage, ranking)
- `social-graph-service` (votes, reputations, anti-abuse signals)

### 11.3 Report → mod queue
**Pages:** Post Detail → Report → Confirmation → (Mods) Mod Queue → Remove/Approve

---

## 12. VisionDesk (Creator Studio) — Page Map + Flows

### 12.1 Page map (grouped)
Dashboard, Tasks & Alerts, Notifications Inbox
Content (Videos List), Shorts, Live Streaming, Posts (Community), Playlists
Analytics (Overview/Content/Audience/Revenue/Real-Time/Advanced)
Comments (Moderation/Held-for-Review/Mentions)
Subtitles (List/Add/Edit/Auto)
Copyright (Claims/Matches/Disputes)
Monetization (Setup/Status/Ad Suitability)
Branding & Customization (Logo/Banner/Basic Info)
Payouts & Earnings, Payment Settings, Tax Information
Permissions (Managers/Editors), Upload Defaults
Help & Feedback

### 12.2 Real-time analytics
**Pages:** Dashboard → Real-Time Analytics

**Data flow:**
- `creator-studio-analytics-service` (or equivalent): OLAP queries (ClickHouse/Druid)
- Client polling every 10s (or server push when available)

### 12.3 Payout request
**Pages:** Payouts & Earnings → Withdraw → Confirm → Status

**Data flow:**
- `payments-orchestration-service`: payout request + risk checks
- Event: payout status updates → notifications

---

## 13. Global Safety & Moderation (Applies to ALL)

### 13.1 Strike lifecycle
**Pages:** (Violation surfaced) → Warning Sheet → (Optional) Appeal Form → Appeal Status

**Data flow:**
- Detection: `ai-gateway` and user reports
- Enforcement: `user-settings-privacy-service` (account state), per-domain content takedown

### 13.2 Privacy toggles propagation
**Pages:** Settings Hub → Privacy → Save

**Rule:** Writes in every mini-app must resolve an effective visibility based on Persona + global defaults.

---

## Appendix A — Deep Link Route Registry (v1)

This registry defines canonical deep links for **every page** in the v1 page sets.

### A.0 Global rules
- Canonical scheme: `nexliox://{owner}/{path}`
- **Owner** is one of: `shell`, `quickcast`, `pixora`, `streamsphere`, `prolink`, `questora`, `pinglo`, `nexmart`, `hivesphere`, `visiondesk`
- Persona context is required for authenticated pages (Shell injects it): `x-nexliox-persona-id`
- Common query params:
    - `ref=` optional `ContentRef` (URL-encoded JSON) when routing from mixed surfaces
    - `source=` `feed|search|notif|profile|deeplink|share`
    - `tab=` page tab selector

### A.1 Shell (global)
- Splash / Boot: `nexliox://shell/splash`
- Login: `nexliox://shell/auth/login`
- OTP Verify: `nexliox://shell/auth/otp`
- Signup: `nexliox://shell/auth/signup`
- Password Reset: `nexliox://shell/auth/password-reset`
- Persona Picker: `nexliox://shell/auth/persona`
- Home (One Feed): `nexliox://shell/home`
- Search (Global): `nexliox://shell/search?q=`
- Notifications Inbox: `nexliox://shell/notifications?scope=all|quickcast|pixora|streamsphere|prolink|questora|pinglo|nexmart|hivesphere|visiondesk`
- Profile (Unified): `nexliox://shell/profile/:personaId?tab=overview|quickcast|pixora|streamsphere|prolink|questora|pinglo|nexmart|hivesphere|visiondesk`
- Settings Hub: `nexliox://shell/settings?section=general|privacy|security|notifications|language|devices&scope=all|{mini_app}`
- Wallet / Payments: `nexliox://shell/wallet?tab=balance|coins|escrow|payouts|methods|history`
- Safety Center: `nexliox://shell/safety?tab=reports|appeals|blocked|muted|strikes`
- Help & Support: `nexliox://shell/support?topic=`
- Error Page: `nexliox://shell/error?scope=&code=`
- Restricted / Suspended: `nexliox://shell/state/restricted?scope=&reason=`

---

### A.2 QuickCast (Twitter-style) — 36 pages
- Home (For You/Following): `nexliox://quickcast/home?tab=for_you|following`
- Explore: `nexliox://quickcast/explore`
- Notifications: `nexliox://shell/notifications?scope=quickcast`
- Messages (DM Inbox): `nexliox://quickcast/messages`
- Bookmarks: `nexliox://quickcast/bookmarks`
- Lists: `nexliox://quickcast/lists`
- Communities: `nexliox://quickcast/communities`
- Profile (own): `nexliox://shell/profile/:personaId?tab=quickcast`
- Profile (other user): `nexliox://shell/profile/:personaId?tab=quickcast&source=quickcast`
- More Menu: `nexliox://quickcast/menu`
- Cast Detail (Tweet Detail): `nexliox://quickcast/cast/:castId`
- Thread View: `nexliox://quickcast/thread/:rootCastId`
- Compose Cast (Compose Tweet): `nexliox://quickcast/compose?reply_to=&quote=&draftId=`
- Media Viewer: `nexliox://quickcast/media/:assetId`
- Poll View: `nexliox://quickcast/poll/:pollId`
- Spaces (Host): `nexliox://quickcast/spaces/:spaceId?mode=host`
- Spaces (Listener): `nexliox://quickcast/spaces/:spaceId?mode=listen`
- Search Results: `nexliox://quickcast/search?q=&filter=top|latest|people|media`
- Trending Topic: `nexliox://quickcast/trending/:topicId`
- Hashtag: `nexliox://quickcast/hashtag/:tag`
- Topic: `nexliox://quickcast/topic/:topicId`
- Account Settings: `nexliox://shell/settings?scope=quickcast&section=general`
- Privacy & Safety: `nexliox://shell/settings?scope=quickcast&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=quickcast&section=notifications`
- Security Settings: `nexliox://shell/settings?scope=quickcast&section=security`
- Monetization/Premium: `nexliox://quickcast/monetization`
- Ads Dashboard: `nexliox://quickcast/ads`
- Analytics: `nexliox://quickcast/analytics?range=7d|28d|90d|custom`
- DM Conversation: `nexliox://quickcast/messages/:conversationId`
- Group DM: `nexliox://quickcast/messages/:conversationId?type=group`
- Message Requests: `nexliox://quickcast/messages/requests`
- Login: `nexliox://shell/auth/login?scope=quickcast`
- Signup: `nexliox://shell/auth/signup?scope=quickcast`
- Password Reset: `nexliox://shell/auth/password-reset?scope=quickcast`
- Error/Suspended Account: `nexliox://shell/state/restricted?scope=quickcast&reason=`
- Help & Support: `nexliox://shell/support?scope=quickcast&topic=`

---

### A.3 StreamSphere (YouTube-style) — 52 pages
- Home: `nexliox://streamsphere/home`
- Shorts: `nexliox://streamsphere/shorts`
- Subscriptions: `nexliox://streamsphere/subscriptions`
- Library: `nexliox://streamsphere/library`
- History: `nexliox://streamsphere/history`
- Watch Later: `nexliox://streamsphere/watch-later`
- Liked Videos: `nexliox://streamsphere/liked`
- Your Channel: `nexliox://streamsphere/channel/me`
- Channel (other): `nexliox://streamsphere/channel/:channelId`
- Explore: `nexliox://streamsphere/explore`
- Trending: `nexliox://streamsphere/trending`
- Video Watch: `nexliox://streamsphere/watch/:videoId`
- Shorts Viewer: `nexliox://streamsphere/shorts/:shortId`
- Live Stream Watch: `nexliox://streamsphere/live/:streamId`
- Premiere Watch: `nexliox://streamsphere/premiere/:premiereId`
- Playlist View: `nexliox://streamsphere/playlist/:playlistId`
- Playlist Editor: `nexliox://streamsphere/playlist/:playlistId/edit`
- Miniplayer: `nexliox://streamsphere/player/miniplayer?videoId=`
- Picture-in-Picture: `nexliox://streamsphere/player/pip?videoId=`
- Search Results: `nexliox://streamsphere/search?q=`
- Search Filters: `nexliox://streamsphere/search/filters?q=`
- Topic/Category: `nexliox://streamsphere/category/:categoryId`
- Hashtag: `nexliox://streamsphere/hashtag/:tag`
- Comments Section: `nexliox://streamsphere/watch/:videoId/comments`
- Replies Thread: `nexliox://streamsphere/comments/:commentId/replies`
- Community Post View: `nexliox://streamsphere/community/:postId`
- Community Post Creation: `nexliox://streamsphere/community/compose?channelId=`
- Poll View: `nexliox://streamsphere/poll/:pollId`
- Account Settings: `nexliox://shell/settings?scope=streamsphere&section=general`
- Privacy Settings: `nexliox://shell/settings?scope=streamsphere&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=streamsphere&section=notifications`
- Playback Settings: `nexliox://streamsphere/settings/playback`
- Language/Region: `nexliox://shell/settings?scope=streamsphere&section=language`
- Subscriptions Management: `nexliox://streamsphere/subscriptions/manage`
- Purchases & Memberships: `nexliox://streamsphere/purchases`
- StreamSphere Studio Dashboard: `nexliox://visiondesk/dashboard?scope=streamsphere`
- Content (Videos List): `nexliox://visiondesk/content?scope=streamsphere`
- Video Upload: `nexliox://visiondesk/upload?scope=streamsphere`
- Video Details Editor: `nexliox://visiondesk/videos/:videoId/edit?scope=streamsphere`
- Analytics (Channel): `nexliox://visiondesk/analytics?scope=streamsphere`
- Comments Moderation: `nexliox://visiondesk/comments?scope=streamsphere`
- Monetization: `nexliox://visiondesk/monetization?scope=streamsphere`
- Copyright/Content ID: `nexliox://visiondesk/copyright?scope=streamsphere`
- Customization (Branding/Layout): `nexliox://visiondesk/customization?scope=streamsphere`
- Audio Library: `nexliox://visiondesk/audio-library?scope=streamsphere`
- Notifications Inbox: `nexliox://shell/notifications?scope=streamsphere`
- Login: `nexliox://shell/auth/login?scope=streamsphere`
- Signup: `nexliox://shell/auth/signup?scope=streamsphere`
- Password Recovery: `nexliox://shell/auth/password-reset?scope=streamsphere`
- Restricted/Age-Gated: `nexliox://shell/state/restricted?scope=streamsphere&reason=age_gated`
- Error: `nexliox://shell/error?scope=streamsphere&code=`
- Help & Support: `nexliox://shell/support?scope=streamsphere&topic=`

---

### A.4 HiveSphere (Reddit-style) — 51 pages
- Home (Best/Hot/New): `nexliox://hivesphere/home?sort=best|hot|new`
- Popular: `nexliox://hivesphere/popular`
- All: `nexliox://hivesphere/all`
- Explore: `nexliox://hivesphere/explore`
- Custom Feeds: `nexliox://hivesphere/feeds`
- Saved: `nexliox://hivesphere/saved`
- History: `nexliox://hivesphere/history`
- Profile (own): `nexliox://shell/profile/:personaId?tab=hivesphere`
- Profile (other): `nexliox://shell/profile/:personaId?tab=hivesphere&source=hivesphere`
- Communities List: `nexliox://hivesphere/communities`
- Create Community: `nexliox://hivesphere/communities/create`
- Post Detail: `nexliox://hivesphere/post/:postId`
- Post Creation: `nexliox://hivesphere/compose?community=`
- Comment Thread: `nexliox://hivesphere/post/:postId/comments?comment=`
- Media Viewer (Image/Video/GIF): `nexliox://hivesphere/media/:assetId`
- Poll View: `nexliox://hivesphere/poll/:pollId`
- Crosspost View: `nexliox://hivesphere/crosspost/:postId`
- Awards & Reactions: `nexliox://hivesphere/awards?postId=`
- Search Results: `nexliox://hivesphere/search?q=`
- Search Filters: `nexliox://hivesphere/search/filters?q=`
- Subreddit/Community Page: `nexliox://hivesphere/c/:communitySlug?sort=hot|new|top`
- Subreddit Wiki: `nexliox://hivesphere/c/:communitySlug/wiki`
- Subreddit Rules: `nexliox://hivesphere/c/:communitySlug/rules`
- Flair Selection: `nexliox://hivesphere/flair?community=&postDraftId=`
- Hashtag/Topic Page: `nexliox://hivesphere/topic/:topicId`
- Notifications Inbox: `nexliox://shell/notifications?scope=hivesphere`
- Messages (DM): `nexliox://hivesphere/messages`
- Chat (Live): `nexliox://hivesphere/chat?community=`
- Message Requests: `nexliox://hivesphere/messages/requests`
- User Settings: `nexliox://shell/settings?scope=hivesphere&section=general`
- Profile Settings: `nexliox://shell/settings?scope=hivesphere&section=general&sub=profile`
- Privacy & Safety: `nexliox://shell/settings?scope=hivesphere&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=hivesphere&section=notifications`
- Content Preferences: `nexliox://shell/settings?scope=hivesphere&section=general&sub=content`
- Account Security: `nexliox://shell/settings?scope=hivesphere&section=security`
- Premium (Gold): `nexliox://hivesphere/premium`
- Coins & Awards: `nexliox://shell/wallet?tab=coins&source=hivesphere`
- Connected Apps: `nexliox://shell/settings?scope=hivesphere&section=general&sub=connected-apps`
- Moderator Dashboard: `nexliox://hivesphere/mod/:communitySlug/dashboard`
- Mod Queue: `nexliox://hivesphere/mod/:communitySlug/queue`
- User Moderation: `nexliox://hivesphere/mod/:communitySlug/users`
- Content Moderation: `nexliox://hivesphere/mod/:communitySlug/content`
- Automod Configuration: `nexliox://hivesphere/mod/:communitySlug/automod`
- Reports & Insights: `nexliox://hivesphere/mod/:communitySlug/reports`
- Login: `nexliox://shell/auth/login?scope=hivesphere`
- Signup: `nexliox://shell/auth/signup?scope=hivesphere`
- Password Reset: `nexliox://shell/auth/password-reset?scope=hivesphere`
- Age-Restricted/Quarantined Community: `nexliox://shell/state/restricted?scope=hivesphere&reason=quarantine`
- Banned/Suspended Account: `nexliox://shell/state/restricted?scope=hivesphere&reason=suspended`
- Error: `nexliox://shell/error?scope=hivesphere&code=`
- Help & Support: `nexliox://shell/support?scope=hivesphere&topic=`

---

### A.5 ProLink (LinkedIn-style) — 60 pages
- Home: `nexliox://prolink/home`
- My Network: `nexliox://prolink/network`
- Jobs: `nexliox://prolink/jobs`
- Messaging: `nexliox://prolink/messaging`
- Notifications: `nexliox://shell/notifications?scope=prolink`
- Profile (own): `nexliox://shell/profile/:personaId?tab=prolink`
- Profile (other): `nexliox://shell/profile/:personaId?tab=prolink&source=prolink`
- Company Pages: `nexliox://prolink/company/:companyId`
- Groups: `nexliox://prolink/groups`
- Events: `nexliox://prolink/events`
- Post Detail: `nexliox://prolink/post/:postId`
- Create Post: `nexliox://prolink/compose?type=post`
- Article Reader: `nexliox://prolink/article/:articleId`
- Article Editor: `nexliox://prolink/compose?type=article&draftId=`
- Newsletter View: `nexliox://prolink/newsletter/:newsletterId`
- Media Viewer (Image/Video/Document): `nexliox://prolink/media/:assetId`
- Poll View: `nexliox://prolink/poll/:pollId`
- Reactions & Comments View: `nexliox://prolink/post/:postId/activity`
- Search Results: `nexliox://prolink/search?q=`
- Search Filters: `nexliox://prolink/search/filters?q=`
- Hashtag Page: `nexliox://prolink/hashtag/:tag`
- Topic/Skill Page: `nexliox://prolink/skill/:skillId`
- People Directory: `nexliox://prolink/people`
- Companies Directory: `nexliox://prolink/companies`
- Jobs Discovery: `nexliox://prolink/jobs/discover`
- Salary Insights: `nexliox://prolink/jobs/salary?role=&location=`
- Job Detail: `nexliox://prolink/jobs/:jobId`
- Job Application Flow: `nexliox://prolink/jobs/:jobId/apply`
- Saved Jobs: `nexliox://prolink/jobs/saved`
- Job Alerts: `nexliox://prolink/jobs/alerts`
- Resume Builder: `nexliox://prolink/resume/builder`
- Interview Prep: `nexliox://prolink/interview-prep`
- Message Inbox: `nexliox://prolink/messaging`
- Chat Conversation: `nexliox://prolink/messaging/:conversationId`
- Group Messages: `nexliox://prolink/messaging/:conversationId?type=group`
- Message Requests: `nexliox://prolink/messaging/requests`
- ProLink Learning: `nexliox://prolink/learning`
- Course Player: `nexliox://prolink/learning/course/:courseId?lesson=`
- Creator Mode Dashboard: `nexliox://prolink/creator/dashboard`
- Analytics (Creator): `nexliox://prolink/creator/analytics`
- Newsletter Management: `nexliox://prolink/newsletter/manage`
- Live Events Dashboard: `nexliox://prolink/events/live`
- Ads Manager: `nexliox://prolink/ads`
- Campaign Creation: `nexliox://prolink/ads/campaign/create`
- Analytics (Ads): `nexliox://prolink/ads/analytics`
- Billing & Payments: `nexliox://shell/wallet?tab=methods&source=prolink`
- Lead Gen Forms: `nexliox://prolink/ads/leads`
- Account Settings: `nexliox://shell/settings?scope=prolink&section=general`
- Privacy & Visibility: `nexliox://shell/settings?scope=prolink&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=prolink&section=notifications`
- Security Settings: `nexliox://shell/settings?scope=prolink&section=security`
- Language & Region: `nexliox://shell/settings?scope=prolink&section=language`
- Premium Subscriptions: `nexliox://prolink/premium`
- Connections Management: `nexliox://prolink/network/manage`
- Login: `nexliox://shell/auth/login?scope=prolink`
- Signup: `nexliox://shell/auth/signup?scope=prolink`
- Password Reset: `nexliox://shell/auth/password-reset?scope=prolink`
- Restricted/Limited Account: `nexliox://shell/state/restricted?scope=prolink&reason=limited`
- Error: `nexliox://shell/error?scope=prolink&code=`
- Help & Support: `nexliox://shell/support?scope=prolink&topic=`

---

### A.6 VisionDesk (Creator Studio-style) — 52 pages
- Dashboard: `nexliox://visiondesk/dashboard`
- Content (Videos List): `nexliox://visiondesk/content`
- Shorts: `nexliox://visiondesk/shorts`
- Live Streaming: `nexliox://visiondesk/live`
- Posts (Community): `nexliox://visiondesk/posts`
- Playlists: `nexliox://visiondesk/playlists`
- Podcasts: `nexliox://visiondesk/podcasts`
- Analytics: `nexliox://visiondesk/analytics`
- Comments: `nexliox://visiondesk/comments`
- Subtitles: `nexliox://visiondesk/subtitles`
- Copyright: `nexliox://visiondesk/copyright`
- Video Upload: `nexliox://visiondesk/upload`
- Video Details Editor: `nexliox://visiondesk/videos/:videoId/edit`
- Visibility & Scheduling: `nexliox://visiondesk/videos/:videoId/visibility`
- Monetization Setup: `nexliox://visiondesk/monetization/setup`
- Audience Settings (Kids/Age): `nexliox://visiondesk/audience`
- End Screens Editor: `nexliox://visiondesk/videos/:videoId/endscreens`
- Cards Editor: `nexliox://visiondesk/videos/:videoId/cards`
- Chapters Editor: `nexliox://visiondesk/videos/:videoId/chapters`
- Thumbnail Uploader: `nexliox://visiondesk/videos/:videoId/thumbnail`
- Overview Analytics: `nexliox://visiondesk/analytics/overview`
- Content Analytics: `nexliox://visiondesk/analytics/content`
- Audience Analytics: `nexliox://visiondesk/analytics/audience`
- Revenue Analytics: `nexliox://visiondesk/analytics/revenue`
- Real-Time Analytics: `nexliox://visiondesk/analytics/realtime`
- Advanced Analytics: `nexliox://visiondesk/analytics/advanced`
- Comments Moderation: `nexliox://visiondesk/comments/moderation`
- Held-for-Review: `nexliox://visiondesk/comments/held`
- Mentions & Replies: `nexliox://visiondesk/comments/mentions`
- Community Settings: `nexliox://visiondesk/community/settings`
- Subtitles List: `nexliox://visiondesk/subtitles`
- Add/Edit Subtitles: `nexliox://visiondesk/subtitles/:videoId/edit`
- Auto-Generated Captions: `nexliox://visiondesk/subtitles/:videoId/auto`
- Copyright Claims: `nexliox://visiondesk/copyright/claims`
- Content ID Matches: `nexliox://visiondesk/copyright/matches`
- Dispute Management: `nexliox://visiondesk/copyright/disputes`
- Monetization Status: `nexliox://visiondesk/monetization/status`
- Ad Suitability: `nexliox://visiondesk/monetization/ad-suitability`
- Channel Customization: `nexliox://visiondesk/customization`
- Branding (Logo/Banner): `nexliox://visiondesk/customization/branding`
- Basic Info: `nexliox://visiondesk/customization/info`
- Feature Eligibility: `nexliox://visiondesk/eligibility`
- Upload Defaults: `nexliox://visiondesk/upload-defaults`
- Permissions (Managers/Editors): `nexliox://visiondesk/permissions`
- Notifications Inbox: `nexliox://shell/notifications?scope=visiondesk`
- Tasks & Alerts: `nexliox://visiondesk/tasks`
- Payouts & Earnings: `nexliox://visiondesk/payouts`
- Payment Settings: `nexliox://shell/wallet?tab=methods&source=visiondesk`
- Tax Information: `nexliox://visiondesk/tax`
- Login (Google Account): `nexliox://shell/auth/login?scope=visiondesk`
- Error/Restricted Features: `nexliox://shell/state/restricted?scope=visiondesk&reason=`
- Help & Feedback: `nexliox://shell/support?scope=visiondesk&topic=`

---

### A.7 NexMart (Amazon-style) — 77 pages
- Home: `nexliox://nexmart/home`
- Category Navigation: `nexliox://nexmart/categories`
- Deals & Today’s Deals: `nexliox://nexmart/deals`
- New Releases: `nexliox://nexmart/new`
- Best Sellers: `nexliox://nexmart/best-sellers`
- Prime Hub: `nexliox://nexmart/prime`
- Gift Cards: `nexliox://nexmart/gift-cards`
- Customer Service: `nexliox://nexmart/support`
- Sell on NexMart: `nexliox://nexmart/sell`
- Registry: `nexliox://nexmart/registry`
- Search Results: `nexliox://nexmart/search?q=`
- Search Filters: `nexliox://nexmart/search/filters?q=`
- Category Listing: `nexliox://nexmart/category/:categoryId`
- Brand Storefront: `nexliox://nexmart/brand/:brandId`
- Recommendations: `nexliox://nexmart/recommendations`
- Recently Viewed: `nexliox://nexmart/recently-viewed`
- Product Detail: `nexliox://nexmart/product/:productId`
- Image Gallery/Media Viewer: `nexliox://nexmart/product/:productId/media?asset=`
- Product Comparison: `nexliox://nexmart/compare?productIds=`
- Questions & Answers: `nexliox://nexmart/product/:productId/qa`
- Customer Reviews: `nexliox://nexmart/product/:productId/reviews`
- Seller Information: `nexliox://nexmart/seller/:sellerId`
- Add to Cart: `nexliox://nexmart/cart/add?productId=&sku=&qty=`
- Buy Now: `nexliox://nexmart/checkout/start?productId=&sku=&qty=`
- Cart: `nexliox://nexmart/cart`
- Saved for Later: `nexliox://nexmart/cart/saved`
- Checkout – Address: `nexliox://nexmart/checkout/address?orderDraftId=`
- Checkout – Delivery Options: `nexliox://nexmart/checkout/delivery?orderDraftId=`
- Checkout – Payment: `nexliox://nexmart/checkout/payment?orderDraftId=`
- Checkout – Review Order: `nexliox://nexmart/checkout/review?orderDraftId=`
- Order Confirmation: `nexliox://nexmart/order/:orderId/confirmation`
- Orders List: `nexliox://nexmart/orders`
- Order Detail: `nexliox://nexmart/order/:orderId`
- Track Shipment: `nexliox://nexmart/order/:orderId/track`
- Cancel Order: `nexliox://nexmart/order/:orderId/cancel`
- Return/Replace Item: `nexliox://nexmart/order/:orderId/return`
- Refund Status: `nexliox://nexmart/order/:orderId/refund`
- Your Account: `nexliox://nexmart/account`
- Login & Security: `nexliox://shell/settings?scope=nexmart&section=security`
- Addresses: `nexliox://nexmart/account/addresses`
- Payment Methods: `nexliox://shell/wallet?tab=methods&source=nexmart`
- Prime Membership Management: `nexliox://nexmart/prime/manage`
- Subscriptions: `nexliox://nexmart/account/subscriptions`
- Your Recommendations: `nexliox://nexmart/recommendations`
- Browsing History: `nexliox://nexmart/history`
- Help Center: `nexliox://shell/support?scope=nexmart&topic=`
- Contact Customer Service: `nexliox://nexmart/support/contact`
- Chat Support: `nexliox://nexmart/support/chat`
- Return Support Flow: `nexliox://nexmart/support/returns?orderId=`
- Report an Issue: `nexliox://shell/safety?tab=reports&source=nexmart`
- NexMart Pay: `nexliox://shell/wallet?tab=balance&source=nexmart`
- NexMart Fresh/Grocery: `nexliox://nexmart/fresh`
- NexMart Pantry: `nexliox://nexmart/pantry`
- NexMart Music: `nexliox://nexmart/music`
- NexMart Prime Video: `nexliox://nexmart/prime-video`
- Kindle/Books: `nexliox://nexmart/books`
- Audible: `nexliox://nexmart/audible`
- Alexa & Devices: `nexliox://nexmart/devices`
- Seller Central Dashboard: `nexliox://nexmart/seller/dashboard`
- Product Listing Management: `nexliox://nexmart/seller/listings`
- Inventory Management: `nexliox://nexmart/seller/inventory`
- Orders (Seller): `nexliox://nexmart/seller/orders`
- Advertising Console: `nexliox://nexmart/seller/ads`
- Seller Analytics: `nexliox://nexmart/seller/analytics`
- Brand Registry: `nexliox://nexmart/brand-registry`
- Preferences: `nexliox://nexmart/account/preferences`
- Notifications: `nexliox://shell/notifications?scope=nexmart`
- Language & Region: `nexliox://shell/settings?scope=nexmart&section=language`
- Tax Settings: `nexliox://nexmart/account/tax`
- Privacy & Cookies: `nexliox://shell/settings?scope=nexmart&section=privacy`
- Terms & Policies: `nexliox://nexmart/terms`
- Login: `nexliox://shell/auth/login?scope=nexmart`
- Signup: `nexliox://shell/auth/signup?scope=nexmart`
- Password Recovery: `nexliox://shell/auth/password-reset?scope=nexmart`
- CAPTCHA/Verification: `nexliox://shell/auth/verify?scope=nexmart&type=captcha`
- Restricted/Suspended Account: `nexliox://shell/state/restricted?scope=nexmart&reason=`
- Error Page: `nexliox://shell/error?scope=nexmart&code=`

---

### A.8 Pixora (Instagram-style) — 56 pages
- Home: `nexliox://pixora/home`
- Explore: `nexliox://pixora/explore`
- Reels: `nexliox://pixora/reels`
- Messages (Inbox): `nexliox://pixora/messages`
- Profile (own): `nexliox://shell/profile/:personaId?tab=pixora`
- Profile (other): `nexliox://shell/profile/:personaId?tab=pixora&source=pixora`
- Notifications: `nexliox://shell/notifications?scope=pixora`
- Create (+) Menu: `nexliox://pixora/create`
- Post Detail: `nexliox://pixora/post/:postId`
- Feed Post Viewer: `nexliox://pixora/feed/view?postId=`
- Carousel Viewer: `nexliox://pixora/carousel/:postId?index=`
- Reels Viewer: `nexliox://pixora/reels/:reelId`
- Stories Viewer: `nexliox://pixora/stories/:storyId`
- Live Video Viewer: `nexliox://pixora/live/:liveId`
- Media Viewer: `nexliox://pixora/media/:assetId`
- Comments Thread: `nexliox://pixora/post/:postId/comments`
- Likes & Reactions: `nexliox://pixora/post/:postId/likes`
- Save/Collections: `nexliox://pixora/saved`
- Create Post: `nexliox://pixora/compose?type=post`
- Photo Editor: `nexliox://pixora/editor/photo?draftId=`
- Video Editor: `nexliox://pixora/editor/video?draftId=`
- Reel Editor: `nexliox://pixora/editor/reel?draftId=`
- Story Editor: `nexliox://pixora/editor/story?draftId=`
- Live Setup: `nexliox://pixora/live/setup`
- Drafts: `nexliox://pixora/drafts`
- Search Results: `nexliox://pixora/search?q=`
- Search Filters: `nexliox://pixora/search/filters?q=`
- Hashtag Page: `nexliox://pixora/hashtag/:tag`
- Audio/Music Page: `nexliox://pixora/audio/:audioId`
- Location Page: `nexliox://pixora/location/:placeId`
- Chat Conversation: `nexliox://pixora/messages/:conversationId`
- Group Chat: `nexliox://pixora/messages/:conversationId?type=group`
- Message Requests: `nexliox://pixora/messages/requests`
- Vanish Mode: `nexliox://pixora/messages/:conversationId?mode=vanish`
- Account Settings: `nexliox://shell/settings?scope=pixora&section=general`
- Privacy & Security: `nexliox://shell/settings?scope=pixora&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=pixora&section=notifications`
- Ads & Promotions: `nexliox://pixora/ads`
- Monetization/Badges: `nexliox://pixora/monetization`
- Creator/Professional Dashboard: `nexliox://pixora/creator/dashboard`
- Insights/Analytics: `nexliox://pixora/creator/insights`
- Linked Accounts: `nexliox://pixora/settings/linked-accounts`
- Ads Manager: `nexliox://pixora/ads/manager`
- Campaign Creation: `nexliox://pixora/ads/campaign/create`
- Business Profile Settings: `nexliox://pixora/settings/business`
- Shopping: `nexliox://pixora/shopping`
- Product Tagging: `nexliox://pixora/product-tagging?postDraftId=`
- Orders & Payments: `nexliox://pixora/orders`
- Login: `nexliox://shell/auth/login?scope=pixora`
- Signup: `nexliox://shell/auth/signup?scope=pixora`
- Password Reset: `nexliox://shell/auth/password-reset?scope=pixora`
- Two-Factor Authentication: `nexliox://shell/settings?scope=pixora&section=security&sub=2fa`
- Restricted/Disabled Account: `nexliox://shell/state/restricted?scope=pixora&reason=`
- Error: `nexliox://shell/error?scope=pixora&code=`
- Help Center: `nexliox://shell/support?scope=pixora&topic=`
- Support & Reporting: `nexliox://shell/safety?tab=reports&source=pixora`

---

### A.9 Pinglo (WhatsApp-style) — 51 pages
- Chats List: `nexliox://pinglo/chats`
- Updates/Status: `nexliox://pinglo/status`
- Calls: `nexliox://pinglo/calls`
- Communities: `nexliox://pinglo/communities`
- Archived Chats: `nexliox://pinglo/chats/archived`
- Linked Devices: `nexliox://pinglo/linked-devices`
- One-to-One Chat: `nexliox://pinglo/chat/:conversationId?type=direct`
- Group Chat: `nexliox://pinglo/chat/:conversationId?type=group`
- Community Chat: `nexliox://pinglo/chat/:conversationId?type=community`
- Broadcast List: `nexliox://pinglo/broadcasts`
- Message Info: `nexliox://pinglo/message/:messageId/info`
- Media, Links & Docs Viewer: `nexliox://pinglo/chat/:conversationId/media`
- Voice Message Player: `nexliox://pinglo/voice/:messageId`
- Stickers & GIF Picker: `nexliox://pinglo/picker/stickers`
- Voice Call Screen: `nexliox://pinglo/call/:callId?type=voice`
- Video Call Screen: `nexliox://pinglo/call/:callId?type=video`
- Call History: `nexliox://pinglo/calls/history`
- Group Call: `nexliox://pinglo/call/:callId?type=group`
- Status Viewer: `nexliox://pinglo/status/:statusId`
- Status Creation: `nexliox://pinglo/status/create`
- Photo Capture: `nexliox://pinglo/camera/photo`
- Video Capture: `nexliox://pinglo/camera/video`
- Media Gallery: `nexliox://pinglo/gallery`
- Profile (Own): `nexliox://shell/profile/:personaId?tab=pinglo`
- Contact Profile: `nexliox://pinglo/contact/:personaId`
- New Chat/Contacts List: `nexliox://pinglo/contacts`
- Blocked Contacts: `nexliox://shell/safety?tab=blocked&source=pinglo`
- Business Profile: `nexliox://pinglo/business/:businessId`
- Catalog: `nexliox://pinglo/business/:businessId/catalog`
- Product Detail: `nexliox://pinglo/business/:businessId/product/:productId`
- Cart: `nexliox://pinglo/cart`
- Orders: `nexliox://pinglo/orders`
- Quick Replies: `nexliox://pinglo/settings/quick-replies`
- Settings Home: `nexliox://pinglo/settings`
- Account: `nexliox://shell/settings?scope=pinglo&section=general`
- Privacy: `nexliox://shell/settings?scope=pinglo&section=privacy`
- Security: `nexliox://shell/settings?scope=pinglo&section=security`
- Chats Settings: `nexliox://pinglo/settings/chats`
- Notifications: `nexliox://shell/notifications?scope=pinglo`
- Storage & Data: `nexliox://pinglo/settings/storage`
- Linked Devices Management: `nexliox://pinglo/linked-devices/manage`
- Backup & Restore: `nexliox://pinglo/settings/backup`
- Message Requests: `nexliox://pinglo/requests`
- Verification/OTP: `nexliox://shell/auth/otp?scope=pinglo`
- Backup Progress: `nexliox://pinglo/settings/backup/progress`
- Phone Number Entry: `nexliox://shell/auth/login?scope=pinglo&mode=phone`
- OTP Verification: `nexliox://shell/auth/otp?scope=pinglo`
- Profile Setup: `nexliox://pinglo/onboarding/profile`
- Terms & Privacy: `nexliox://shell/support?topic=terms`
- Error/Banned Account: `nexliox://shell/state/restricted?scope=pinglo&reason=banned`
- Help & Support: `nexliox://shell/support?scope=pinglo&topic=`

---

### A.10 Questora (Quora-style) — page set
- Home (For You): `nexliox://questora/home?tab=for_you`
- Following: `nexliox://questora/home?tab=following`
- Answer Requests: `nexliox://questora/requests`
- Spaces: `nexliox://questora/spaces`
- Notifications: `nexliox://shell/notifications?scope=questora`
- Profile (own): `nexliox://shell/profile/:personaId?tab=questora`
- Profile (other): `nexliox://shell/profile/:personaId?tab=questora&source=questora`
- Bookmarks: `nexliox://questora/bookmarks`
- Drafts: `nexliox://questora/drafts`
- Question Detail: `nexliox://questora/question/:questionId`
- Answer Editor: `nexliox://questora/answer/compose?questionId=&draftId=`
- Answer View: `nexliox://questora/answer/:answerId`
- Answer Comments: `nexliox://questora/answer/:answerId/comments`
- Answer Suggestions: `nexliox://questora/answer/:answerId/suggestions`
- Anonymous Posting: `nexliox://questora/compose?anonymous=true`
- Related Questions: `nexliox://questora/question/:questionId/related`
- Search Results: `nexliox://questora/search?q=`
- Search Filters: `nexliox://questora/search/filters?q=`
- Topic Page: `nexliox://questora/topic/:topicId`
- Topic Hierarchy: `nexliox://questora/topic/:topicId/hierarchy`
- Trending Questions: `nexliox://questora/trending`
- Spaces Discovery: `nexliox://questora/spaces/discover`
- Space Home: `nexliox://questora/space/:spaceId`
- Space Posts: `nexliox://questora/space/:spaceId/posts`
- Space Members: `nexliox://questora/space/:spaceId/members`
- Space Admin Dashboard: `nexliox://questora/space/:spaceId/admin`
- Space Moderation: `nexliox://questora/space/:spaceId/moderation`
- Ask a Question: `nexliox://questora/question/ask?draftId=`
- Create a Post: `nexliox://questora/post/compose?draftId=`
- Draft Management: `nexliox://questora/drafts/manage`
- Post Editor: `nexliox://questora/post/editor?draftId=`
- Account Settings: `nexliox://shell/settings?scope=questora&section=general`
- Privacy Settings: `nexliox://shell/settings?scope=questora&section=privacy`
- Notification Settings: `nexliox://shell/settings?scope=questora&section=notifications`
- Content Preferences: `nexliox://shell/settings?scope=questora&section=general&sub=content`
- Blocked Users: `nexliox://shell/safety?tab=blocked&source=questora`
- Connected Accounts: `nexliox://shell/settings?scope=questora&section=general&sub=connected-apps`
- Monetization (Quora+/Payouts): `nexliox://questora/monetization`
- Writer Stats: `nexliox://questora/writer/stats`
- Earnings Dashboard: `nexliox://questora/writer/earnings`
- Ad Settings: `nexliox://questora/ads/settings`
- Login: `nexliox://shell/auth/login?scope=questora`
- Signup: `nexliox://shell/auth/signup?scope=questora`
- Password Reset: `nexliox://shell/auth/password-reset?scope=questora`
- Restricted/Collapsed Content Page: `nexliox://shell/state/restricted?scope=questora&reason=collapsed`
- Error Page: `nexliox://shell/error?scope=questora&code=`
- Help & Support: `nexliox://shell/support?scope=questora&topic=`
