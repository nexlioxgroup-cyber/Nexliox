# User Settings & Privacy Service

The User Settings & Privacy Service manages user preferences, privacy configurations, connected accounts (OAuth), and Data Subject Requests (DSR). It is the engine behind the "Settings" page and GDPR compliance tools.

## 1. Service Overview

- **Service Name**: `user-settings-service`
- **Role**: Configuration & Compliance
- **Responsibility**:
  - Global Settings (Privacy, Notifications, Ads)
  - OAuth Account Linking/Unlinking
  - DSR Fulfillment (Export, Delete, Correct)
  - Consent Tracking (ToS, Privacy Policy)
- **Maintainers**: Platform Trust Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Settings, DSR Requests, Connected Accounts.
  - **Redis**: Caching.
- **Storage**: S3 (For Data Exports).
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `user_settings`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `privacy` | JSONB | Search/Feed visibility |
| `notifications` | JSONB | Email/Push toggles |
| `ad_prefs` | JSONB | Personalization flags |
| `feature_flags` | JSONB | Experimental features |

### `connected_accounts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | FK |
| `provider` | TEXT | google, facebook, twitter |
| `account_id` | TEXT | External ID |
| `encrypted_token` | TEXT | Access Token |
| `expires_at` | TIMESTAMP | |

### `dsr_requests`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `user_id` | UUID | FK |
| `type` | ENUM | export, delete, correct |
| `status` | ENUM | pending, processing, completed |

## 4. API Specification

### Preferences

#### `GET /settings`
Get all config.

#### `PUT /settings`
Update partial config.

### Connected Accounts

#### `POST /settings/oauth/link`
Add provider.

#### `POST /settings/oauth/unlink`
Remove provider.

### Privacy & DSR

#### `POST /settings/dsr/export`
Request ZIP download.

#### `GET /settings/dsr/export/download`
Get file URL.

#### `POST /settings/dsr/delete`
Delete account (MFA required).

#### `POST /settings/dsr/correct`
Fix data error.

## 5. Background Jobs

### Compliance
- **DSRProcessor**: Orchestrates data gathering/deletion across ALL services via Kafka events. Checks Legal Holds.
- **LegalHoldService**: Blocks deletion if flag exists.

### Security
- **OAuthTokenRotator**: Refreshes external tokens.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `compliance.dsr` | `ExportRequested` | Trigger gathering |
| `compliance.dsr` | `DeletionRequested` | Trigger purge |
| `settings.update` | `PreferencesChanged` | Notify subscribers |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `EXPORT_STORAGE_BUCKET`
- `ENCRYPTION_KEY`
