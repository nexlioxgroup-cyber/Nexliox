# Events & Scheduling Service

The Events & Scheduling Service manages event creation, scheduling, ticketing, and RSVP functionality for the Nexliox platform. It handles the complete lifecycle of events from creation to completion, including attendee management, ticket issuance, and automated notifications.

## 1. Service Overview

- **Service Name**: `events-scheduling-service`
- **Role**: Event & Ticket Management
- **Responsibility**:
  - Event Lifecycle (Create, Publish, Cancel, Complete)
  - Ticketing System (Issuance, Payment link, Refund)
  - RSVP & Attendance Tracking
  - Automated Reminders
- **Maintainers**: Community Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **Cassandra**: Primary storage for high-volume event/RSVP data.
  - **Redis**: Caching for event lookups.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry, Prometheus, Winston.

## 3. Data Model

### `events`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `organizer_id` | UUID | FK |
| `title` | TEXT | |
| `start_time` | TIMESTAMP | |
| `end_time` | TIMESTAMP | |
| `status` | ENUM | draft, published, cancelled, completed |
| `type` | ENUM | online, in_person |

### `tickets`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `event_id` | UUID | FK |
| `user_id` | UUID | FK |
| `price` | DECIMAL | |
| `status` | ENUM | pending, paid, refunded, cancelled |
| `artifact_url` | TEXT | QR Code/PDF |

### `rsvps`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `event_id` | UUID | FK |
| `user_id` | UUID | FK |
| `status` | ENUM | attending, not_attending, maybe |
| `expires_at` | TIMESTAMP | For unconfirmed holds |

## 4. API Specification

### Event Management

#### `POST /events`
Create a new event.

#### `GET /events/:id`
Get event details.

#### `PATCH /events/:id`
Update event.

#### `DELETE /events/:id`
Delete event.

#### `POST /events/:id/publish`
Make event public.

#### `POST /events/:id/cancel`
Cancel event (Triggers refunds/notifications).

#### `POST /events/:id/complete`
Mark as finished.

### Ticket Management

#### `POST /events/:eventId/tickets`
Issue a ticket intent.

#### `GET /tickets/:id`
Get ticket.

#### `POST /tickets/:id/pay`
Confirm payment.

#### `POST /tickets/:id/refund`
Process refund.

#### `GET /events/:eventId/tickets`
List tickets for event (Organizer).

#### `GET /users/:userId/tickets`
List user's tickets.

### RSVP Management

#### `POST /events/:eventId/rsvp`
RSVP to an event.

#### `POST /rsvps/:id/confirm`
Confirm attendance.

#### `POST /rsvps/:id/cancel`
Withdraw RSVP.

#### `GET /events/:eventId/rsvps`
List attendees.

## 5. Background Jobs

### Operations
- **ExpiredRSVPCleanupJob**: Cancels pending RSVPs past expiration.
- **ReminderDispatchJob**: Sends notifications 1-2h before event.
- **TicketIssuanceJob**: Generates QR/PDF artifacts after payment.
- **ScheduledJobExecutor**: General scheduler for time-based triggers.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `events.lifecycle` | `EventPublished` | Event is live |
| `events.tickets` | `TicketIssued` | User purchased ticket |
| `events.tickets` | `TicketRefunded` | Refund processed |
| `events.rsvp` | `RSVPConfirmed` | User attending |

## 7. Configuration

### Environment Variables
- `PORT`
- `CASSANDRA_HOSTS`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `NOTIFICATION_SERVICE_URL`
- `PAYMENT_SERVICE_URL`
