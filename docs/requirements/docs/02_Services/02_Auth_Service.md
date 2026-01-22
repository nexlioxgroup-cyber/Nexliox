# Auth Service

The Auth Service is the gatekeeper of the Nexliox ecosystem, responsible for centralized authentication, session management, and identity verification. It issues secure tokens (JWT) that allow users to interact with other microservices.

## 1. Service Overview

- **Service Name**: `auth-service`
- **Role**: Identity Provider & Session Manager
- **Responsibility**: 
  - User Registration (Sign-up)
  - Authentication (Login via Phone/Email)
  - MFA / OTP Verification
  - Token Management (Access/Refresh JWTs)
  - Security (Rate limiting, Brute-force protection)
- **Maintainers**: Core Security Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: NestJS
- **Port**: `3001` (Internal)
- **Database**: PostgreSQL (Primary Data Store for Credentials)
- **Cache**: Redis (OTP storage, Session invalidation, Rate limiting)
- **Message Broker**: Kafka (Event emission)
- **External Dependencies**: 
  - Twilio (SMS/OTP)
  - SendGrid (Email)

### Context Diagram
*Auth Service sits between the API Gateway and the database, interacting with the User Profile Service via events.*

## 3. Data Model (PostgreSQL)

> **Note**: This service owns the *credentials*. User profile data (Name, Bio, Avatar) is owned by `user-profile-service`.

### `accounts`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK | Unique Account ID (Root) |
| `phone` | VARCHAR | UNIQUE, INDEX | Normalized request phone number |
| `email` | VARCHAR | UNIQUE, INDEX | Normalized email address |
| `password_hash` | VARCHAR | NOT NULL | Argon2 hash of the password |
| `is_verified` | BOOLEAN | DEFAULT FALSE | Phone/Email verification status |
| `mfa_enabled` | BOOLEAN | DEFAULT FALSE | Is Multi-Factor Auth enabled |
| `created_at` | TIMESTAMP | DEFAULT NOW() | |
| `last_login_at` | TIMESTAMP | | |

### `refresh_tokens`
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | UUID | PK | Token ID |
| `account_id` | UUID | FK -> accounts.id | |
| `token_hash` | VARCHAR | NOT NULL | Hashed refresh token |
| `expires_at` | TIMESTAMP | NOT NULL | |
| `device_id` | VARCHAR | | Client device identifier |
| `is_revoked` | BOOLEAN | DEFAULT FALSE | |

## 4. API Specification

All endpoints are prefixed with `/api/v1/auth`.

### 4.1 Authentication
#### `POST /signup`
Register a new account.
- **Body**: `{ "phone": "+1234567890", "password": "securePass123" }`
- **Response**: `201 Created`
  ```json
  {
    "accountId": "uuid",
    "message": "OTP sent to phone"
  }
  ```

#### `POST /login`
Authenticate with credentials.
- **Body**: `{ "phone": "+1234...", "password": "..." }`
- **Response**: `200 OK`
  ```json
  {
    "accessToken": "jwt_string",
    "refreshToken": "jwt_string",
    "expiresIn": 3600
  }
  ```

#### `POST /otp/request`
Trigger a new OTP for verification or login.
- **Body**: `{ "phone": "+123..." }`

#### `POST /otp/verify`
Verify phone/email ownership.
- **Body**: `{ "phone": "+123...", "code": "123456" }`
- **Response**: `200 OK` -> Returns Auth Tokens if flow is complete.

#### `POST /token/refresh`
Rotate access token.
- **Body**: `{ "refreshToken": "..." }`

#### `GET /sessions`
List active sessions.
- **Response**: `200 OK` `{ "sessions": [{ "device": "iPhone", "ip": "1.2.3.4", "lastActive": "..." }] }`

#### `POST /logout`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "sessionId": "optional_uuid" }`

### 4.2 OAuth & Recovery
#### `GET /oauth/callback`
Handle Provider Redirect.
- **Query**: `provider=google&code=...`

#### `POST /password/reset-request`
Initiate reset flow.
- **Body**: `{ "email": "user@example.com" }`

#### `POST /password/reset`
Complete reset.
- **Body**: `{ "token": "...", "newPassword": "..." }`

### 4.3 Compliance (DSR)
#### `GET /dsr/export`
Export user identity data.
- **Query**: `userId=...`

#### `POST /dsr/delete`
Request Right to be Forgotten.
- **Body**: `{ "userId": "..." }`

