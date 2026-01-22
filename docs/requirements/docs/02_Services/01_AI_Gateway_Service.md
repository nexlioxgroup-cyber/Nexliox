# AI Gateway Service

The AI Gateway Service acts as the centralized proxy and orchestration layer for all LLM (Large Language Model) interactions. It handles prompt engineering, rate limiting, cost tracking, and PII redaction before requests hit external providers (OpenAI, Anthropic).

## 1. Service Overview

- **Service Name**: `ai-gateway-service`
- **Role**: Intelligent Proxy
- **Responsibility**: 
  - Token Usage Tracking & Quota Management
  - PII Redaction (stripping phones/emails before sending)
  - Circuit Breaking (Failover from GPT-4 to Claude if down)
  - Smart Caching (Semantically similar queries)
- **Maintainers**: AI Engineering Team

## 2. Infrastructure & Architecture

- **Language**: Python (FastAPI) or Go
- **Framework**: LangChain / LangGraph integration
- **Port**: `3001` (Internal)
- **Database**: 
  - **ClickHouse**: Usage logs & Cost analytics
  - **Redis**: Semantic Cache
- **External Dependencies**: 
  - OpenAI API
  - Anthropic API
  - HuggingFace Inference Endpoints

## 3. Data Model (ClickHouse)

### `request_logs`
| Column | Type | Description |
| :--- | :--- | :--- |
| `request_id` | UUID | |
| `service` | String | Origin (e.g., `content-service`) |
| `model` | String | Used model (e.g., `gpt-4o`) |
| `prompt_tokens` | UInt32 | |
| `completion_tokens` | UInt32 | |
| `cost_usd` | Float64 | Calculated cost |
| `latency_ms` | UInt32 | |
| `cached` | Boolean | Was it a cache hit? |

## 4. API Specification

All endpoints are prefixed with `/api/v1/ai`.

### 4.1 Inference
#### `POST /chat/completions`
Standard Chat API (OpenAI compatible).
- **Body**: `{ "model": "smart-router", "messages": [...] }`
- **Response**: `200 OK` (Streamed or JSON)

#### `POST /chatbot/query`
Process natural language queries with context.
- **Body**: `{ "query": "...", "context": {...} }`
- **Response**: `200 OK` `{ "response": "..." }`

#### `POST /moderate`
Check content for safety violations.
- **Body**: `{ "text": "..." }`
- **Response**: `200 OK` `{ "flagged": false, "categories": {} }`

#### `POST /moderate/batch`
Batch moderation for high throughput.
- **Body**: `{ "contents": ["...", "..."] }`
- **Response**: `200 OK` `{ "results": [...] }`

#### `POST /rank`
Re-rank search results contextually.
- **Body**: `{ "candidates": [...], "context": ... }`
- **Response**: `200 OK` `{ "rankedList": [...] }`

#### `POST /classify`
Categorize text into predefined classes.
- **Body**: `{ "text": "...", "examples": [...] }`
- **Response**: `200 OK` `{ "classification": "tech", "confidence": 0.9 }`

### 4.2 Utility
#### `POST /embed`
Generate vector embeddings.
- **Body**: `{ "text": "..." }`
- **Response**: `200 OK` `{ "vector": [0.1, ...] }`

#### `POST /embed/batch`
Batch embedding generation.
- **Body**: `{ "texts": ["..."] }`
- **Response**: `200 OK` `{ "vectors": [...] }`

#### `POST /caption`
Generate captions for media.
- **Body**: `{ "mediaRef": "s3://..." }`
- **Response**: `200 OK` `{ "captions": ["..."] }`

#### `POST /summarize`
Summarize long text.
- **Body**: `{ "text": "..." }`
- **Response**: `200 OK` `{ "summary": "..." }`

### 4.3 Model Management
#### `POST /models`
Register new AI model.
- **Body**: `{ "provider": "openai", "modelName": "gpt-5", "version": "v1" }`

