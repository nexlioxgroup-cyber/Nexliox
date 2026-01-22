# Social Graph Service

The Social Graph Service manages user relationships and connection data (Follows, Blocks, Mutes). It is the source of truth for "Who knows whom" in the network.

## 1. Service Overview

- **Service Name**: `social-graph-service`
- **Role**: Relationship Management
- **Responsibility**:
  - Follow/Unfollow Logic
  - Block/Mute Lists
  - Follow Requests (Private Profiles)
  - Graph Traversal (Followers, Following, Mutuals)
- **Maintainers**: Core Product Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Relational graph storage (Edges).
  - **Redis**: Caching adjacency lists/counts.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `edges`
| Column | Type | Description |
| :--- | :--- | :--- |
| `source_id` | UUID | Follower/Blocker |
| `target_id` | UUID | Followed/Blocked |
| `type` | ENUM | follow, block, mute |
| `created_at` | TIMESTAMP | |

### `follow_requests`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `requester_id` | UUID | FK |
| `target_id` | UUID | FK |
| `status` | ENUM | pending, accepted, rejected |

### `relationship_counters`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `follower_count` | INT | |
| `following_count` | INT | |

## 4. API Specification

### Relationship Management

#### `POST /graph/follow`
Follow user.

#### `POST /graph/unfollow`
Unfollow user.

#### `POST /graph/block`
Block user (Prevents interaction).

#### `POST /graph/mute`
Mute user (Hides content).

### Follow Requests

#### `POST /graph/follow-requests`
Request to follow private account.

#### `POST /graph/follow-requests/:id/accept`
Approve request.

#### `GET /graph/follow-requests`
List pending.

### Queries

#### `GET /graph/followers/:userId`
List followers.

#### `GET /graph/following/:userId`
List following.

#### `GET /graph/mutuals/:userId`
Find common connections.

## 5. Background Jobs

### Consistency
- **CounterRepairJob**: Fixes drift in count tables vs edge rows.
- **CacheReconciliationJob**: Updates Redis sets.

### Maintenance
- **FollowRequestExpiryJob**: Cancels stale requests.
- **MutualSuggestionJob**: Precompute "People you may know".

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `graph.edge` | `UserFollowed` | New connection |
| `graph.edge` | `UserUnfollowed` | Connection removed |
| `graph.edge` | `UserBlocked` | Security action |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `NOTIFICATION_SERVICE_URL`
