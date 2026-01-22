# Chat & Calls Service

The Chat & Calls Service (Pinglo) forces real-time communication via WebSockets and WebRTC. It supports 1:1, Group, and Community chat, along with ephemeral (disappearing) messaging and E2EE for private conversations.

## 1. Service Overview

- **Service Name**: `chat-calls-service`
- **Role**: Real-Time Communication Hub
- **Responsibility**: 
  - Managing WebSocket connections (Socket.IO)
  - Storing Chat History (Cassandra)
  - Signaling for Audio/Video calls (WebRTC)
  - Handling "Typing..." and "Read" receipts
  - Push Notification triggers for offline users
- **Maintainers**: Core Real-Time Team

## 2. Infrastructure & Architecture

- **Language**: TypeScript (Node.js) / Go (WebSocket Server)
- **Framework**: NestJS + Socket.IO (or custom Go WS handler)
- **Port**: `3006` (Internal)
- **Database**: 
  - Cassandra (Message History - Write Heavy)
  - Redis (Online Status, Typing Indicators, Pub/Sub)
- **Object Storage**: S3 (Media attachments)
- **Message Broker**: Kafka (Async processing like content moderation, notifications)
- **Protocols**: WebSocket (Chat), WebRTC (Calls), HTTPS (REST API)

## 3. Data Model (Cassandra)

### `messages`
| Column | Type | Description |
| :--- | :--- | :--- |
| `channel_id` | UUID | Partition Key (Format: `min(uid1,uid2):max(...)` for 1:1) |
| `bucket` | INT | Partition Key (Time bucket e.g., 2026-01) |
| `message_id` | TIMEUUID | Clustering Key (Sort Order) |
| `sender_id` | UUID | |
| `content` | TEXT | Encrypted text content |
| `type` | TEXT | `TEXT`, `IMAGE`, `VIDEO`, `SYSTEM` |
| `is_ephemeral` | BOOLEAN | Disappearing message flag |
| `status` | ENUM | SENT, DELIVERED, READ | |

### `channels` (Postgres Lookups)
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | PK |
| `type` | ENUM | DM, GROUP |
| `participants` | UUID[] | List of user IDs |
| `last_message_at` | TIMESTAMP | For sorting inbox |

## 4. API Specification

All endpoints are prefixed with `/api/v1/chat`.

### 4.1 Conversation Management
#### `POST /conversations`
Start a new chat.
- **Body**: 
  ```json
  { 
    "participants": ["uuid1", "uuid2"], 
    "type": "DM|GROUP",
    "e2eeEnabled": true,
    "e2eePublicKey": "base64_key" 
  }
  ```
- **Response**: `201 Created` `{ "channelId": "uuid" }`

#### `GET /conversations`
Get my inbox list.
- **Response**: `200 OK` (List of channels with last message)

#### `GET /conversations/:id`
Get details & participants.
- **Response**: `{ "id": "...", "participants": [{ "userId": "...", "role": "ADMIN" }] }`

### 4.2 Membership & Roles
#### `POST /conversations/:id/members`
Add participant.
- **Body**: `{ "userId": "...", "role": "MEMBER" }`

#### `DELETE /conversations/:id/members/:userId`
Remove participant.

#### `PUT /conversations/:id/members/:userId/role`
Promote/Demote user.
- **Body**: `{ "role": "ADMIN|MODERATOR" }`

### 4.3 Message Management
#### `POST /messages`
Send message via REST (Fallback for WS).
- **Body**: `{ "conversationId": "...", "content": "...", "type": "TEXT" }`

#### `GET /conversations/:id/messages`
Load chat history (scrolling up).
- **Query**: `?before=timeuuid&limit=50`
- **Response**: `200 OK` `{ "messages": [...] }`

#### `GET /search/messages`
Full-text search across permitted chats.
- **Query**: `q=hello&limit=20`

