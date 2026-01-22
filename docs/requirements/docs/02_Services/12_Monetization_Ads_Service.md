# Monetization & Ads Service

The Monetization & Ads Service manages advertising campaigns, auctions, creatives, and analytics for the Nexliox platform. It handles Real-Time Bidding (RTB), campaign lifecycle management, and payouts for creators opting into monetization.

## 1. Service Overview

- **Service Name**: `monetization-ads-service`
- **Role**: Advertising & Revenue Generation
- **Responsibility**:
  - Ad Campaign Management (Budget, Targeting)
  - Real-Time Bidding (Auctions for placement)
  - Creative Approval & Serving
  - Creator Monetization (Opt-in, Revenue Split)
- **Maintainers**: AdTech Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Campaign/Creative metadata.
  - **ClickHouse**: High-volume analytics (Impressions/Clicks).
  - **Redis**: Caching bidding rules/budgets.
- **Message Queue**: Apache Kafka (Event streaming).
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `campaigns`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `advertiser_id` | UUID | FK |
| `budget_total` | DECIMAL | |
| `status` | ENUM | active, paused, completed |
| `targeting` | JSONB | Geo, Demographics |

### `creatives`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `campaign_id` | UUID | FK |
| `type` | ENUM | banner, video, native |
| `asset_url` | TEXT | |
| `status` | ENUM | pending, approved, rejected |

### `auctions` (Log/Transient)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Auction ID |
| `winning_bid` | DECIMAL | CPM Price |
| `winner_campaign_id` | UUID | |

### `creators`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `program_status` | ENUM | opted_in, suspended |
| `rev_share` | DECIMAL | Percentage |

## 4. API Specification

### Campaign Management

#### `POST /campaigns`
Create campaign.

#### `GET /campaigns/:id`
Get details.

#### `PATCH /campaigns/:id`
Update budget/status.

#### `DELETE /campaigns/:id`
Archive campaign.

### Creative Management

#### `POST /creatives`
Upload ad creative.

#### `GET /creatives`
List creatives.

### Real-Time Bidding (Internal/Exchange)

#### `POST /auctions/bid`
Submit bid.

#### `POST /auctions/:id/determine-winner`
Close auction.

### Creator Monetization

#### `POST /creators/opt-in`
Join program.

#### `GET /creators/:id`
Get status/settings.

### Tracking (Ad Server)

#### `POST /impressions`
Record view.

#### `POST /clicks`
Record interaction.

### Compliance

#### `POST /compliance/check`
Validate creative against policy.

## 5. Background Jobs

### Analytics
- **AnalyticsExporter**: Aggregates impressions/clicks to ClickHouse hourly for reporting.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `ads.tracking` | `AdImpression` | User saw ad |
| `ads.tracking` | `AdClick` | User clicked ad |
| `ads.campaign` | `CampaignBudgetExhausted` | Stop serving |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `CLICKHOUSE_HOST`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `PAYMENT_SERVICE_URL`