#### `POST /dsr/anonymize`
Obfuscate PII.

## 5. Background Jobs

### Security Hygiene
| Job Name | Schedule | Purpose |
| :--- | :--- | :--- |
| `SessionCleanupWorker` | 5m | Remove expired sessions & tokens. |
| `OTPExpirySweeper` | 1m | Delete used/expired OTPs. |
| `FailedLoginSummarizer` | Hourly | Detect brute-force patterns & update blocklists. |
| `KeyRotationReconciler` | Weekly | Rotate JWT signing keys & encryption keys (Vault). |
| `RefreshTokenReconciler` | Daily | Detect orphaned tokens & reuse chains. |

### Data Management
| Job Name | Schedule | Purpose |
| :--- | :--- | :--- |
| `DataRetentionEnforcement` | Daily | Soft-delete -> Hard-delete transition. |
| `DeviceContactDeduper` | Daily | Merge duplicate contacts uploaded by devices. |
| `AuditLogCleanup` | Daily | Rotate logs to cold storage. |

## 6. Event Driven Architecture (Kafka)
- **Response**: `200 OK`

## 5. Event Driven Architecture (Kafka)

### Published Events
Events emitted by this service for others to consume.

| Topic | Event Name | Trigger | Payload Schema |
| :--- | :--- | :--- | :--- |
| `auth.events` | `UserRegistered` | User successfully signs up | `{ accountId, phone, timestamp }` |
| `auth.events` | `UserVerified` | User verifies OTP | `{ accountId, method: 'phone' }` |
| `auth.events` | `LoginSuccess` | User logs in | `{ accountId, deviceId, ip }` |
| `auth.events` | `AccountLocked` | Too many failed attempts | `{ accountId, reason }` |

### Subscribed Events
Events this service listens to.
*None currently. Auth is a foundational producer.*

## 6. Configuration (Environment Variables)

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Service Port | `3001` |
| `DATABASE_URL` | Postgres Connection String | `postgres://user:pass@localhost:5432/auth_db` |
| `REDIS_URL` | Redis Connection String | `redis://localhost:6379` |
| `JWT_SECRET` | Secret for signing Access Tokens | `ChangeMeInProd` |
| `JWT_REFRESH_SECRET` | Secret for signing Refresh Tokens | `ChangeMeInProd` |
| `JWT_EXPIRATION` | Access Token Lifetime | `1h` |
| `TWILIO_SID` | SMS Provider ID | |
| `TWILIO_AUTH_TOKEN` | SMS Provider Token | |

## 7. Error Codes

| Code | Message | HTTP Status |
| :--- | :--- | :--- |
| `AUTH_001` | Invalid credentials | 401 |
| `AUTH_002` | Account already exists | 409 |
| `AUTH_003` | OTP expired or invalid | 400 |
| `AUTH_004` | Refresh token revoked | 401 |
| `AUTH_005` | Rate limit exceeded | 429 |

- **Response**: `{ "message": "Password reset successfully" }`
- **File**: `src/presentation/controllers/AuthController.ts`
- **Dependencies**: UserService, PasswordService, TokenService

### Compliance Endpoints

#### GET /dsr/export
Export user data for Data Subject Rights compliance.
- **Purpose**: Provide users with copies of their personal data as required by GDPR and other privacy regulations.
- **Implementation Details**: Authenticates requests, collects user data from various sources, formats data in standard export formats, and initiates export delivery. Implements audit logging for compliance tracking.
- **Query Parameters**: `userId` (string, required)
- **Response**: `{ "success": true, "data": [{ "service": "string", "data": "object" }], "message": "Data export initiated. You will receive an email when ready." }`
- **File**: `src/presentation/controllers/AuthController.ts`
- **Dependencies**: DSR service integration

#### POST /dsr/delete
Request deletion of user data (Right to be Forgotten).
- **Purpose**: Allow users to request deletion of their personal data as mandated by privacy regulations.
- **Implementation Details**: Validates user identity, initiates data deletion workflows across services, schedules permanent deletion, and provides status updates. Implements soft deletion with retention periods for legal compliance.
- **Request Body**: `{ "userId": "string" }`
- **Response**: `{ "success": true, "message": "Data deletion request submitted. This process may take up to 30 days." }`
- **File**: `src/presentation/controllers/AuthController.ts`
- **Dependencies**: DSR service integration

