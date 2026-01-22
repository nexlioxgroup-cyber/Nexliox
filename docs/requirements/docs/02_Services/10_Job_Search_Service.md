# Job Search & Career Tools Service

The Job Search & Career Tools Service provides job listing, search, and application functionality for the Nexliox platform. It enables users to search for jobs, apply to positions, and set up job alerts. Recruiters can post and manage job listings.

## 1. Service Overview

- **Service Name**: `job-search-service`
- **Role**: Recruitment & Job Discovery
- **Responsibility**:
  - Job Listing Management (Post, Expire)
  - Advanced Job Search (Filters, Location)
  - Application Tracking (Apply, Status)
  - Job Alerts (Notification triggers)
- **Maintainers**: Career Services Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Stores jobs, applications, alerts.
  - **Redis**: Caching for search results.
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `jobs`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `company_id` | UUID | FK |
| `title` | TEXT | |
| `description` | TEXT | |
| `location` | TEXT | |
| `type` | ENUM | full_time, contract, remote |
| `expires_at` | TIMESTAMP | |

### `applications`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `job_id` | UUID | FK |
| `applicant_id` | UUID | FK |
| `resume_url` | TEXT | |
| `status` | ENUM | applied, interviewing, rejected, hired |

### `job_alerts`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `user_id` | UUID | FK |
| `criteria` | JSONB | Filter settings |
| `frequency` | ENUM | daily, weekly |

## 4. API Specification

### Job Listings

#### `GET /jobs`
List all jobs.

#### `POST /jobs/search`
Search with filters.
- **Body**: `{ "keywords", "location", "salaryRange", "experience" }`

#### `GET /jobs/:jobId`
Get job details.

### Applications

#### `POST /jobs/:jobId/apply`
Submit application.
- **Body**: `{ "coverLetter", "resume" }`

#### `GET /applications`
View my applications.

### Job Alerts

#### `POST /alerts`
Create search alert.

#### `GET /alerts`
List my alerts.

## 5. Background Jobs

### Operations
- **Job Alert Dispatcher**: Matches new jobs to alert criteria and sends notifications.
- **Application Status Updater**: Automations for recruitment workflow.
- **Job Posting Expiration**: Sets expired jobs to inactive.
- **Resume Parser**: Extracts keywords from PDF/Docx.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `career.jobs` | `JobPosted` | New opportunity |
| `career.applications` | `ApplicationSubmitted` | User applied |
| `career.applications` | `StatusChanged` | Application update |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `REDIS_URL`
- `NOTIFICATION_SERVICE_URL`
- `KAFKA_BROKERS`
