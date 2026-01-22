# Payments Orchestration Service

The Payments Orchestration Service manages payment processing, ledger accounting, refunds, and payouts for the Nexliox platform. It ensures secure transaction handling, maintains double-entry ledger integrity, and manages disputes.

## 1. Service Overview

- **Service Name**: `payments-service`
- **Role**: Financial Transaction Orchestration
- **Responsibility**:
  - Payment Processing (Intents, Capture, Refunds)
  - Payout Management (Creators, Refund processing)
  - Ledger Accounting (Double-entry)
  - Dispute Resolution
- **Maintainers**: Fintech Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Ledger, Payouts, Intents.
  - **ClickHouse**: Financial Analytics.
- **External Integration**: Stripe (Payment Gateway).
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry.

## 3. Data Model

### `payment_intents`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `payer_id` | UUID | FK |
| `amount` | DECIMAL | |
| `currency` | CHAR(3) | |
| `status` | ENUM | requires_payment_method, succeeded, cancelled |
| `gateway_ref` | TEXT | Stripe ID |

### `ledger_entries`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `account_id` | UUID | User/System Account |
| `debit` | DECIMAL | |
| `credit` | DECIMAL | |
| `reference_id` | UUID | Payment/Payout ID |

### `payouts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `recipient_id` | UUID | FK |
| `amount` | DECIMAL | |
| `status` | ENUM | scheduled, processing, paid, failed |

### `disputes`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `payment_id` | UUID | FK |
| `reason` | TEXT | |
| `status` | ENUM | open, lost, won |

## 4. API Specification

### Payment Processing

#### `POST /payments/intent`
Create payment intent (Client Secret).

#### `POST /payments/capture`
Finalize transaction (Server-side).

#### `POST /payments/refund`
Issue refund.

### Payouts

#### `POST /payouts/initiate`
Start withdrawal process.

#### `GET /payouts/user/:userId`
History.

### Ledger

#### `GET /ledger`
Get account movement.

#### `POST /ledger/reconcile`
Trigger manual reconciliation.

### Disputes

#### `POST /disputes`
Challenge a transaction.

#### `POST /disputes/:id/resolve`
Admin resolution.

## 5. Background Jobs

### Financial Integrity
- **LedgerReconciliationJob**: Syncs internal ledger with Gateway (Stripe).
- **EscrowAutoReleaseJob**: Releases held funds after conditions met.
- **LedgerIntegrityCheckJob**: Validates Balance = Debit - Credit = 0.

### Operations
- **DisputeResolutionWorker**: Automates evidence submission.
- **AnalyticsExporter**: Syncs data to ClickHouse.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `finance.payments` | `PaymentSucceeded` | Transaction complete |
| `finance.payments` | `PaymentFailed` | Error/Decline |
| `finance.payouts` | `PayoutCompleted` | Funds transferred |
| `finance.disputes` | `DisputeOpened` | Chargeback initiated |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `STRIPE_SECRET_KEY`
- `KAFKA_BROKERS`
- `CLICKHOUSE_HOST`
- `NOTIFICATION_SERVICE_URL`
