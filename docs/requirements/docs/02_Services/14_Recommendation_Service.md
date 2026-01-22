# Recommendation Service

The Recommendation Engine provides personalized content recommendations for users across the Nexliox platform. It uses collaborative filtering, content-based filtering, and deep learning techniques to suggest relevant content based on user interactions.

## 1. Service Overview

- **Service Name**: `recommendation-service`
- **Role**: Personalization & Discovery
- **Responsibility**:
  - Generate Feed Candidates (Home, Discover)
  - Track Interactions (Click, View, Like)
  - Model Training & Serving
  - User Preference Profiling
- **Maintainers**: AI/ML Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js) / Python (ML Workers)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Metadata.
  - **ClickHouse**: Training Data (Interactions).
  - **Redis**: Feature Store / Prediction Cache.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `user_preferences`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `interests` | JSONB | Weighted tag vector |
| `updated_at` | TIMESTAMP | |

### `interactions` (Hypertable/ClickHouse)
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | |
| `content_id` | UUID | |
| `type` | ENUM | view, like, share, skip |
| `timestamp` | TIMESTAMP | |

### `models`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `algorithm` | TEXT | CF, DeepFM, etc. |
| `status` | ENUM | training, active, deprecated |
| `metrics` | JSONB | AUC, Accuracy |

## 4. API Specification

### Recommendation Serving

#### `GET /recommendations`
Get personalized list.
- **Query**: `limit`, `context` (home, video_sidebar)

#### `GET /recommendations/user/:userId`
Admin/Debug view.

#### `POST /recommendations/refresh/:userId`
Force recalculate cache.

### Feedback Loop

#### `POST /recommendations/interaction`
Ingest real-time signal.
- **Body**: `{ "contentId", "type", "duration" }`

#### `POST /recommend/feedback`
Explicit feedback ("Not interested").

### Model Management (Internal)

#### `POST /recommend/model/tune`
Trigger training pipeline.

## 5. Background Jobs

### ML Pipeline
- **ModelTrainingJob**: Fetches data from ClickHouse, re-trains models.
- **DataIngestionJob**: Cleans/Deduplicates raw stream.
- **FeaturePrecomputeJob**: Updates user vectors in Redis (Feature Store).
- **ModelRefreshJob**: Hot-swaps production models.

## 6. Events & Messaging (Kafka)

### Consumed Events
| Topic | Source | Usage |
| :--- | :--- | :--- |
| `content.events` | `ContentCreation` | Add to candidate pool |
| `social.feed` | `Engagement` | Training signal |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `CLICKHOUSE_HOST`
- `AI_GATEWAY_URL`
- `KAFKA_BROKERS`
