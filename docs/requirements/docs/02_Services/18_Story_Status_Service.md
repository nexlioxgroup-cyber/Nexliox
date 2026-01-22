# Story & Status Service

The Story & Status Service manages ephemeral content (Stories) that expire after 24 hours. It handles upload, rendering, and interaction tracking for this specific content format.

## 1. Service Overview

- **Service Name**: `story-status-service`
- **Role**: Ephemeral Content Management
- **Responsibility**:
  - Story Upload & Rendering
  - Expiration (TTL Management)
  - View Tracking (Who saw my story?)
  - Highlights (Archiving stories)
- **Maintainers**: Engagement Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Metadata, Highlights.
  - **Redis**: Ephemeral story lists, View counts.
- **Storage**: S3/Blob Storage (Media).
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `stories`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | FK |
| `media_url` | TEXT | |
| `expires_at` | TIMESTAMP | Deletion trigger |
| `privacy` | ENUM | public, friends, close_friends |

### `interactions` (Redis/DB)
| Column | Type | Description |
| :--- | :--- | :--- |
| `story_id` | UUID | |
| `viewer_id` | UUID | |
| `type` | ENUM | view, like, reply |

### `highlights`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | FK |
| `title` | TEXT | |
| `cover_url` | TEXT | |

## 4. API Specification

### Story Management

#### `POST /stories/upload-init`
Presigned URL for media.

#### `POST /stories/upload-complete`
Publish story.

#### `GET /stories/:userId/timeline`
Get active stories for user.

#### `GET /stories/:storyId`
Get single story.

#### `DELETE /stories/:storyId`
Delete before expiry.

### Interactivity

#### `POST /stories/:storyId/interact`
Record View/Like.

#### `POST /stories/:storyId/save-highlight`
Archive to profile.

### Creation Tools

#### `POST /templates`
Create/Use story template.

#### `POST /drafts`
Save unfinished story.

## 5. Background Jobs

### Lifecycle
- **ExpirySweeperJob**: Hard deletes data/media after 24h + Retention buffer.
- **RendererJob**: Transcodes media for mobile optimization.

### Analytics
- **InteractionAggregatorJob**: Moves redis views to durable storage for analytics.
- **HighlightsSnapshotterJob**: Backups highlights.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `story.lifecycle` | `StoryPosted` | New content |
| `story.lifecycle` | `StoryExpired` | Content removed |
| `story.interaction` | `StoryViewed` | Analytics signal |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `OBJECT_STORAGE_ENDPOINT`
- `KAFKA_BROKERS`
- `AI_GATEWAY_URL`