#### POST /dsr/anonymize
Request anonymization of user data.
- **Purpose**: Anonymize user data while preserving utility for analytics and research.
- **Implementation Details**: Applies advanced anonymization techniques including data obfuscation, generalization, and pseudonymization. Maintains referential integrity while removing personal identifiers.
- **Request Body**: `{ "userId": "string" }`
- **Response**: `{ "success": true, "message": "Data anonymization request submitted." }`
- **File**: `src/presentation/controllers/AuthController.ts`
- **Dependencies**: DSR service integration

### System Endpoints

#### GET /health
Basic health check endpoint.
- **Purpose**: Monitor service availability and basic functionality.
- **Implementation Details**: Performs lightweight checks without heavy dependencies, returns service status and uptime information, and includes database and Redis connectivity status.
- **Response**: `{ "status": "ok", "service": "auth", "timestamp": "date", "uptime": "number", "database": { "status": "string" }, "redis": { "status": "string" } }`
- **File**: `src/bootstrap/server.ts`

#### GET /health/liveness
Liveness probe for Kubernetes.
- **Purpose**: Indicate if the application process is alive.
- **Implementation Details**: Simple endpoint that confirms the application is running without performing extensive checks.
- **Response**: `{ "status": "alive", "service": "auth", "timestamp": "date" }`
- **File**: `src/bootstrap/server.ts`

#### GET /health/readiness
Readiness probe for Kubernetes.
- **Purpose**: Indicate if the application is ready to serve requests.
- **Implementation Details**: Performs comprehensive checks of critical dependencies including database, Redis, and Vault connectivity.
- **Response**: `{ "status": "ready", "service": "auth", "timestamp": "date", "dependencies": { "database": "string", "redis": "string", "vault": "string" } }`
- **File**: `src/bootstrap/server.ts`

#### GET /metrics
Prometheus metrics endpoint.
- **Purpose**: Expose service metrics for monitoring and alerting.
- **Implementation Details**: Provides detailed metrics on request rates, error rates, latency, and business KPIs. Integrates with OpenTelemetry for distributed tracing.
- **Response**: Prometheus-formatted metrics
- **File**: `src/bootstrap/server.ts`
- **Dependencies**: Prometheus client

## Background Jobs

### Session Cleanup Worker
Periodically cleans up expired sessions and refresh tokens.
- **Purpose**: Maintain system performance by removing stale authentication data.
- **Implementation Details**: Runs at regular intervals to identify and delete expired sessions and refresh tokens. Implements efficient database queries to minimize impact on performance.
- **Schedule**: Every 5 minutes
- **File**: `src/background-jobs/SessionCleanupWorker.ts`
- **Dependencies**: AuthService, SessionRepository, RefreshTokenRepository

### OTP Expiry Sweeper
Removes expired OTP requests from the system.
- **Purpose**: Free up database space by removing expired one-time password requests.
- **Implementation Details**: Scans OTP requests table for expired entries and deletes them. Implements batch deletion to handle large volumes efficiently.
- **Schedule**: Every minute
- **File**: `src/background-jobs/OTPExpirySweeper.ts`
- **Dependencies**: AuthService, OTPRequestRepository

### Data Retention Enforcement Job
Enforces data retention policies for compliance.
- **Purpose**: Automatically delete or anonymize data according to regulatory requirements.
- **Implementation Details**: Implements configurable retention periods for different data types, applies appropriate deletion or anonymization techniques, and maintains audit logs of retention actions.
- **Schedule**: Daily
- **File**: `src/background-jobs/DataRetentionEnforcementJob.ts`
- **Dependencies**: DataRetentionAdapter, various repositories

### Failed Login Summarizer
Analyzes failed login attempts for security insights.
- **Purpose**: Detect brute force attacks and suspicious login patterns.
- **Implementation Details**: Aggregates failed login data, identifies attack patterns, generates security alerts, and updates threat intelligence. Implements machine learning algorithms for anomaly detection.
- **Schedule**: Hourly
- **File**: `src/background-jobs/FailedLoginSummarizer.ts`
- **Dependencies**: FailedLoginRepository, SecurityService

### Device Contact Deduper
Identifies and merges duplicate device contacts.
- **Purpose**: Maintain clean device contact data for better user experience.
- **Implementation Details**: Uses fuzzy matching algorithms to identify potential duplicates, applies merging rules to consolidate contact information, and updates user contact lists accordingly.
- **Schedule**: Daily
- **File**: `src/background-jobs/DeviceContactDeduper.ts`
- **Dependencies**: DeviceContactRepository