#### `GET /models`
List available models.
- **Response**: `200 OK` `[{ "id": "gpt-4", "latencyClass": "real-time" }]`

#### `GET /models/:id/drift`
Detect model performance drift.
- **Response**: `200 OK` `{ "driftScore": 0.15 }`

### 4.4 Compliance
#### `GET /compliance/dsr/export`
Export AI interaction history for a user.
- **Query**: `userId=...`

#### `POST /compliance/dsr/delete`
Delete user data from logs and fine-tuning datasets.

#### `POST /compliance/dsr/anonymize`
Mask PII in retained logs.

## 5. Background Jobs

### Model Health & Cost
| Job Name | Schedule | Purpose |
| :--- | :--- | :--- |
| `AuditLogCleanup` | Daily | Remove logs > 90 days. |
| `DSRExportCleanup` | Hourly | Remove temp export files. |
| `ModelDriftDetection` | Hourly | Analyze prediction distribution changes. |
| `CostAggregation` | Daily | Aggregate usage data for finance reporting. |
| `ModelHealthCheck` | 30m | Disable models with > 10% error rate. |

## 6. Circuit Breaker Policy
- **Threshold**: 50% Failure Rate over 10s.
- **Fallback**: 
  - Primary: `gpt-4o`
  - Secondary: `claude-3.5-sonnet`
  - Tertiary: `llama-3-70b` (Hosted)

## 7. Configuration

| Variable | Description |
| :--- | :--- |
| `PORT` | `3001` |
| `OPENAI_API_KEY` | Secret |
| `ANTHROPIC_API_KEY` | Secret |
| `COHERE_API_KEY` | Embeddings |
| `PINECONE_API_KEY` | Vector DB |
| `REDIS_URL` | Cache |
| `COST_LIMIT_DAILY` | Safety kill-switch (e.g., $500) |

## 7. Testing Strategy
- **Mocking**: Never hit real APIs in unit tests. Use `responses` or `vcrpy`.
- **Latency Test**: Ensure Gateway adds < 50ms overhead.
Register a new AI model in the system.
- **Purpose**: Add new AI models to the platform for use by services.
- **Implementation Details**: Validates model specifications and registers with feature flag service for controlled rollout.
- **Request Body**: `{ "provider": "string", "modelName": "string", "version": "string" }`
- **File**: `src/presentation/controllers/ModelController.ts`
- **Dependencies**: ModelService, FeatureFlagService

#### GET /models/:id
Retrieve detailed information about a specific AI model.
- **Purpose**: Get comprehensive information about a registered model including performance metrics.
- **Implementation Details**: Returns model metadata, health status, and usage statistics.
- **File**: `src/presentation/controllers/ModelController.ts`
- **Dependencies**: ModelService

#### GET /models
List all registered AI models.
- **Purpose**: Provide an overview of all available AI models in the system.
- **Implementation Details**: Supports filtering and pagination for large model catalogs.
- **File**: `src/presentation/controllers/ModelController.ts`
- **Dependencies**: ModelService

#### PUT /models/:id/drift
Update model drift score for monitoring purposes.
- **Purpose**: Track model performance degradation over time.
- **Implementation Details**: Updates statistical measures of model drift to trigger retraining alerts.
- **Request Body**: `{ "driftScore": number }`
- **File**: `src/presentation/controllers/ModelController.ts`
- **Dependencies**: ModelService

#### GET /models/:id/drift
Detect model drift based on statistical analysis.
- **Purpose**: Automatically identify when models need retraining or replacement.
- **Implementation Details**: Compares current performance against baseline metrics with configurable thresholds.
- **Query Parameters**: `threshold` (optional, default: 0.2)
- **File**: `src/presentation/controllers/ModelController.ts`
- **Dependencies**: ModelService

### Compliance Endpoints

