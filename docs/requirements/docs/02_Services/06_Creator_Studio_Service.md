# Creator Studio Service

The Creator Studio Service manages creator profiles, content scheduling, analytics dashboards, and payout processing for the Nexliox platform. It provides APIs for creator management, content scheduling workflows, analytics reporting, and automated payout processing.

## 1. Service Overview

- **Service Name**: `creator-studio-service`
- **Role**: Creator Dashboard & Business Operations
- **Responsibility**:
  - Creator Profile & Tier Management
  - Advanced Analytics (Views, Revenue, Engagement)
  - Content Scheduling & Publishing Automation
  - Payout Requests & Revenue Verification
- **Maintainers**: Creator Economy Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Stores creator profiles, schedules, payout history.
  - **BigQuery/DataWarehouse**: Source for analytics snapshots (Integrated via jobs).
- **Cache**: Redis (Dashboard metrics).
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `creators`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK to User |
| `tier` | ENUM | standard, pro, elite |
| `kyc_status` | ENUM | pending, verified, rejected |
| `settings` | JSONB | Dashboard preferences |

### `schedules`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `creator_id` | UUID | FK |
| `content_payload` | JSONB | The post content/ref |
| `scheduled_at` | TIMESTAMP | When to publish |
| `status` | ENUM | pending, published, failed |

### `payout_requests`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `creator_id` | UUID | FK |
| `amount` | DECIMAL | Payout value |
| `currency` | CHAR(3) | |
| `status` | ENUM | processing, paid, rejected |
| `requested_at` | TIMESTAMP | |

### `analytics_snapshots`
| Column | Type | Description |
| :--- | :--- | :--- |
| `creator_id` | UUID | FK |
| `date` | DATE | Snapshot date |
| `metrics` | JSONB | { views, likes, revenue } |

## 4. API Specification

### Creator Management

#### `POST /creators`
Register as a creator.
- **Body**: `{ "kycData": {...}, "onboardingAnswers": {...} }`

#### `GET /creators/:id`
Get full creator profile and tier status.

### Analytics Dashboard

#### `GET /creators/:id/dashboard`
Get accumulated dashboard metrics (Recent performance).
- **Responses**: `{ "recentViews": 100, "earnings": 50.00, "topContent": [...] }`

#### `GET /analytics`
Query specific analytics measurements.
- **Query**: `creatorId`, `metric` (views|revenue|subs), `range` (1d|7d|30d)

### Content Scheduling

#### `POST /schedules`
Schedule content for future publication.
- **Body**: `{ "content": {...}, "scheduledAt": "ISOString" }`
- **Result**: Queues a job for execution.

#### `POST /content/:id/claim`
Claim ownership of uploaded content ID.

### Payout Operations

#### `POST /payouts`
Request a payout.
- **Body**: `{ "amount": number, "currency": "USD" }`
- **Checks**: Verifies balance via `revenue-verification`.

#### `GET /creators/:id/payouts`
History of payout requests and their status.

## 5. Background Jobs

### Operations
- **PayoutProcessorJob**: Orchestrates pending payouts with Payment Service.
- **RevenueVerificationJob**: Audits views/conversions ensuring revenue is legit (fraud check).
- **ScheduledPostExecutorJob**: Polls/Triggers publication of scheduled posts to Social Feed Service.
- **SnapshotExporterJob**: Aggregates daily metrics into `analytics_snapshots` table for fast querying.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `creator.events` | `CreatorOnboarded` | New creator verified |
| `creator.payouts` | `PayoutRequested` | New financial request |
| `creator.payouts` | `PayoutCompleted` | Money transferred |
| `content.scheduling` | `PostPublished` | Scheduled post went live |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `PAYMENT_SERVICE_URL`, `SOCIAL_FEED_SERVICE_URL`
- `BIGQUERY_CREDENTIALS` (If direct export used)
- `KAFKA_BROKERS`