#### `DELETE /messages/:messageId`
Admin delete / Unsend.

### 4.4 WebSocket Events (Real-Time)
#### Client -> Server
- `join_room`: `{ roomId: "uuid" }`
- `send_message`: `{ roomId, text, tempId }`
- `typing_start`: `{ roomId }`
- `signal_offer`: `{ targetUserId, sdp }` (WebRTC)

#### Server -> Client
- `new_message`: `{ messageObject }`
- `user_typing`: `{ userId, roomId }`
- `msg_status`: `{ tempId, serverId, status: "SENT" }`

## 5. Event Driven Architecture (Kafka)

### Published Events
| Topic | Event Name | Payload |
| :--- | :--- | :--- |
| `chat.events` | `MessageCreated` | `{ messageId, channelId, senderId, contentSnippet }` |
| `notification.trigger` | `NewMessage` | `{ targetIds: [], text: "New message from..." }` |

## 6. Configuration

| Variable | Description |
| :--- | :--- |
| `PORT` | `3006` |
| `CASSANDRA_CONTACT_POINTS` | DB Connection |
| `REDIS_URL` | Pub/Sub for WS Scaling |
| `TURN_SERVER_URL` | WebRTC Relay (Twilio/Coturn) |
| `TURN_SECRET` | Auth secret |

## 7. Testing Strategy
- **Load Testing**: Use `k6` to simulate 10k concurrent WebSocket connections sending messages.
- **E2E**: Verify Message A sent by User 1 appears on User 2's screen in < 200ms.
- **Request Body**: `{ "conversationId": "string", "content": "string", "type": "text|image|video|file|system (optional)", "metadata": "object (optional)" }`
- **Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date", "updatedAt": "date" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

#### GET /conversations/:conversationId/messages
Get messages from a conversation.
- **Purpose**: Retrieve messages from a conversation with pagination.
- **Implementation Details**: Returns messages from a conversation in chronological order with pagination support. Requires membership in the conversation.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Query Parameters**: `limit` (number, optional), `offset` (number, optional)
- **Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": "string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

