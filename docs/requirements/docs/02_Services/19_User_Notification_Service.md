# User Notification Service

The User Notification Service handles all notification-related functionality for the Nexliox platform. It manages multi-channel delivery (Push, Email, SMS), templates, user preferences, and privacy compliance.

## 1. Service Overview

- **Service Name**: `user-notification-service`
- **Role**: Central Notification Gateway
- **Responsibility**:
  - Multi-channel delivery (FCM, APNs, Email, SMS)
  - User Preferences (Do Not Disturb, Opt-outs)
  - Templating & Localization
  - Rate Limiting & Deduplication
- **Maintainers**: Platform Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **Cassandra**: High-volume notification history.
  - **Redis**: Caching preferences/templates.
- **Message Queue**: Apache Kafka.
- **External Providers**: Firebase (FCM), APNs, Email Gateway (SES/SendGrid), Twilio.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `notifications`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | Recipient |
| `type` | ENUM | push, email, sms |
| `status` | ENUM | pending, sent, failed, read |
| `priority` | INT | 0-10 |
| `scheduled_at` | TIMESTAMP | |

### `notification_preferences`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `push_enabled` | BOOLEAN | |
| `email_enabled` | BOOLEAN | |
| `dnd_windows` | JSONB | e.g., 22:00-08:00 |

### `notification_templates`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `name` | TEXT | |
| `content` | TEXT | Mustache/Handlebars |

## 4. API Specification

### Delivery

#### `POST /notifications`
Trigger notification (Internal/Admin).
- **Body**: `{ userId, type, content, priority }`

#### `GET /notifications`
List my notifications.

#### `PUT /notifications/:id/read`
Mark as read.

### Preferences

#### `GET /notifications/preferences`
Get settings.

#### `PUT /notifications/preferences`
Update DND/channels.

### Templates

#### `POST /notifications/templates`
Create template (Admin).

#### `POST /notifications/templates/send`
Send using template.

### Compliance (DSR)

#### `POST /dsr/request`
Export/Delete notification data.

## 5. Background Jobs

### Delivery Pipeline
- **ProcessScheduledNotificationsJob**: Picks up future-dated items.
- **NotificationRetryJob**: Exponential backoff for failed sends.
- **DigestService**: Aggregates low-priority items into summaries.

### Maintenance
- **NotificationCleanupJob**: Prunes history based on retention.
- **NotificationArchivingJob**: Cold storage for compliance.
- **PreferenceMigrationJob**: Schema updates for settings.

## 6. Events & Messaging (Kafka)

### Consumed Events
| Topic | Source | Action |
| :--- | :--- | :--- |
| `*.notification` | *All Services* | Trigger send |

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `notify.delivery` | `Sent` | Delivery success |
| `notify.delivery` | `Failed` | Delivery error |

## 7. Configuration

### Environment Variables
- `CASSANDRA_CONTACT_POINTS`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `FCM_SERVER_KEY`
- `APNS_CERT_PATH`
- `EMAIL_PROVIDER_KEY`
