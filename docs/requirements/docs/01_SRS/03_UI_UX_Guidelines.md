# Nexliox UI/UX Design System (Shell + Mini-Apps)

**System Name:** Sentient Neo‑Futuristic Cognitive Glass UI

**Version:** 1.1 (Expanded)

**Scope:** Nexliox Shell + all v1 Mini‑Apps (QuickCast, Pixora, StreamSphere, ProLink, Questora, Pinglo, NexMart, HiveSphere, VisionDesk)

This document defines the UI language, interaction rules, and per‑mini‑app UI specifications required for consistent implementation across web and mobile.

---

## 1. Core Philosophy
The UI must feel **alive** and **cohesive**, but never at the cost of readability.

Non‑negotiables:
1. **Cognitive Glass** surfaces (depth + blur + subtle borders)
2. **Neon intent** (accent color communicates action and state)
3. **Predictable navigation** (Shell owns global navigation)
4. **A11y-first** (AA compliance and usable reduced-motion)

---

## 2. Design Tokens (Source of Truth)

### 2.1 Base colors
**Void palette**
- Void Black (app background): `#05050A`
- Deep Nebula (surface base): `#0F1020`

**Text**
- Holo‑White (primary): `#F4F6F8`
- Ghost Grey (secondary): `#8E9BB3`

**Neon accents (global semantic)**
- Cyber‑Cyan (primary action): `#00F0FF`
- Plasma‑Pink (danger/alerts): `#FF0055`
- Bio‑Green (success/economy): `#00FF9D`
- Electric‑Violet (AI/magic): `#BD00FF`

### 2.2 Per‑mini‑app accent colors (one unique namespace accent)
- QuickCast: **Signal Blue** `#3B82F6`
- Pixora: **Spectrum Magenta** `#FF2BD6`
- StreamSphere: **Pulse Red** `#FF3B30`
- ProLink: **Network Teal** `#00D4C7`
- Questora: **Knowledge Amber** `#FFB020`
- Pinglo: **Secure Green** `#22C55E`
- NexMart: **Cargo Orange** `#FF9900`
- HiveSphere: **Civic Purple** `#8B5CF6`
- VisionDesk: **Metric Lime** `#A3FF12`

### 2.3 Typography
**Font family**
- UI: `Inter`
- Optional display headers: `Space Grotesk`
- Monospace (analytics/IDs): `JetBrains Mono` or `Fira Code`

**Type scale (mobile-first)**
- Display / H1: 32px / 700 / letter-spacing -0.02em
- H2: 24px / 600
- H3: 20px / 600
- Body: 16px / 400 / line-height 1.5
- Caption: 12px / 400

### 2.4 Spacing, radii, elevation
- Spacing unit: 8px (8, 16, 24, 32, 48, 64)
- Radii: 16px (mobile cards), 12px (desktop cards), 24px (bottom sheets), 999px (pills)

### 2.5 Glass surfaces (mandatory)
**Standard glass card**
- Background: `rgba(20, 20, 35, 0.40)`
- Backdrop blur: `12px`
- Border: `1px solid rgba(255, 255, 255, 0.08)`
- Shadow: `0 8px 32px rgba(0, 0, 0, 0.35)`

**Interactive glass (hover/focus)**
- Border: `1px solid rgba(0, 240, 255, 0.30)`
- Background: `rgba(20, 20, 35, 0.60)`

### 2.6 Web token naming (recommended)
```css
:root {
  --nx-bg: #05050A;
  --nx-surface: #0F1020;
  --nx-text: #F4F6F8;
  --nx-text-muted: #8E9BB3;

  --nx-accent: #00F0FF;
  --nx-danger: #FF0055;
  --nx-success: #00FF9D;
  --nx-ai: #BD00FF;

  --nx-glass-bg: rgba(20, 20, 35, 0.40);
  --nx-glass-border: rgba(255, 255, 255, 0.08);
}
```

---

## 3. Navigation & Layout Standards

### 3.1 Shell-owned navigation (cannot be redesigned per mini-app)
- **Bottom Tab Bar**: persistent; 5 slots max (Home, Search, Create, Notifications, Profile)
- **Mini‑App Switcher**: horizontal app rail or drawer; highlights current mini-app
- **Global Search**: always Shell-level; routes to mini-app detail pages
- **Profile & Settings**: always Shell-level entry; mini-app-specific tabs are inside profile

### 3.2 Page transition rules
- Duration: 300–500ms
- Easing: `cubic-bezier(0.23, 1, 0.32, 1)`
- No “snap” transitions except emergency state changes (e.g., banned screen)

### 3.3 Layout rules
- Grid: 4 columns mobile, 12 columns desktop
- Touch targets: minimum 44x44px
- Respect safe areas (notch + home indicator)

---

## 4. Component System (Global)

### 4.1 Buttons
- **Primary**: filled, uses `--nx-accent` or mini‑app accent for the current namespace
- **Secondary**: glass outline
- **Ghost**: text-only / icon-only on glass
- Disabled: reduce opacity, remove glow, preserve layout

### 4.2 Inputs
- Search input supports: clear, voice (optional), recent chips, filter chips
- Form inputs must show: label, helper, error, and success

### 4.3 Cards & lists
- Feed cards must support: skeleton loading, overflow menu, report entry point
- Lists must support: pull-to-refresh, pagination, empty state, error retry

### 4.4 Sheets, modals, toasts
- Bottom sheet is the default for actions on mobile
- Toasts are for confirmations; errors use toast + inline error state