### Key Rotation Reconciler
Manages cryptographic key rotation for security.
- **Purpose**: Ensure cryptographic keys are rotated regularly to maintain security.
- **Implementation Details**: Tracks key expiration dates, generates new keys, updates key references in data, and retires old keys according to security policies.
- **Schedule**: Weekly
- **File**: `src/background-jobs/KeyRotationReconciler.ts`
- **Dependencies**: CryptoService

### Refresh Token Reconciler
Maintains refresh token integrity and security.
- **Purpose**: Ensure refresh tokens are properly managed and secured.
- **Implementation Details**: Identifies orphaned refresh tokens, validates token chains, and implements security measures such as token rotation and blacklisting.
- **Schedule**: Daily
- **File**: `src/background-jobs/RefreshTokenReconciler.ts`
- **Dependencies**: RefreshTokenRepository

### Audit Log Cleanup Worker
Removes old audit logs according to retention policies.
- **Purpose**: Maintain audit log storage within defined limits while meeting compliance requirements.
- **Implementation Details**: Deletes audit logs older than configured retention period, implements safe deletion with transaction support, and maintains cleanup audit trails.
- **Schedule**: Daily
- **File**: `src/background-jobs/AuditLogCleanupWorker.ts`
- **Dependencies**: AuditLogRepository

## Integrations

### Authentication Providers

#### Phone/SMS Authentication
Native phone number authentication with OTP verification.
- **Purpose**: Primary authentication method for mobile-first platform
- **Features**: Secure password hashing with Argon2, rate limiting, SMS delivery via Twilio
- **File**: Various authentication services
- **Configuration**: Twilio credentials, OTP settings

#### OAuth Providers
Integration with external authentication providers.
- **Supported Providers**: Google, Facebook
- **Purpose**: Allow users to authenticate with existing accounts
- **Features**: OAuth 2.0 implementation, state parameter validation, account linking
- **File**: OAuth provider services
- **Configuration**: Client IDs and secrets for each provider

### Database

#### PostgreSQL
Primary relational database for user data and authentication records.
- **Purpose**: Persistent storage for user accounts, sessions, tokens, and audit logs
- **Features**: ACID transactions, connection pooling, JSON support
- **File**: `src/infrastructure/database/DatabaseConnection.ts`
- **Configuration**: Database connection parameters

### Cache

#### Redis
In-memory cache for rate limiting and session data.
- **Purpose**: Improve performance for rate limiting and temporary data storage
- **Features**: Key-value storage, TTL expiration, atomic operations
- **File**: `src/infrastructure/services/RedisRateLimitService.ts`
- **Configuration**: Redis connection parameters

### Message Queue

#### Apache Kafka
Event streaming for authentication events and audit logging.
- **Purpose**: Enable real-time event processing and system integration
- **Features**: High-throughput message processing, fault tolerance, partitioning
- **File**: EventBus implementation
- **Configuration**: Kafka broker addresses

### Security Services

#### HashiCorp Vault
Secrets management for sensitive configuration data.
- **Purpose**: Secure storage and retrieval of secrets such as API keys and encryption keys
- **Features**: Dynamic secrets, encryption as a service, audit logging
- **File**: `src/config/secrets.ts`
- **Configuration**: Vault address and authentication parameters

#### AI Gateway
Integration with AI services for security analysis.
- **Purpose**: Enhance security with AI-powered threat detection and anomaly analysis
- **Features**: Content moderation, behavioral analysis, fraud detection
- **File**: `src/infrastructure/services/AIGatewayClient.ts`
- **Configuration**: AI Gateway URL and API key

### Observability

#### OpenTelemetry
Distributed tracing and metrics collection.
- **Purpose**: Monitor service performance and troubleshoot issues across service boundaries
- **Features**: Automatic instrumentation, trace context propagation, metric collection
- **File**: Bootstrap telemetry configuration
- **Configuration**: Telemetry collector endpoints

#### Prometheus
Metrics collection and querying.
- **Purpose**: Collect and store time-series metrics for analysis and alerting
- **Features**: Multi-dimensional data model, powerful query language (PromQL)
- **File**: `src/infrastructure/observability/metrics.ts`
- **Endpoint**: `/metrics`

## Utilities

