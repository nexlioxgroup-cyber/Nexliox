# Mobile App Architecture

Nexliox adopts a **Superapp Architecture** for mobile platforms (iOS & Android). This consists of a native "Super App" host that dynamically loads and manages lightweight "Mini Apps" for specific services.

**References**
- User flows and deep link routing: `docs/01_SRS/02_User_Flows.md`
- Design system and mini-app UI specs: `docs/01_SRS/03_UI_UX_Guidelines.md`

## Superapp Strategy

### Overview
The User Flow identified in the requirements ("Shell app to mini app") drives this architecture. It decouples the core platform features from the vertical business logic.

### 1. The Super App (Host)
- **Technology**: Flutter with Native Modules
- **Responsibilities**:
  - **Bridge**: Communication layer between Native features and Mini Apps.
  - **Auth Manager**: Biometrics, JWT storage, Session refreshment.
  - **Payment/Wallet**: Native Apple Pay/Google Pay integration.
  - **Notification Center**: Push notification handling and routing.
  - **Mini-App Manager**: Discovery, downloading, caching, and sandboxing of Mini Apps.

### 2. Mini Apps
Small, focused applications that run within the Super App context.

- **Types of Mini Apps**:
  - **Core Apps**: Feed, Profile, Chat (Bundled or highly prioritized)
  - **Ecosystem Apps**: E-commerce stores, Event booking, Games (Loaded on demand)
- **Technology**: Flutter bundles or WebViews for third-party integrations.

## Tech Stack

- **Framework**: Flutter 3.x+
- **Navigation**: GoRouter (Deep link support across Mini Apps)
- **State**: Riverpod (Global State Management), Isar (Local storage)
- **Network**: Dio / http (Type-safe API calls)
- **Real-time**: Socket.IO Client for Chat & Live updates
- **Media**: video_player / chewie for streaming
- **Platform Channels**: Native platform integration

## Key Architectural Patterns

### 1. Over-the-Air (OTA) Updates
- **Mechanism**: Built-in Flutter Hot Reload / Hot Restart capabilities for development, with custom update mechanism for production.
- **Benefit**: Push hotfixes and feature updates to Mini Apps without App Store review cycles.

### 2. Sandbox Security
- **Isolation**: Mini Apps run in isolated JS contexts where possible.
- **Permissions**: Mini Apps must request permissions (Camera, Location) via the Super App Bridge.

### 3. Offline First
- **Database**: Isar DB / Hive for local caching of Feed and Chat.
- **Sync**: Background sync jobs (using flutter_isolate) to push pending actions when online.

## App Store Delivery
- **Single Binary**: The App Store receives one "Nexliox" binary.
- **Dynamic Features**: Android Play Feature Delivery / iOS On-Demand Resources used to download heavy assets (like AR filters or Video Editors) only when needed.
