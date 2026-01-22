# Social Feed Service

The Social Feed Service manages user posts, comments, likes, and social feeds for the Nexliox platform. It handles the "Fanout" of content to followers and the retrieval of aggregated timelines.

## 1. Service Overview

- **Service Name**: `social-feed-service`
- **Role**: Feed Aggregation & Content Interaction
- **Responsibility**:
  - Post CRUD (Text, Media Refs)
  - Comments & Nested Replies
  - Likes/Reactions
  - Feed Materialization (Fanout-on-write / Pull-on-read)
- **Maintainers**: Core Product Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **Cassandra**: Primary store for Posts/Comments (Wide-column for timelines).
  - **Redis**: Caching hot feeds/posts.
  - **ClickHouse**: Engagement Analytics.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `posts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `author_id` | UUID | FK |
| `content` | TEXT | |
| `media_urls` | LIST<TEXT> | |
| `visibility` | TEXT | public, connections |
| `created_at` | TIMESTAMP | |

### `user_timelines` (Materialized View)
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | Partition Key |
| `posted_at` | TIMEUUID | Clustering Key |
| `post_id` | UUID | |

### `comments`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `post_id` | UUID | FK |
| `parent_id` | UUID | For checks/replies |
| `content` | TEXT | |

## 4. API Specification

### Content Management

#### `POST /posts`
Create post.
- **Body**: `{ "content", "media", "visibility" }`

#### `GET /posts/:postId`
Get post.

#### `DELETE /posts/:postId`
Remove post.

### Interaction

#### `POST /comments`
Add comment.

#### `GET /posts/:postId/comments`
List comments.

#### `POST /likes`
Like object.

#### `GET /posts/:postId/likes`
List likers.

### Feeds

#### `GET /feeds/me`
Get personalized timeline.
- **Query**: `cursor`, `limit`

#### `POST /feeds/me/refresh`
Force update.

## 5. Background Jobs

### Feed Processing
- **FeedMaterializer**: "Fan-out" new posts to followers' timeline tables (Cassandra).
- **RerankPipeline**: Re-orders feed based on engagement scores.
- **ScheduledPostsWorker**: Publishes future-dated content.

### Maintenance
- **EngagementSnapshotExporter**: Dumps metrics to ClickHouse.
- **ModerationRecheckSweeper**: Scans old posts against new rules.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `social.post` | `PostCreated` | Triggers Fanout |
| `social.interaction` | `LikeCreated` | Triggers Notification |
| `social.interaction` | `CommentCreated` | Triggers Notification |

## 7. Configuration

### Environment Variables
- `CASSANDRA_HOSTS`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `CLICKHOUSE_HOST`
- `AI_GATEWAY_URL`