### Password Service
Secure password handling and validation.
- **Purpose**: Ensure strong password security throughout the authentication system
- **Implementation Details**: Uses Argon2 for password hashing, implements password strength validation, and provides secure password comparison
- **File**: `src/infrastructure/services/PasswordServiceImpl.ts`
- **Related Modules**: AuthService, UserController

### Token Service
JWT token generation and validation.
- **Purpose**: Manage authentication tokens for secure session handling
- **Implementation Details**: Generates signed JWT tokens with appropriate claims, validates token signatures and expiration, and manages key rotation
- **File**: `src/infrastructure/services/TokenServiceImpl.ts`
- **Related Modules**: AuthService, AuthController

### OTP Service
One-time password generation and management.
- **Purpose**: Provide secure second-factor authentication
- **Implementation Details**: Generates cryptographically secure OTP codes, manages expiration and validation, and integrates with SMS providers
- **File**: `src/infrastructure/services/OTPServiceImpl.ts`
- **Related Modules**: AuthService, AuthController

### Security Service
Advanced security features and threat detection.
- **Purpose**: Protect against various security threats and attacks
- **Implementation Details**: Implements rate limiting, anomaly detection, account lockout mechanisms, and integration with AI security services
- **File**: `src/infrastructure/services/SecurityServiceImpl.ts`
- **Related Modules**: AuthService, AuthController

### Rate Limit Service
Request rate limiting to prevent abuse.
- **Purpose**: Protect services from denial-of-service attacks and excessive usage
- **Implementation Details**: Implements sliding window rate limiting with Redis backend, configurable limits per endpoint, and IP-based tracking
- **File**: `src/infrastructure/services/RedisRateLimitService.ts`
- **Related Modules**: AuthController, SecurityService

### Crypto Service
Cryptographic operations for data protection.
- **Purpose**: Provide encryption and decryption services for sensitive data
- **Implementation Details**: Uses AES encryption for data at rest, manages encryption keys through Vault, and provides secure key rotation
- **File**: `src/infrastructure/services/AESCryptoService.ts`
- **Related Modules**: Various services requiring data encryption

## Configurable Options

### Environment Variables

#### Service Configuration
- **PORT** - Server port (default: 3000)
- **HOST** - Server host (default: "0.0.0.0")
- **LOG_LEVEL** - Logging level (default: "info")
- **NEXLIOX_AUTH_CORS_ORIGIN** - Allowed CORS origins (comma-separated)

#### Database Configuration
- **DATABASE_URL** - PostgreSQL connection URL
- **DATABASE_POOL_SIZE** - Connection pool size
- **DATABASE_SSL** - Enable SSL for database connections

#### Redis Configuration
- **NEXLIOX_AUTH_REDIS_URL** - Redis connection URL (default: "redis://localhost:6379")
- **NEXLIOX_AUTH_REDIS_PASSWORD_REF** - Reference to Redis password in Vault

#### OAuth Configuration
- **GOOGLE_OAUTH_CLIENT_ID** - Google OAuth client ID
- **NEXLIOX_AUTH_GOOGLE_CLIENT_SECRET_REF** - Reference to Google client secret in Vault
- **FACEBOOK_OAUTH_CLIENT_ID** - Facebook OAuth client ID
- **NEXLIOX_AUTH_FACEBOOK_CLIENT_SECRET_REF** - Reference to Facebook client secret in Vault

#### Security Configuration
- **JWT_PRIVATE_KEY_REF** - Reference to JWT private key in Vault
- **JWT_PUBLIC_KEY_REF** - Reference to JWT public key in Vault
- **ENCRYPTION_KEY_REF** - Reference to encryption key in Vault

#### External Service Configuration
- **TWILIO_ACCOUNT_SID** - Twilio account SID
- **TWILIO_AUTH_TOKEN_REF** - Reference to Twilio auth token in Vault
- **NEXLIOX_AUTH_AI_GATEWAY_URL** - AI Gateway service URL
- **NEXLIOX_AUTH_AI_GATEWAY_API_KEY** - AI Gateway API key

#### Kafka Configuration
- **NEXLIOX_AUTH_KAFKA_BROKERS** - Kafka broker addresses (comma-separated)
- **NEXLIOX_AUTH_KAFKA_USERNAME_REF** - Reference to Kafka username in Vault
- **NEXLIOX_AUTH_KAFKA_PASSWORD_REF** - Reference to Kafka password in Vault

#### Vault Configuration
- **VAULT_ADDR** - HashiCorp Vault address
- **VAULT_TOKEN_REF** - Reference to Vault token in Vault
