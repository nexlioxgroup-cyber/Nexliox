# Content Creation Service

The Content Creation Service provides tools and infrastructure for creating, managing, and organizing digital content assets, drafts, and templates within the Nexliox platform. It enables users to store media assets, save works in progress, and utilize reusable templates for consistent content creation.

## 1. Service Overview

- **Service Name**: `content-creation-service`
- **Role**: Content Asset & Draft Management
- **Responsibility**:
  - Digital Asset Management (Upload, Metadata, Licensing)
  - Drafts & Version Control (optimistic locking)
  - Template Management (Public/Private, Usage Tracking)
  - Asset Processing Jobs (Transcoding, Optimization)
- **Maintainers**: Creator Experience Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: NestJS / Fastify
- **Database**:
  - **PostgreSQL**: Metadata for assets, drafts, templates.
  - **Redis**: Caching for frequently accessed templates/drafts.
- **Storage**: Cloud Storage (S3/GCS/Azure Blob) for actual binaries.
- **Message Queue**: Apache Kafka
- **Observability**: OpenTelemetry, Prometheus

## 3. Data Model

### `assets`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `owner_id` | UUID | Creator ID |
| `storage_ref` | TEXT | Path in Cloud Storage |
| `metadata` | JSONB | File size, dimensions, type |
| `license_info` | JSONB | Licensing details |
| `created_at` | TIMESTAMP | |

### `drafts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | Creator ID |
| `spec` | JSONB | Content specification (Body, Media Refs) |
| `version` | INT | For optimistic locking |
| `updated_at` | TIMESTAMP | Last modified |

### `templates`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `owner_id` | UUID | Creator ID |
| `metadata` | JSONB | Template structure |
| `is_public` | BOOLEAN | Available to community |
| `usage_count` | BIGINT | Popularity metric |

### `asset_jobs`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Job ID |
| `type` | TEXT | conversion, optimization |
| `status` | ENUM | pending, processing, completed, failed |
| `progress` | INT | 0-100 |

## 4. API Specification

### Asset Management

#### `POST /assets`
Register a new asset.
- **Body**: `{ "storageRef": "string", "metadata": {}, "licenseInfo": {} }`
- **Response**: Asset metadata.

#### `GET /assets/:id`
Get asset details.

#### `PUT /assets/:id`
Update asset metadata/license.

#### `DELETE /assets/:id`
Remove asset record (does not strictly delete from storage immediately).

### Asset Jobs (Processing)

#### `POST /asset-jobs`
Initiate background processing (e.g., format conversion).
- **Body**: `{ "jobType": "string" }`

#### `GET /asset-jobs/:id`
Check job status and progress.

#### `GET /asset-jobs/pending`
Get pending jobs (Worker/Admin only).

#### `PUT /asset-jobs/:id`
Update job status/progress (Worker only).

### Draft Management

#### `POST /drafts`
Save work in progress.
- **Body**: `{ "userId", "spec": {} }`

#### `GET /drafts/:id`
Retrieve a draft.

#### `GET /drafts/user/:userId`
List all drafts for a user.

#### `PUT /drafts/:id`
Update draft content.
- **Mechanism**: Increments version. Fails if version mismatch (Optimistic Locking).

#### `DELETE /drafts/:id`
Delete a draft.

#### `POST /drafts/cleanup-expired`
Admin trigger to remove stale drafts.

### Template Management

#### `POST /templates`
Create a reusable template.
- **Body**: `{ "metadata": {}, "public": boolean }`

#### `GET /templates/:id`
Get template.

#### `GET /templates/public`
Discovery endpoint for public templates (Popularity sorted).

#### `GET /templates/user/:ownerId`
List user's templates.

#### `PUT /templates/:id`
Update template metadata or visibility.

#### `POST /templates/:id/increment-usage`
Track usage statistics when a template is used.

## 5. Background Jobs

### Asset Processing
- **Format Conversion**: Transcodes uploaded media.
- **Optimization**: Compresses images/assets.
- **Analysis**: Scans for metadata properties.

### Maintenance
- **Draft Cleanup**: Removes drafts older than retention policy.
- **Asset Garbage Collection**: Deletes storage files for removed asset records.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `content.assets` | `AssetCreated` | New asset registered |
| `content.assets` | `AssetProcessed` | Processing job completed |
| `content.templates` | `TemplatePublished` | Template made public |
| `content.templates` | `TemplateUsed` | Template usage incremented |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`, `DATABASE_POOL_SIZE`
- `REDIS_URL`
- `STORAGE_PROVIDER` (aws, gcp, azure)
- `STORAGE_BUCKET`, `STORAGE_REGION`, `STORAGE_ACCESS_KEY_ID`
- `KAFKA_BROKERS`
