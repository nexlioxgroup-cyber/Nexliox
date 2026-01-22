# Infrastructure & DevOps

Nexliox is built on a cloud-native, microservices-based infrastructure designed for high availability, auto-scalability, and global low latency.

## Cloud Strategy

- **Provider**: Multi-cloud ready (Primary: AWS, Secondary/DR: Google Cloud).
- **Orchestration**: Kubernetes (EKS/GKE).
- **IaC**: Terraform for provisioning, Helm for application deployment.

## Network Topology

### 1. Edge Layer
- **CDN**: Cloudflare / AWS CloudFront. Handles DDOS protection, SSL termination, and static asset caching.
- **Global Traffic Manager**: Route 53 (Geo-DNS) to route users to the nearest regional cluster.

### 2. API Gateway Layer (Kubernetes Ingress)
- **Technology**: Kong or Nginx Ingress Controller.
- **Functions**:
  - Rate Limiting (per user/IP).
  - Authentication Verification (JWT validation).
  - Request Routing (Path-based routing to Services).
  - Circuit Breaking.

### 3. Service Mesh
- **Technology**: Istio / Linkerd.
- **Functions**: mTLS between services, Observability (Sidecars), Traffic splitting (Canary deployments).

## Compute Layer

### Kubernetes Clusters
- **Node Groups**:
  - **General Purpose**: Web servers, API handlers.
  - **Memory Optimized**: Redis/Cache nodes, Search indexers.
  - **Compute/GPU Optimized**: Video transcoding, AI Inference nodes.
- **Auto-scaling**:
  - **HPA (Horizontal Pod Autoscaler)**: Scales pods based on CPU/RAM metrics.
  - **Cluster Autoscaler**: Adds nodes when cluster is under pressure.

## Data Persistence Layer

| Data Type | Technology | Purpose |
| "---" | "---" | "---" |
| **Relational** | PostgreSQL (Aurora) | User profiles, Payments, Financial ledger. (ACID req) |
| **NoSQL (Column)** | Cassandra / ScyllaDB | Social Graph, Chat History, Activity Logs. (Write intensive) |
| **Document** | MongoDB | User Preferences, Catalog Metadata. |
| **Search** | Elasticsearch | Job Search, Content Discovery. |
| **Vector DB** | Milvus / Pinecone | Semantic Search (Help QA), Recommendation Embeddings, Resume Matching. |
| **Why ClickHouse?** | ClickHouse | Ad Events, Creator Analytics, Audit Logs (OLAP specific). |
| **Cache** | Redis Cluster | Session store, Feed caching, Inventory Locking. |
| **Object Storage** | AWS S3 | Images, Videos, Documents. |

## Event Driven Architecture

- **Message Broker**: Apache Kafka.
- **Topics**: `user.created`, `post.published`, `order.placed`.
- **Consumers**: Microservices subscribe to relevant topics to decouple logic (e.g., Notification Service listens to `order.placed`).

## CI/CD Pipeline

- **Source Control**: GitHub.
- **CI**: GitHub Actions.
  - Linting -> Unit Tests -> Build Docker Image -> Scan Vulnerabilities -> Push to ECR/GCR.
- **CD**: ArgoCD (GitOps).
  - Watches Helm Chart repo -> Syncs state to Kubernetes Cluster.

## Monitoring & Observability

- **Metrics**: Prometheus (Collection) + Grafana (Visualization).
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana) or Fluentd.
- **Tracing**: Jaeger / OpenTelemetry for distributed transaction tracing.
- **Alerting**: PagerDuty integration for critical incidents.
