# Help & Support Service

The Help & Support Service provides comprehensive customer support functionality for the Nexliox platform, including ticket management, knowledge base articles, automated triaging, auditing, and statistical reporting. It enables users to submit support requests, search for solutions, and tracks support metrics.

## 1. Service Overview

- **Service Name**: `help-support-service`
- **Role**: Customer Support & Knowledge Base
- **Responsibility**:
  - Support Ticket Lifecycle (Create, Assign, Close)
  - Knowledge Base (Articles, Embeddings, Search)
  - AI-Powered Triaging (Auto-assign, suggestions)
  - SLA Monitoring & Audit Logs
- **Maintainers**: Support Engineering Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Stores tickets, KB articles, audit logs.
  - **Redis**: Caching for KB articles and session data.
- **Message Queue**: Apache Kafka.
- **AI Integration**: AI Gateway (Triaging/Bot).
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `tickets`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | Requester |
| `subject` | TEXT | |
| `status` | ENUM | new, open, pending, resolved, closed |
| `priority` | ENUM | low, medium, high, urgent |
| `assigned_to` | UUID | Agent ID |

### `kb_articles`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `title` | TEXT | |
| `content` | TEXT | |
| `tags` | TEXT[] | |
| `embedding` | VECTOR | For semantic search |

### `audit_logs`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `actor_id` | UUID | Who performed action |
| `action` | TEXT | |
| `resource_id` | UUID | Ticket/Article ID |
| `timestamp` | TIMESTAMP | |

## 4. API Specification

### Ticket Management

#### `POST /support/tickets`
Submit a ticket.
- **Body**: `{ "subject", "description", "category" }`

#### `GET /support/tickets/:id`
Get ticket details.

#### `POST /support/tickets/:id/assign`
Assign to agent.

#### `POST /support/tickets/:id/escalate`
Raise priority/tier.

#### `POST /support/tickets/:id/close`
Resolve ticket.

### Knowledge Base

#### `POST /kb/articles`
Create article (Admin).

#### `GET /kb/search`
Search articles.
- **Query**: `q` (keyword/semantic)

#### `GET /kb/articles/:id`
Get article.

### Automation & Tools

#### `POST /support/triage`
AI analysis of content to suggest category/priority.

#### `GET /support/stats`
Support metrics (Response time, volume).

#### `GET /audit/logs`
Compliance audit trail.

## 5. Background Jobs

### Automation
- **SLAMonitor**: Checks for breached SLAs on open tickets.
- **TicketAutoClose**: Closes inactive tickets (30 days).
- **BotConfidenceCalibrator**: Tunes AI response thresholds.

### Maintenance
- **AuditLogArchiver**: Moves old logs to cold storage.
- **AttachmentCleanup**: Deletes orphaned files.
- **KBEmbeddingRefresher**: Updates vector embeddings for search.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `support.tickets` | `TicketCreated` | New request |
| `support.tickets` | `TicketResolved` | User notified |
| `support.tickets` | `SLAWarning` | Time limit approaching |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `AI_GATEWAY_URL`
- `NOTIFICATION_SERVICE_URL`
- `KAFKA_BROKERS`