#### GET /compliance/dsr/export
Export user data for Data Subject Rights (DSR) compliance requests.
- **Purpose**: Fulfill GDPR, CCPA, and other privacy regulation requirements for data portability.
- **Implementation Details**: Generates structured data exports in standard formats. Implements audit logging for compliance tracking.
- **Query Parameters**: `userId` (required)
- **File**: `src/presentation/controllers/ComplianceController.ts`
- **Dependencies**: DsrComplianceService

#### POST /compliance/dsr/delete
Permanently delete user data for right to erasure requests.
- **Purpose**: Comply with data deletion requests under privacy regulations.
- **Implementation Details**: Implements secure data deletion across all storage systems. Maintains deletion audit logs.
- **Request Body**: `{ "userId": "string" }`
- **File**: `src/presentation/controllers/ComplianceController.ts`
- **Dependencies**: DsrComplianceService

#### POST /compliance/dsr/anonymize
Anonymize user data to preserve utility while removing personal identifiers.
- **Purpose**: Retain data for analytics and research while protecting user privacy.
- **Implementation Details**: Applies advanced anonymization techniques including differential privacy where appropriate.
- **Request Body**: `{ "userId": "string" }`
- **File**: `src/presentation/controllers/ComplianceController.ts`
- **Dependencies**: DsrComplianceService

#### GET /compliance/dsr/exists
Check if user data exists in the system.
- **Purpose**: Verify data presence for compliance audits and user inquiries.
- **Implementation Details**: Performs efficient existence checks without exposing actual data.
- **Query Parameters**: `userId` (required)
- **File**: `src/presentation/controllers/ComplianceController.ts`
- **Dependencies**: DsrComplianceService

### System Endpoints

#### GET /health
Health check endpoint for monitoring service availability.
- **Purpose**: Enable infrastructure monitoring and automated failover.
- **Implementation Details**: Performs basic service checks without heavy dependencies.
- **File**: `src/bootstrap/server.ts`

#### GET /
Service information endpoint.
- **Purpose**: Provide basic service identification and status information.
- **Implementation Details**: Returns service name, version, and brief description.
- **File**: `src/bootstrap/server.ts`

#### GET /metrics
Prometheus/OpenTelemetry metrics endpoint for observability.
- **Purpose**: Expose service metrics for monitoring, alerting, and performance analysis.
- **Implementation Details**: Provides detailed metrics on request latency, error rates, resource usage, and business KPIs.
- **File**: `src/bootstrap/server.ts`
- **Dependencies**: Prometheus client

## Background Jobs

### Audit Log Cleanup Job
Periodically cleans up old audit logs based on retention policy (default 90 days).
- **Purpose**: Maintain system performance by controlling log volume while meeting compliance requirements.
- **Implementation Details**: Runs daily to remove audit entries older than configured retention period. Implements safe deletion with transaction rollback capability.
- **Schedule**: Every 24 hours
- **Retention**: 90 days (configurable)
- **File**: `src/background-jobs/AuditLogCleanupJob.ts`
- **Dependencies**: AuditLogRepository

### DSR Export Cleanup Job
Cleans up expired DSR (Data Subject Rights) export requests.
- **Purpose**: Manage storage resources by removing temporary export files after expiration.
- **Implementation Details**: Identifies and removes export files that have exceeded their TTL (Time To Live). Maintains cleanup audit logs.
- **Schedule**: Every hour
- **File**: `src/background-jobs/DsrExportCleanupJob.ts`
- **Dependencies**: DsrExportRequestRepository

### Model Drift Detection Job
Detects model drift for registered AI models.
- **Purpose**: Identify performance degradation in AI models that may require retraining.
- **Implementation Details**: Analyzes prediction accuracy trends and statistical distributions. Triggers alerts when drift exceeds thresholds.
- **Schedule**: On startup (demo), would run periodically in production
- **File**: `src/background-jobs/ModelDriftDetectionJob.ts`
- **Dependencies**: ModelVersionRepository