### 4.5 Media
- Media viewer supports: pinch-to-zoom (images), scrub (video), mute toggle, captions toggle
- Streaming surfaces must provide: buffering, quality selector, speed (where applicable)

### 4.6 States (required on every screen)
- **Loading**: skeletons for content, spinners only for blocking operations
- **Empty**: explain why empty + one primary CTA
- **Error**: user-readable + retry + optional diagnostics code
- **Offline**: banner + queued actions where possible

---

## 5. Accessibility (A11y)

### 5.1 WCAG 2.1 AA
- Text contrast must meet 4.5:1 on glass surfaces
- Respect dynamic type / text scaling
- Focus rings must be visible on web and keyboard navigation supported

### 5.2 Reduced motion
- Honor `prefers-reduced-motion` / OS reduced motion
- Disable parallax and heavy blur animations; fall back to fade

### 5.3 Screen readers
- Icon buttons require accessible names (`aria-label` / accessibilityLabel)
- Live regions: use polite announcements for feed refresh and message arrival

---

## 6. Per‑Mini‑App UI Specs (Implementation Detail)

Each mini‑app inherits Shell navigation and global tokens. Only the mini‑app accent and in-app IA differs.

### 6.1 QuickCast (Micro‑blogging)
**Accent:** Signal Blue `#3B82F6`

Key screens:
- **Home Timeline**: top segmented control (For You / Following); compose FAB; cards show text-first hierarchy.
- **Compose Cast**: character counter; attachment row; reply settings; scheduled post optional.
- **Thread View**: vertical connectors; collapsible replies; highlight OP.
- **Explore**: trending topics grid + search.

Interactions:
- Like/recast/reply bar is always one row; long-press reveals secondary actions.
- Poll cards show percentage bars; tapping opens Poll View.

### 6.2 Pixora (Visual storytelling)
**Accent:** Spectrum Magenta `#FF2BD6`

Key screens:
- **Reels Viewer**: full-screen vertical; right-side action stack; caption drawer.
- **Story Viewer**: segmented progress bar; swipe down to dismiss; reply field.
- **Create Flow**: camera → editor → publish; drafts autosave.

Rules:
- Default to immersive media; keep text chrome minimal.
- Editing tools use icon + label; show preview before applying.

### 6.3 StreamSphere (Video)
**Accent:** Pulse Red `#FF3B30`

Key screens:
- **Video Watch**: player at top; title/creator row; actions (like, save, share); comments below.
- **Shorts Viewer**: full-screen, swipe vertical; quick subscribe.
- **Studio Upload**: stepper (Upload → Details → Visibility → Publish).

Rules:
- Always show playback affordances; captions toggle visible.
- Miniplayer only when user leaves Watch page.

### 6.4 ProLink (Professional)
**Accent:** Network Teal `#00D4C7`

Key screens:
- **Profile (own)**: header card; experience timeline; skills chips; resume CTA.
- **Jobs**: filters sticky; job cards show company + location + apply CTA.
- **Easy Apply**: multi-step sheet with progress indicator.

Rules:
- Tone is calmer and denser; reduce neon intensity for readability.

### 6.5 Questora (Knowledge Q&A)
**Accent:** Knowledge Amber `#FFB020`

Key screens:
- **Question Detail**: question header; answer sorting; answer composer CTA.
- **Answer Editor**: rich text with citations; autosave drafts.
- **Topics/Spaces**: hierarchical navigation with follow buttons.

Rules:
- Prioritize reading comfort: larger line-height; fewer animations.

### 6.6 Pinglo (Messaging & Calls)
**Accent:** Secure Green `#22C55E`

Key screens:
- **Chats List**: unread badges; swipe actions; pinned chats.
- **Chat**: bubbles with timestamps; encryption indicator; attachment tray.
- **Call Screen**: big controls; network quality indicator.

Rules:
- Message send is optimistic with clear pending/failed states.
- Sensitive actions (block/report) live in contact sheet.

### 6.7 NexMart (Commerce)
**Accent:** Cargo Orange `#FF9900`

Key screens:
- **Product Detail**: media carousel; price + stock; shipping ETA; primary CTA (Buy Now) + secondary (Add to Cart).
- **Cart**: editable quantities; saved-for-later section.
- **Checkout**: stepper (Address → Delivery → Payment → Review) with persistent order summary.

Rules:
- Trust signals are mandatory: seller rating, returns policy, payment security.

### 6.8 HiveSphere (Communities)
**Accent:** Civic Purple `#8B5CF6`

Key screens:
- **Community Page**: header (name, rules, join); tabs (Hot/New/Top); pinned posts.
- **Post Detail**: comment tree; collapse threads.
- **Mod Queue**: triage layout; approve/remove actions always visible.

Rules:
- Voting controls must be thumb-reachable.

### 6.9 VisionDesk (Creator Studio)
**Accent:** Metric Lime `#A3FF12`

Key screens:
- **Dashboard**: KPI cards + spark lines; alerts panel.
- **Analytics**: chart pages with date range picker; export button.
- **Payouts**: balance card; withdraw CTA; tax status.

Rules:
- Charts must remain readable on glass: reduce blur behind graphs; increase contrast.

---

## 7. Mini‑App Consistency Rules (Enforcement)
All mini‑apps must:
1. Use Shell navigation primitives (tabs/search/profile/settings).
2. Use shared components for: cards, sheets, toasts, inputs, media viewer.
3. Provide loading/empty/error/offline states on every page.
4. Respect Shell privacy settings and display effective visibility in UI.