#### GET /search/messages
Search messages across conversations.
- **Purpose**: Search for messages containing specific text across all accessible conversations.
- **Implementation Details**: Performs full-text search on message content with pagination. Results are filtered by conversation access permissions.
- **Authentication**: Bearer token required
- **Query Parameters**: `q` (string, required), `limit` (number, optional), `offset` (number, optional)
- **Response**: `{ "messages": [{ "id": "string", "conversationId": "string", "senderId": "string", "content": "string", "type": "string", "metadata": "object", "createdAt": "date" }], "pagination": { "limit": "number", "offset": "number", "total": "number" } }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

#### DELETE /messages/:messageId
Delete a message (admin only).
- **Purpose**: Remove a message from a conversation.
- **Implementation Details**: Administrator-only endpoint that permanently deletes a message. Implements audit logging for compliance.
- **Authentication**: Bearer token required
- **Authorization**: Admin or Super Admin role required
- **Response**: `{ "message": "Message deleted successfully" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

#### PUT /messages/:messageId/status
Update message status.
- **Purpose**: Update the delivery or read status of a message.
- **Implementation Details**: Updates message status indicators such as "sent", "delivered", or "read". Used for read receipts and delivery confirmations.
- **Authentication**: Bearer token required
- **Request Body**: `{ "status": "sent|delivered|read" }`
- **Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": "date" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService

#### GET /messages/:messageId/status/:userId
Get message status for a specific user.
- **Purpose**: Retrieve the status of a message for a specific recipient.
- **Implementation Details**: Returns the delivery or read status of a message for a particular user.
- **Authentication**: Bearer token required
- **Response**: `{ "messageId": "string", "userId": "string", "status": "string", "updatedAt": "date" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService

#### POST /messages/ephemeral
Send an ephemeral message.
- **Purpose**: Send a message that automatically expires after a specified time.
- **Implementation Details**: Creates a message that will be automatically deleted after a time-to-live (TTL) period. Supports various content types with configurable expiration.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Request Body**: `{ "conversationId": "string", "content": "string", "contentType": "text|image|video|audio|file|system (optional)", "ttl": "number (seconds, 1-86400)" }`
- **Response**: `{ "id": "string", "conversationId": "string", "senderId": "string", "content": "string", "contentType": "string", "ttl": "number", "expiresAt": "date", "createdAt": "date" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, EphemeralMessageService, RBAC middleware

#### POST /messages/expire-sweep
Trigger message expiration sweep (admin only).
- **Purpose**: Manually trigger cleanup of expired ephemeral messages.
- **Implementation Details**: Administrator-only endpoint that forces immediate cleanup of expired ephemeral messages and attachments.
- **Authentication**: Bearer token required
- **Authorization**: Admin or Super Admin role required
- **Request Body**: `{ "maxAge": "number (seconds, optional)" }`
- **Response**: `{ "message": "Expiration sweep completed", "deletedCount": "number" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

### Call Endpoints

#### POST /calls
Start a new call.
- **Purpose**: Initiate a voice or video call within a conversation.
- **Implementation Details**: Creates a new call session with specified participants. Generates WebRTC signaling information and notifies participants.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Request Body**: `{ "conversationId": "string", "initiatorId": "string", "participants": ["string"] }`
- **Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", "participants": ["string"], "status": "string", "startedAt": "date" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### GET /calls/:id
Get call session by ID.
- **Purpose**: Retrieve details of a specific call session.
- **Implementation Details**: Returns information about a call session including participants, status, and timing information.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", "participants": ["string"], "status": "string", "startedAt": "date", "endedAt": "date (optional)", "duration": "number (optional)" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### PUT /calls/:id
Update call session.
- **Purpose**: Modify call session information.
- **Implementation Details**: Updates call session details such as participant list or metadata.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Request Body**: `{ "participants": ["string"] (optional), "meta": "object (optional)" }`
- **Response**: `{ "id": "string", "conversationId": "string", "initiatorId": "string", "participants": ["string"], "status": "string", "startedAt": "date", "updatedAt": "date" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### DELETE /calls/:id
End call session.
- **Purpose**: Terminate an ongoing call session.
- **Implementation Details**: Marks a call session as ended, records duration, and notifies participants.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Response**: `{ "id": "string", "status": "ended", "endedAt": "date", "duration": "number" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### POST /calls/:id/recording
Add recording to call.
- **Purpose**: Associate a recording with a completed call session.
- **Implementation Details**: Links a recording reference to a call session for later playback.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Request Body**: `{ "recordingRef": "string" }`
- **Response**: `{ "id": "string", "recordingRef": "string", "updatedAt": "date" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### POST /calls/:id/metrics
Record call quality metrics.
- **Purpose**: Submit quality metrics for a call session.
- **Implementation Details**: Records technical metrics such as packet loss, round-trip time, jitter, and bitrate for quality analysis.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Request Body**: `{ "packetLoss": "number", "rtt": "number", "jitter": "number", "bitrate": "number" }`
- **Response**: `{ "message": "Metrics recorded successfully", "qosAction": "object (optional)" }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### GET /calls/:id/metrics
Get call quality metrics.
- **Purpose**: Retrieve quality metrics for a call session.
- **Implementation Details**: Returns historical quality metrics for a call session with optional limit on results.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Query Parameters**: `limit` (number, optional)
- **Response**: `{ "metrics": [{ "packetLoss": "number", "rtt": "number", "jitter": "number", "bitrate": "number", "recordedAt": "date" }] }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

#### GET /calls/:id/qos-actions
Get QoS actions for a call.
- **Purpose**: Retrieve quality of service actions taken during a call.
- **Implementation Details**: Returns actions taken to maintain call quality such as bandwidth adjustments or codec changes.
- **Authentication**: Bearer token required
- **Authorization**: Conversation membership required
- **Response**: `{ "actions": [{ "type": "string", "description": "string", "appliedAt": "date" }] }`
- **File**: `src/presentation/controllers/CallController.ts`
- **Dependencies**: CallService, RBAC middleware

### WebRTC Endpoints

#### POST /webrtc/offer
Create WebRTC offer.
- **Purpose**: Initiate WebRTC connection by creating an offer.
- **Implementation Details**: Generates a WebRTC offer SDP for establishing peer-to-peer connections. Used during call setup.
- **Authentication**: Bearer token required
- **Request Body**: `{ "conversationId": "string", "sdp": "string" }`
- **Response**: `{ "offerId": "string", "sdp": "string" }`
- **File**: `src/presentation/controllers/WebRTCController.ts`
- **Dependencies**: WebRTCService

#### POST /webrtc/answer
Create WebRTC answer.
- **Purpose**: Respond to a WebRTC offer with an answer.
- **Implementation Details**: Generates a WebRTC answer SDP in response to an offer. Used during call setup.
- **Authentication**: Bearer token required
- **Request Body**: `{ "offerId": "string", "sdp": "string" }`
- **Response**: `{ "answerId": "string" }`
- **File**: `src/presentation/controllers/WebRTCController.ts`
- **Dependencies**: WebRTCService

#### POST /webrtc/candidates
Exchange ICE candidates.
- **Purpose**: Exchange ICE candidates for NAT traversal.
- **Implementation Details**: Facilitates exchange of ICE candidates between peers to establish direct connections.
- **Authentication**: Bearer token required
- **Request Body**: `{ "sessionId": "string", "candidate": "string" }`
- **Response**: `{ "message": "ICE candidate exchanged successfully" }`
- **File**: `src/presentation/controllers/WebRTCController.ts`
- **Dependencies**: WebRTCService

### Compliance Endpoints

#### DELETE /dsr/user/:userId
Delete user data for compliance (admin only).
- **Purpose**: Remove all chat and call data for a user as required by privacy regulations.
- **Implementation Details**: Administrator-only endpoint that permanently deletes all messages, conversations, and call records associated with a user. Implements audit logging for compliance.
- **Authentication**: Bearer token required
- **Authorization**: Admin or Super Admin role required
- **Response**: `{ "message": "User data deletion initiated" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

#### GET /dsr/user/:userId/export
Export user data for compliance (admin only).
- **Purpose**: Generate export of all chat and call data for a user as required by privacy regulations.
- **Implementation Details**: Administrator-only endpoint that collects all messages, conversations, and call records associated with a user for export. Formats data in standard export formats.
- **Authentication**: Bearer token required
- **Authorization**: Admin or Super Admin role required
- **Response**: `{ "message": "Data export initiated", "exportId": "string" }`
- **File**: `src/presentation/controllers/ChatController.ts`
- **Dependencies**: ChatService, RBAC middleware

### System Endpoints

#### GET /version
Get service version.
- **Purpose**: Retrieve the current version of the service.
- **Response**: `{ "version": "string" }`
- **File**: `src/presentation/routes.ts`

#### GET /health
Basic health check endpoint.
- **Purpose**: Monitor service availability and basic functionality.
- **Response**: `{ "status": "ok", "service": "chat-calls", "timestamp": "date" }`
- **File**: `src/bootstrap/server.ts`

#### GET /metrics
Prometheus metrics endpoint.
- **Purpose**: Expose service metrics for monitoring and alerting.
- **Response**: Prometheus-formatted metrics
- **File**: `src/bootstrap/server.ts`
- **Dependencies**: Prometheus client

## Background Jobs

### Expiry Sweeper
Periodically cleans up expired ephemeral messages and blobs.
- **Purpose**: Maintain system performance by removing expired temporary data.
- **Implementation Details**: Runs at regular intervals to identify and delete expired ephemeral messages and associated media blobs. Implements efficient database queries to minimize impact on performance.
- **Schedule**: Every minute
- **File**: `src/background-jobs/ExpirySweeper.ts`
- **Dependencies**: EphemeralMessageService

### Delivery Reconciler
Reconciles message delivery statuses.
- **Purpose**: Ensure message delivery statuses are accurately tracked and updated.
- **Implementation Details**: Periodically checks delivery acknowledgments and updates message statuses. Handles delivery failures and retries undelivered messages.
- **Schedule**: Configurable
- **File**: `src/background-jobs/DeliveryReconciler.ts`
- **Dependencies**: MessageStatusRepository, NotificationService

### Attachment Scanner
Scans attachments for security and compliance.
- **Purpose**: Ensure attachments meet security and compliance requirements.
- **Implementation Details**: Scans uploaded attachments for malware, inappropriate content, and policy violations. Integrates with AI services for content analysis.
- **Schedule**: Configurable
- **File**: `src/background-jobs/AttachmentScanner.ts`
- **Dependencies**: AttachmentRepository, AiIntegrationService

### Conversation Compactor
Optimizes conversation storage.
- **Purpose**: Reduce storage requirements by compacting conversation data.
- **Implementation Details**: Archives old conversations and compresses message data to optimize storage usage while maintaining accessibility.
- **Schedule**: Configurable
- **File**: `src/background-jobs/ConversationCompactor.ts`
- **Dependencies**: ConversationRepository, MessageRepository

### Presence Heartbeat
Maintains user presence information.
- **Purpose**: Track user online/offline status for real-time communication.
- **Implementation Details**: Updates user presence status based on heartbeat signals from clients. Manages presence timeouts and status transitions.
- **Schedule**: Configurable
- **File**: `src/background-jobs/PresenceHeartbeat.ts`

### Call Cleanup
Cleans up ended call sessions.
- **Purpose**: Maintain system performance by removing completed call session data.
- **Implementation Details**: Periodically identifies and cleans up ended call sessions. Emits call termination events and updates call statistics.
- **Schedule**: Every minute
- **File**: `src/background-jobs/CallCleanup.ts`

### Call Recording Processor
Processes call recordings.
- **Purpose**: Handle post-call recording processing and storage.
- **Implementation Details**: Transcodes call recordings to standard formats, applies metadata, and stores recordings securely. Implements retention policies for compliance.
- **Schedule**: Configurable
- **File**: `src/background-jobs/CallRecordingProcessor.ts`
- **Dependencies**: CallSessionRepository, StorageService

## Integrations

### WebSocket
Real-time communication via WebSocket connections.
- **Purpose**: Enable real-time messaging and presence updates
- **Features**: Bidirectional communication, message broadcasting, presence notifications
- **File**: WebSocket server implementation
- **Configuration**: WebSocket server parameters

### Database

#### PostgreSQL
Primary relational database for chat and call data.
- **Purpose**: Persistent storage for conversations, messages, call sessions, and metadata
- **Features**: ACID transactions, connection pooling, JSON support, full-text search
- **File**: Database connection management
- **Configuration**: Database connection parameters

### Cache

#### Redis
In-memory cache for session data and presence information.
- **Purpose**: Improve performance for real-time features and temporary data storage
- **Features**: Key-value storage, pub/sub messaging, TTL expiration
- **File**: Redis client implementation
- **Configuration**: Redis connection parameters

### Message Queue

#### Apache Kafka
Event streaming for chat and call events.
- **Purpose**: Enable real-time event processing and system integration
- **Features**: High-throughput message processing, fault tolerance, partitioning
- **File**: EventBus implementation
- **Configuration**: Kafka broker addresses

### Storage

#### Cloud Storage
Object storage for media attachments and call recordings.
- **Purpose**: Store media files, images, videos, and call recordings
- **Features**: Scalable storage, CDN integration, encryption at rest
- **File**: Storage service implementation
- **Configuration**: Storage provider credentials

### AI Services

#### AI Gateway Integration
Integration with AI services for content analysis and moderation.
- **Purpose**: Enhance security and user experience with AI-powered features
- **Features**: Content moderation, sentiment analysis, spam detection
- **File**: `src/application/services/AiIntegrationService.ts`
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

### Message Service
Core messaging functionality.
- **Purpose**: Handle message creation, retrieval, and management
- **Implementation Details**: Implements message persistence, content validation, and access controls
- **File**: `src/application/services/ChatService.ts`
- **Related Modules**: ChatController, MessageRepository

### Call Service
Voice and video call management.
- **Purpose**: Manage real-time voice and video communications
- **Implementation Details**: Handles call session lifecycle, participant management, and quality monitoring
- **File**: `src/application/services/CallService.ts`
- **Related Modules**: CallController, CallSessionRepository

### Presence Service
User presence tracking.
- **Purpose**: Track and broadcast user online/offline status
- **Implementation Details**: Manages presence states, heartbeat processing, and status notifications
- **File**: `src/application/services/PresenceService.ts`
- **Related Modules**: PresenceController, PresenceRepository

### Ephemeral Message Service
Temporary message handling.
- **Purpose**: Manage messages that automatically expire
- **Implementation Details**: Handles message TTL, expiration scheduling, and cleanup
- **File**: `src/application/services/EphemeralMessageService.ts`
- **Related Modules**: EphemeralMessageController, ExpirySweeper

### WebRTC Service
WebRTC signaling and connection management.
- **Purpose**: Facilitate peer-to-peer real-time communication
- **Implementation Details**: Manages SDP offers/answers, ICE candidate exchange, and connection state
- **File**: `src/application/services/WebRTCService.ts`
- **Related Modules**: WebRTCController

### Notification Service
Push notification delivery.
- **Purpose**: Deliver push notifications for messages and calls
- **Implementation Details**: Integrates with mobile push providers and handles notification routing
- **File**: `src/application/services/NotificationService.ts`
- **Related Modules**: NotificationController

## Configurable Options

### Environment Variables

#### Service Configuration
- **PORT** - Server port (default: 3003)
- **HOST** - Server host (default: "0.0.0.0")
- **LOG_LEVEL** - Logging level (default: "info")

#### Database Configuration
- **DATABASE_URL** - PostgreSQL connection URL
- **DATABASE_POOL_SIZE** - Connection pool size
- **DATABASE_SSL** - Enable SSL for database connections

#### Redis Configuration
- **REDIS_URL** - Redis connection URL
- **REDIS_PASSWORD** - Redis password (if required)

#### Kafka Configuration
- **KAFKA_BROKERS** - Kafka broker addresses (comma-separated)
- **KAFKA_USERNAME** - Kafka username (if required)
- **KAFKA_PASSWORD** - Kafka password (if required)

#### Storage Configuration
- **STORAGE_PROVIDER** - Cloud storage provider (aws, gcp, azure)
- **STORAGE_BUCKET** - Storage bucket name
- **STORAGE_REGION** - Storage region
- **STORAGE_ACCESS_KEY** - Storage access key
- **STORAGE_SECRET_KEY** - Storage secret key

#### AI Integration Configuration
- **AI_GATEWAY_URL** - AI Gateway service URL
- **AI_GATEWAY_API_KEY** - AI Gateway API key

#### WebRTC Configuration
- **TURN_SERVER_URL** - TURN server URL for NAT traversal
- **TURN_SERVER_USERNAME** - TURN server username
- **TURN_SERVER_CREDENTIAL** - TURN server credential

#### Security Configuration
- **JWT_SECRET** - JWT signing secret
- **ENCRYPTION_KEY** - Encryption key for sensitive data
