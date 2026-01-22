# Video Service

The Video Service provides a comprehensive video infrastructure for the Nexliox platform. It handles the heavy lifting of video processing: transcoding, HLS packaging, DRM, and copyright detection.

## 1. Service Overview

- **Service Name**: `video-service`
- **Role**: Media Processing & Delivery
- **Responsibility**:
  - Resumable Uploads (TUS Protocol)
  - Adaptive Bitrate Transcoding (HLS/DASH)
  - Copyright Fingerprinting & DRM
  - Collaborative Video Editing (Projects)
  - Super Chat (Live Monetization)
- **Maintainers**: Media Engineering Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **Cassandra**: Video metadata / Catalog.
  - **PostgreSQL**: Transactional data (Projects, Disputes).
  - **Redis**: Caching manifests.
  - **ClickHouse**: View analytics.
- **Storage**: MinIO/S3 (Raw & Transcoded assets).
- **Processing**: FFmpeg (Transcoding), AI Gateway (Analysis).
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `videos`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `owner_id` | UUID | FK |
| `status` | ENUM | processing, published, blocked |
| `storage_refs` | JSONB | { original, hls, dash, thumbnail } |
| `drm_enabled` | BOOLEAN | |

### `transcoding_jobs`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `video_id` | UUID | FK |
| `profile` | TEXT | 1080p, 720p, etc. |
| `status` | ENUM | pending, processing, completed |

### `video_views`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Analytic ID |
| `video_id` | UUID | |
| `duration_watched` | INT | Seconds |
| `session_id` | UUID | Fraud detection |

### `copyright_matches`
| Column | Type | Description |
| :--- | :--- | :--- |
| `video_id` | UUID | FK |
| `reference_id` | UUID | Source Content |
| `score` | FLOAT | Confidence |

## 4. API Specification

### Upload & Management

#### `POST /videos/upload-init`
Start TUS session.

#### `POST /videos/upload-complete`
Finishing signal.

#### `GET /videos/:id`
Get metadata.

#### `GET /videos/:id/manifest`
Get HLS/DASH stream URL.

### Collaborative Video

#### `POST /collaborative-video/init`
Start new project.

#### `POST /collaborative-video/:id/invite`
Add editor.

#### `POST /collaborative-video/:id/submit`
Render project.

### Monetization (Super Chat)

#### `POST /superchat/send`
Live tipping.

### Operations

#### `POST /drm/enable`
Protect content.

#### `POST /copyright/dispute`
Contest a claim.

## 5. Background Jobs

### Pipeline
- **TranscodingWorker**: FFmpeg processing (CPU/GPU).
- **ThumbnailGenerator**: Extract images.
- **CaptioningWorker**: AI Speech-to-Text.

### Integrity
- **FingerprintMatcher**: Scans content against Copyright DB.
- **FraudDetectionWorker**: Detects bot views/click-farms.
- **ViewAggregator**: Batches view events to analytics.
- **DRMEnforcer**: Key rotation and licensing.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `video.processing` | `TranscodingCompleted` | Ready for playback |
| `video.processing` | `CopyrightDetected` | Block/Monetize action |
| `video.engagement` | `ViewCounted` | Validated view |

## 7. Configuration

### Environment Variables
- `CASSANDRA_CONTACT_POINTS`
- `STORAGE_s3_BUCKET`
- `CDN_URL`, `CDN_SIGNING_KEY`
- `AI_GATEWAY_URL`
- `REDIS_URL`, `KAFKA_BROKERS`