### Cost Aggregation Job
Aggregates and tracks AI model usage costs.
- **Purpose**: Monitor and control AI spending across the platform.
- **Implementation Details**: Collects usage data from various sources and calculates cost allocations. Generates cost reports for budgeting.
- **Schedule**: On startup (demo), would run periodically in production
- **File**: `src/background-jobs/CostAggregationJob.ts`
- **Dependencies**: ModelCostRepository

### Model Health Check Job
Monitors AI model health and disables models with high error rates.
- **Purpose**: Ensure service reliability by automatically disabling problematic models.
- **Implementation Details**: Tracks success/failure rates and response times. Implements circuit breaker pattern for unhealthy models.
- **Schedule**: Every 30 minutes
- **Thresholds**: 10% error rate, minimum 50 requests
- **File**: `src/background-jobs/ModelHealthCheckJob.ts`
- **Dependencies**: ModelHealthService, ModelVersionRepository

## Integrations

### AI Providers

#### OpenAI
Used for content moderation, text generation, and embeddings.
- **Services Used**: Moderation API, GPT models, Embedding models
- **Authentication**: API key authentication
- **Resilience**: Circuit breaker protection, automatic retries
- **File**: `src/application/services/AiService.ts`
- **Configuration**: OPENAI_API_KEY environment variable

#### Anthropic
Used for chatbot and advanced text generation.
- **Services Used**: Claude models for conversational AI
- **Authentication**: API key authentication
- **Resilience**: Circuit breaker protection, automatic retries
- **File**: `src/application/services/AiService.ts`
- **Configuration**: ANTHROPIC_API_KEY environment variable

#### Cohere
Used for embeddings and specialized text processing.
- **Services Used**: Embedding models, classification models
- **Authentication**: API key authentication
- **Resilience**: Circuit breaker protection, automatic retries
- **File**: `src/application/services/AiService.ts`
- **Configuration**: COHERE_API_KEY environment variable

### Vector Databases

#### Pinecone
Vector similarity search and storage for semantic applications.
- **Purpose**: Store and search high-dimensional vector embeddings
- **Features**: Real-time similarity search, scalable vector storage
- **File**: Various (through embedding services)
- **Configuration**: PINECONE_API_KEY, PINECONE_ENVIRONMENT, PINECONE_INDEX environment variables

#### Weaviate
Vector database for semantic search with graph capabilities.
- **Purpose**: Enhanced semantic search with relationship modeling
- **Features**: GraphQL API, schema management, hybrid search
- **File**: Various (through embedding services)
- **Configuration**: WEAVIATE_HOST, WEAVIATE_SCHEME environment variables

### Message Queue

#### Apache Kafka
Event streaming and messaging for distributed processing.
- **Purpose**: Enable asynchronous communication between services
- **Features**: High-throughput message processing, fault tolerance
- **File**: Various infrastructure components
- **Configuration**: KAFKA_BROKERS environment variable

### Database

#### PostgreSQL
Primary relational database for structured data persistence.
- **Purpose**: Store application data, user information, and metadata
- **Features**: ACID transactions, advanced indexing, JSON support
- **File**: `src/infrastructure/db/DatabaseConnection.ts`
- **Configuration**: POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DATABASE, POSTGRES_USER, POSTGRES_PASSWORD environment variables

### Cache

#### Redis
In-memory caching for performance optimization.
- **Purpose**: Reduce database load and improve response times
- **Features**: Key-value storage, pub/sub messaging, TTL expiration
- **File**: `src/infrastructure/cache/CacheService.ts`
- **Configuration**: REDIS_HOST, REDIS_PORT environment variables

### Observability

#### OpenTelemetry
Distributed tracing and metrics collection for system monitoring.
- **Purpose**: Track requests across service boundaries and collect performance metrics
- **Features**: Automatic instrumentation, trace context propagation
- **File**: `src/bootstrap/telemetry.ts`
- **Configuration**: Auto-instrumentation

