# Search & Discovery Service

The Search & Discovery Service provides unified search capabilities across all content types in the Nexliox platform. It supports full-text search, semantic search, geospatial search, autocomplete, and trending topic discovery.

## 1. Service Overview

- **Service Name**: `search-discovery-service`
- **Role**: Search Engine & Trending
- **Responsibility**:
  - Full-Text & Semantic Search (Elasticsearch)
  - Indexing Content (Near Real-Time)
  - Trending Topic Calculation
  - Autocomplete & Suggestions
- **Maintainers**: Search Infrastructure Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **Elasticsearch**: Primary Search Engine.
  - **PostgreSQL**: Metadata/Config.
  - **Redis**: Caching trending/autocomplete.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `search_indices` (Elasticsearch)
- `content`: Posts, Videos, Articles.
- `users`: Profiles.
- `communities`: Groups.

### `trending_topics`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `term` | TEXT | Hashtag or Keyword |
| `score` | DECIMAL | Momentum |
| `region` | TEXT | Geo-scope |

### `search_audit_logs`
- **Query**: User search terms (for analytics).

## 4. API Specification

### Search

#### `GET /search`
Unified search.
- **Query**: `q`, `type` (all|video|user), `geo`

#### `POST /search/semantic`
Vector-based search.
- **Body**: `{ "embedding": [...] }`

#### `GET /search/autocomplete`
Type-ahead suggestions.

#### `GET /search/personalized`
Results re-ranked by user history.

### Indexing

#### `POST /index/content`
Add/Update document.

#### `POST /index/bulk`
Batch processing.

#### `DELETE /index/content/:id`
Remove from index.

### Discovery

#### `GET /trending`
List hot topics.

#### `GET /trending/predict`
Emerging trends (Predictive).

## 5. Background Jobs

### Indexing
- **IndexingWorker**: Processes Kafka stream to update Elasticsearch.
- **RealTimeIndexingWorker**: High-priority updates.
- **EventualConsistencyWorker**: Syncs DB vs Index anomalies.
- **IndexMaintenanceWorker**: Optimizes shards.

### Analytics
- **TrendingWorker**: Aggregates signals (velocity of hashtags) to update Trending list.

## 6. Events & Messaging (Kafka)

### Consumed Events
| Topic | Source | Usage |
| :--- | :--- | :--- |
| `*.created` | *Services* | Add to Index |
| `*.deleted` | *Services* | Remove from Index |

## 7. Configuration

### Environment Variables
- `ELASTICSEARCH_HOST`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `AI_GATEWAY_URL` (Embeddings)
