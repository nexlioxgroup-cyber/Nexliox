# User Profile Service

The User Profile Service manages user identities, profiles, KYC verification, and payout configurations. It serves as the central directory for user information and verification status.

## 1. Service Overview

- **Service Name**: `user-profile-service`
- **Role**: Identity & Profile Management
- **Responsibility**:
  - Profile CRUD (Bio, Avatar, Handle)
  - KYC/Identity Verification
  - Social Graph Maintenance (Follow/Block implementation logic)
  - Payout Accounts (Bank info for creators)
  - GDPR/DSR Exports
- **Maintainers**: Identity Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Primary storage.
  - **Redis**: Profile caching.
- **Message Queue**: Apache Kafka.
- **Integrations**: KYC Providers (Jumio/Trulioo/Onfido).
- **Observability**: OpenTelemetry.

## 3. Data Model

### `profiles`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | Auth ID |
| `handle` | VARCHAR | Unique |
| `privacy_flags` | JSONB | Visibility settings |
| `metrics_snapshot` | JSONB | Followers/Following count |

### `kyc_requests`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `provider_id` | TEXT | Jumio/Onfido |
| `level` | ENUM | 1, 2, 3 |
| `status` | ENUM | verified, rejected |

### `payout_accounts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `data_ref` | TEXT | Encrypted storage ref |
| `type` | ENUM | bank, paypal, stripe |

## 4. API Specification

### Profile Management

#### `GET /profiles/:id`
Get profile.

#### `PATCH /profiles/:id`
Update bio/avatar.

#### `GET /profiles/resolve`
Lookup by handle. `?handle=...`

#### `GET /profiles/search`
Find users.

### Verification (KYC)

#### `POST /profiles/:id/kyc`
Submit docs.

#### `GET /profiles/:id/verification`
Check status.

### Social Actions

#### `POST /profiles/:id/follow`
Follow.

#### `POST /profiles/:id/block`
Block.

#### `GET /profiles/:id/followers`
List followers.

### Payouts

#### `POST /profiles/:id/payouts`
Add bank account (Encrypted).

#### `GET /profiles/:id/payouts`
List accounts.

## 5. Background Jobs

### Verification
- **KYCStatusPoller**: Checks provider APIs for document results.

### Maintenance
- **ProfileMetricsSnapshotter**: Updates cached counts (Followers, Reputation).
- **ProfileCacheInvalidator**: Ensures Redis freshness.
- **AuditLogCompactor**: Manages compliance logs.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `identity.kyc` | `VerificationVerified` | User approved |
| `identity.profile` | `ProfileUpdated` | Info changed |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `KYC_PROVIDER_API_KEY`
- `ENCRYPTION_KEY`