#### Prometheus
Metrics collection and querying for monitoring and alerting.
- **Purpose**: Collect and store time-series metrics for analysis
- **Features**: Multi-dimensional data model, powerful query language (PromQL)
- **File**: `src/infrastructure/observability/metrics.ts`
- **Endpoint**: `/metrics`

## Utilities

### Circuit Breaker
Prevents cascading failures by temporarily stopping requests to failing services.
- **Purpose**: Improve system resilience and prevent overload of failing dependencies
- **Implementation Details**: Implements state machine with CLOSED, OPEN, HALF_OPEN states. Configurable failure thresholds and timeouts.
- **File**: `src/infrastructure/resilience/CircuitBreakerManager.ts`
- **Related Modules**: AiService

### Async Queue Processor
Processes asynchronous tasks in a controlled queue.
- **Purpose**: Handle background operations without blocking main request threads
- **Implementation Details**: Thread-safe queue with configurable worker pools. Implements retry mechanisms and dead letter queues.
- **File**: `src/infrastructure/async/AsyncQueueProcessor.ts`
- **Related Modules**: AiService (cost tracking)

### Compression Middleware
Compresses HTTP responses for better performance.
- **Purpose**: Reduce bandwidth usage and improve response times
- **Implementation Details**: Supports gzip and deflate compression algorithms. Automatically selects optimal compression based on client capabilities.
- **File**: `src/infrastructure/middleware/CompressionMiddleware.ts`
- **Related Modules**: Server bootstrap

### Cache Middleware
Caches static content for improved response times.
- **Purpose**: Serve frequently requested static content without backend processing
- **Implementation Details**: Implements HTTP caching headers (ETag, Last-Modified). Supports cache invalidation strategies.
- **File**: `src/infrastructure/middleware/CacheMiddleware.ts`
- **Related Modules**: Server bootstrap

### Feature Flag Service
Manages feature toggles for controlled rollouts.
- **Purpose**: Enable/disable features dynamically without code changes
- **Implementation Details**: Supports percentage-based rollouts, user targeting, and gradual feature deployment.
- **File**: `src/application/services/FeatureFlagService.ts`
- **Related Modules**: ModelService, AiService

### Error Handler
Standardized error handling across the service.
- **Purpose**: Consistent error responses and proper error categorization
- **Implementation Details**: Implements error classification, structured error responses, and error logging.
- **File**: `src/error-handler.ts`
- **Related Modules**: All controllers and services

## Configurable Options

### Environment Variables

#### Service Configuration
- **PORT** - Server port (default: 3000)
- **HOST** - Server host (default: "0.0.0.0")
- **LOG_LEVEL** - Logging level (default: "info")

#### AI Provider Keys
- **OPENAI_API_KEY** - OpenAI API key for AI services
- **ANTHROPIC_API_KEY** - Anthropic API key for AI services
- **COHERE_API_KEY** - Cohere API key for AI services

#### Vector Database Configuration
- **PINECONE_API_KEY** - Pinecone vector database API key
- **PINECONE_ENVIRONMENT** - Pinecone environment
- **PINECONE_INDEX** - Pinecone index name
- **WEAVIATE_HOST** - Weaviate database host (default: "localhost:8080")
- **WEAVIATE_SCHEME** - Weaviate connection scheme (default: "http")

#### Messaging Configuration
- **KAFKA_BROKERS** - Kafka broker addresses (default: "localhost:9092")

#### Database Configuration
- **POSTGRES_HOST** - PostgreSQL database host (default: "localhost")
- **POSTGRES_PORT** - PostgreSQL database port (default: 5432)
- **POSTGRES_DATABASE** - PostgreSQL database name (default: "ai_gateway")
- **POSTGRES_USER** - PostgreSQL database user (default: "postgres")
- **POSTGRES_PASSWORD** - PostgreSQL database password (default: "postgres")

#### Cache Configuration
- **REDIS_HOST** - Redis cache host (default: "localhost")
- **REDIS_PORT** - Redis cache port (default: 6379)
