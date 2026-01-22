# E-Commerce Service

The E-Commerce Service manages the complete online shopping experience for the Nexliox platform, including product catalogs, order processing, seller management, and dispute resolution. It handles the full lifecycle of e-commerce transactions from product listing to order fulfillment and post-purchase support.

## 1. Service Overview

- **Service Name**: `e-commerce-service`
- **Role**: Marketplace & Order Fulfillment
- **Responsibility**:
  - Product Catalog & Inventory Management
  - Order Processing & Lifecycle (Checkout -> Delivery)
  - Seller Onboarding & KYC
  - Dispute Resolution & Refunds
  - Fraud Detection Integration
- **Maintainers**: Commerce Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Transactional storage for Orders, Products, Disputes.
- **Message Queue**: Apache Kafka (Events & Async Processing).
- **Observability**: OpenTelemetry, Prometheus, Winston (Logging).

## 3. Data Model

### `products`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `seller_id` | UUID | FK |
| `title` | TEXT | |
| `price` | DECIMAL | |
| `inventory_count` | INT | Stock level |
| `status` | ENUM | active, draft, out_of_stock |

### `orders`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `buyer_id` | UUID | FK |
| `total_amount` | DECIMAL | |
| `status` | ENUM | placed, confirmed, shipped, delivered, cancelled, refunded |
| `created_at` | TIMESTAMP | |

### `sellers`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK |
| `rating` | DECIMAL | Aggregate rating |
| `kyc_level` | INT | Verification tier |
| `status` | ENUM | active, suspended |

### `disputes`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `order_id` | UUID | FK |
| `reason` | TEXT | |
| `status` | ENUM | open, resolved_refund, resolved_dismissed |

## 4. API Specification

### Product Management

#### `POST /catalog/products`
Create a listing.
- **Body**: `{ "title", "price", "inventory", "description" }`

#### `GET /catalog/products/:id`
Get product details.

#### `PATCH /catalog/products/:id`
Update inventory or details.

#### `DELETE /catalog/products/:id`
Remove listing.

#### `GET /catalog/search`
Search products.
- **Query**: `q` (keyword)

### Order Processing

#### `POST /orders/checkout`
Initialize order.
- **Body**: `{ "items": [{ "productId", "reqQty" }] }`
- **Logic**: Reserves inventory.

#### `POST /orders/:id/confirm`
Finalize after payment success.

#### `POST /orders/:id/cancel`
Cancel order (releases inventory).

#### `POST /orders/:id/ship`
Update status to Shipped.

#### `POST /orders/:id/deliver`
Mark delivered.

#### `GET /orders/user/:userId`
Buyer's order history.

### Seller Operations

#### `POST /sellers`
Register as a seller.

#### `GET /sellers/:id`
Seller profile.

#### `POST /sellers/:id/kyc`
Submit/Update KYC docs.

#### `POST /sellers/:id/rating`
Update rating (Internal).

### Dispute Resolution

#### `POST /orders/:orderId/dispute`
Open a dispute.
- **Body**: `{ "reason": "Item damaged" }`

#### `POST /disputes/:id/resolve`
Admin/Seller resolution action.

#### `GET /disputes/unresolved`
Admin queue.

## 5. Background Jobs

### Transactional Integrity
- **FraudDetectionJob**: AI scoring of new orders. Flags suspicious patterns.
- **InventoryCleanupJob**: Releases locks for abandoned checkouts.
- **OrderReconciliationJob**: Cancels 'placed' orders older than 24h without payment.
- **LedgerCompactionJob**: Archives old ledger entries for performance.
- **RefundProcessingJob**: Async communication with Gateways for approved refunds.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `commerce.orders` | `OrderCreated` | Checkout started |
| `commerce.orders` | `OrderConfirmed` | Paid & Validated |
| `commerce.orders` | `OrderShipped` | Fulfillment update |
| `commerce.disputes` | `DisputeOpened` | User support trigger |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `PAYMENT_SERVICE_URL`
- `NOTIFICATION_SERVICE_URL`
- `KAFKA_BROKERS`
- `JWT_SECRET`
