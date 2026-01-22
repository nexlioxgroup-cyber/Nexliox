# Knowledge & Q/A Service

The Knowledge & Q/A Service provides a community-driven question and answer platform for the Nexliox platform. Users can ask questions, provide answers, vote on content, and earn reputation points. The service includes AI-powered features for generating suggested answers and summaries.

## 1. Service Overview

- **Service Name**: `knowledge-qa-service`
- **Role**: Q&A Community Platform
- **Responsibility**:
  - Q&A Content Management (Questions, Answers, Comments)
  - Topic/Tag Management
  - Reputation & Gamification
  - AI Answer Suggestions & Summarization
- **Maintainers**: Knowledge Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js)
- **Framework**: Fastify
- **Database**:
  - **PostgreSQL**: Primary transactional storage.
  - **ClickHouse**: Analytics for reputation/engagement tracking.
  - **Redis**: Caching.
- **AI Integration**: OpenAI (Suggestions).
- **Message Queue**: Apache Kafka.
- **Observability**: OpenTelemetry, Prometheus.

## 3. Data Model

### `questions`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `author_id` | UUID | FK |
| `title` | TEXT | |
| `body` | TEXT | |
| `topics` | UUID[] | Tags |
| `status` | ENUM | open, closed, solved |

### `answers`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `question_id` | UUID | FK |
| `author_id` | UUID | FK |
| `is_accepted` | BOOLEAN | Solves the question |
| `votes` | INT | Net score |

### `topics`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Primary Key |
| `name` | TEXT | |
| `slug` | TEXT | |

### `reputation_scores`
| Column | Type | Description |
| :--- | :--- | :--- |
| `user_id` | UUID | PK |
| `score` | INT | Total reputation |

## 4. API Specification

### Questions

#### `POST /qa/questions`
Ask a question.

#### `GET /qa/questions`
Search/List questions.

#### `GET /qa/questions/:id`
Get question with answers.

#### `GET /qa/:id/summary`
AI-generated summary of answers.

### Answers

#### `POST /qa/questions/:questionId/answers`
Submit answer.

#### `POST /qa/answers/:id/vote`
Upvote/Downvote.

#### `POST /qa/answers/:id/accept`
Mark as solution.

#### `POST /qa/answer/generate-suggestion`
AI drafts an answer.

### Topics

#### `GET /qa/topics`
List available topics.

### Reputation

#### `GET /qa/reputation/:userId`
Get user score.

#### `POST /qa/reputation/:userId/adjust`
Admin adjustment.

## 5. Background Jobs

### Quality & Gamification
- **Reputation Calculator**: Aggregates votes/activity to update scores.
- **Content Quality Analyzer**: Scores content for visibility.
- **Duplicate Detector**: Flags potential redundant questions.
- **Inactive Question Closer**: Auto-closes abandoned threads.

## 6. Events & Messaging (Kafka)

### Published Events
| Topic | Event | Description |
| :--- | :--- | :--- |
| `qa.content` | `QuestionCreated` | New thread |
| `qa.content` | `AnswerAccepted` | Problem solved |
| `qa.engagement` | `ReputationChanged` | Score update |

## 7. Configuration

### Environment Variables
- `DATABASE_URL`
- `CLICKHOUSE_HOST`
- `OPENAI_API_KEY`
- `KAFKA_BROKERS`
- `AI_GATEWAY_URL`
