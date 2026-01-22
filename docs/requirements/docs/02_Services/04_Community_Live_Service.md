# Community & Live Service

The Community & Live Service provides community management and live streaming capabilities for the Nexliox platform. It enables creators to build and manage communities, host live sessions, stream video content, and engage with their audience through various interactive features.

## 1. Service Overview

- **Service Name**: `community-live-service`
- **Role**: Community Management & Live Orchestration
- **Responsibility**:
  - Community lifecycle management (Public, Private, Premium)
  - Interactive Live Sessions (Audio/Video Rooms)
  - Exclusive Content Management
  - Moderation & Post Flair
  - Analytics & Compliance
- **Maintainers**: Community Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: NestJS / Fastify
- **Database**:
  - **Cassandra**: Primary storage for community data, posts, and live session metadata.
  - **Redis**: Caching and real-time state management.
- **Message Queue**: Apache Kafka (Event streaming)
- **Observability**: OpenTelemetry, Prometheus

## 3. Data Model

### `communities`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `owner_id` | UUID | Creator's User ID |
| `name` | TEXT | Community Name |
| `description` | TEXT | Description |
| `type` | ENUM | public, private, premium |
| `join_fee` | DECIMAL | For premium communities |
| `currency` | TEXT | Currency code (e.g., USD) |
| `status` | ENUM | active, inactive, archived |

### `memberships`
| Column | Type | Description |
| :--- | :--- | :--- |
| `community_id` | UUID | FK to Community |
| `user_id` | UUID | Member User ID |
| `role` | ENUM | admin, moderator, member |
| `joined_at` | TIMESTAMP | Join date |
| `expires_at` | TIMESTAMP | For premium subscriptions |

### `live_sessions`
| Column | Type | Description |
| :--- | :--- | :--- |
| `session_id` | UUID | Primary Key |
| `community_id` | UUID | FK |
| `stream_key` | TEXT | Private stream key |
| `status` | ENUM | active, ended |
| `started_at` | TIMESTAMP | |
| `ended_at` | TIMESTAMP | |

### `posts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `post_id` | UUID | Primary Key |
| `community_id` | UUID | FK |
| `author_id` | UUID | FK |
| `content` | TEXT | Post body |
| `content_type` | ENUM | text, image, video |
| `flair_id` | UUID | Optional flair |
| `is_exclusive` | BOOLEAN | Premium only |

## 4. API Specification

### Community Management

#### `POST /communities`
Create a new community.
- **Body**: `{ "name": "string", "description": "string", "type": "public|private|premium", "joinFee": "number", "currency": "string" }`
- **Details**: Premium communities require KYC2 verification.

#### `GET /communities`
Search for communities.
- **Query**: `q`, `type`, `limit`, `offset`
- **Response**: List of community metadata.

#### `GET /communities/:id`
Get community details including member count and creator info.

#### `PATCH /communities/:id`
Update community details (Owner only).
- **Body**: `{ "name", "description", "joinFee", "status" }`

#### `DELETE /communities/:id`
Permanently delete a community.

### Membership

#### `POST /communities/:id/join`
Join a community.
- **Body**: `{ "paymentMethodId": "string" }` (For premium)
- **Response**: Membership details.

#### `POST /communities/:id/leave`
Leave a community. Handles refunds for premium if applicable.

#### `GET /communities/:id/members`
Get paginated list of members.
- **Query**: `role`, `q` (search)

#### `POST /communities/:id/convert-to-premium`
Upgrade community to premium status.
- **Body**: `{ "joinFee": "number", "currency": "string" }`

#### `POST /communities/:id/purchase-membership`
Process payment for membership.

### Live Sessions & Streaming

#### `POST /communities/:id/live/start`
Start a live session.
- **Response**: `{ "sessionId", "streamKey", "streamUrl" }`
- **Integrations**: Provisions stream via Video Service.

#### `POST /communities/:id/live/end`
End live session and trigger archiving.

#### `POST /communities/:id/video/start`
Start general video streaming.

#### `POST /communities/:id/video/end`
End video streaming.

#### `POST /communities/:id/live/chat`
Send message to live chat.

#### `GET /communities/:id/live/chat`
Get live chat history.

#### `GET /communities/:id/live/replay`
Get recording URL for past sessions.

### Audio Rooms

#### `POST /communities/:id/audio-rooms`
Create an audio room.
- **Body**: `{ "name", "maxParticipants" }`

#### `POST /communities/:id/audio-rooms/:sessionId/join`
Get connection tokens for audio room.

#### `POST /communities/:id/audio-rooms/:sessionId/leave`
Leave audio room.

#### `GET /communities/:id/audio-rooms/:sessionId/participants`
Get current participant list.

### Exclusive Content and Posts

#### `POST /communities/:id/posts`
Create a post (text/media).
- **Body**: `{ "title", "content", "contentType", "flairId", "isExclusive" }`

#### `GET /communities/:id/posts`
Get community posts.

#### `GET /communities/:id/posts/exclusive`
Get posts for premium members only.

#### `POST /communities/:id/exclusive-content`
Create specific exclusive media content.

### Moderation & Settings

#### `POST /communities/:id/automoderator/rules`
Create automated moderation rules.
- **Body**: `{ "pattern": "string", "action": "warn|mute|ban", "severity": "low|medium|high" }`

#### `POST /communities/:id/post-flairs`
Create custom post flairs (tags).

### Analytics & Compliance

#### `GET /communities/:id/analytics`
Engagement and revenue metrics.

#### `GET /dsr/audit-logs`
Get audit logs for compliance (Admin only).

## 5. Background Jobs

### Live Session Jobs
- **Live Archive Uploader**: Uploads recordings of ended sessions.
- **Community Metric Snapshot**: Collects daily metrics.
- **Auto Refund Processor**: Refunds failed/short sessions.
- **Recording Retention Cleanup**: Deletes expired recordings.

### Subscription Jobs
- **Subscription Grace Handler**: Extends grace periods.
- **Expired Membership Cleanup**: Removes access for expired subs.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `community.events` | `CommunityCreated` | New community registered |
| `community.events` | `MembershipJoined` | User joined community |
| `live.events` | `SessionStarted` | Live stream began |
| `live.events` | `SessionEnded` | Live stream finished |
| `content.events` | `PostCreated` | New content posted |

## 7. Configuration

### Environment Variables
- `CASSANDRA_CONTACT_POINTS`, `CASSANDRA_KEYSPACE`
- `KAFKA_BROKERS`
- `VIDEO_SERVICE_URL`, `VIDEO_SERVICE_API_KEY`
- `AI_GATEWAY_URL` (For moderation)
- `USER_PROFILE_SERVICE_URL`
