import { FastifyRequest, FastifyReply } from "fastify";
import { Meter, metrics } from "@opentelemetry/api";

// Get a meter instance
const meter = metrics.getMeter("community-live-service");

// Create metrics
const httpRequestsTotal = meter.createCounter("http_requests_total", {
  description: "Total number of HTTP requests",
});

const httpRequestsDuration = meter.createHistogram(
  "http_requests_duration_seconds",
  {
    description: "HTTP request duration in seconds",
  },
);

const communityCreationDuration = meter.createHistogram(
  "community_creation_duration_seconds",
  {
    description: "Community creation duration in seconds",
  },
);

const communitySearchDuration = meter.createHistogram(
  "community_search_duration_seconds",
  {
    description: "Community search duration in seconds",
  },
);

const liveSessionStartDuration = meter.createHistogram(
  "live_session_start_duration_seconds",
  {
    description: "Live session start duration in seconds",
  },
);

const activeLiveSessions = meter.createUpDownCounter(
  "live_session_active_count",
  {
    description: "Number of active live sessions",
  },
);

const chatMessagesTotal = meter.createCounter("live_chat_messages_total", {
  description: "Total number of chat messages sent",
});

const communitiesCreatedTotal = meter.createCounter(
  "community_creation_total",
  {
    description: "Total number of communities created",
  },
);

const membershipOperationTotal = meter.createCounter(
  "membership_operation_total",
  {
    description: "Total number of membership operations",
  },
);

const membershipOperationErrorsTotal = meter.createCounter(
  "membership_operation_errors_total",
  {
    description: "Total number of membership operation errors",
  },
);

const liveArchiveUploadAttemptsTotal = meter.createCounter(
  "live_archive_upload_attempts_total",
  {
    description: "Total number of live archive upload attempts",
  },
);

const liveArchiveUploadFailuresTotal = meter.createCounter(
  "live_archive_upload_failures_total",
  {
    description: "Total number of live archive upload failures",
  },
);

const liveChatModerationActionsTotal = meter.createCounter(
  "live_chat_moderation_actions_total",
  {
    description: "Total number of live chat moderation actions",
  },
);

const subscriptionPaymentAttemptsTotal = meter.createCounter(
  "subscription_payment_attempts_total",
  {
    description: "Total number of subscription payment attempts",
  },
);

const subscriptionPaymentSuccessTotal = meter.createCounter(
  "subscription_payment_success_total",
  {
    description: "Total number of successful subscription payments",
  },
);

const subscriptionPaymentFailuresTotal = meter.createCounter(
  "subscription_payment_failures_total",
  {
    description: "Total number of subscription payment failures",
  },
);

const communityRequestSuccessRate = meter.createUpDownCounter(
  "community_request_success_rate",
  {
    description: "Community service request success rate",
  },
);

const liveChatModerationRate = meter.createGauge("live_chat_moderation_rate", {
  description: "Rate of chat message moderation",
});

const streamLatency = meter.createHistogram("stream_latency_seconds", {
  description: "Stream latency in seconds",
});

export function metricsMiddleware() {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    const startTime = Date.now();

    // Record the request
    httpRequestsTotal.add(1, {
      method: request.method,
      url: request.url,
      environment: process.env.NEXLIOX_ENV || "development",
    });

    // Track success rate
    communityRequestSuccessRate.add(1);

    reply.headers({
      "X-Response-Time": `${Date.now() - startTime}ms`,
    });

    // Continue with the request
    return;
  };
}

export function getMetrics() {
  return {
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    cpu: process.cpuUsage(),
  };
}

// Functions to update specific metrics
export function incrementActiveLiveSessions() {
  activeLiveSessions.add(1);
}

export function recordLiveChatModerationRate(rate: number) {
  liveChatModerationRate.record(rate, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function recordStreamLatency(latencySeconds: number) {
  streamLatency.record(latencySeconds, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function decrementActiveLiveSessions() {
  activeLiveSessions.add(-1);
}

export function incrementChatMessages() {
  chatMessagesTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementCommunitiesCreated() {
  communitiesCreatedTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementMembershipsPurchased() {
  membershipOperationTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementSubscriptionPaymentSuccess() {
  subscriptionPaymentSuccessTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

// New functions for missing metrics
export function recordCommunityCreationDuration(durationSeconds: number) {
  communityCreationDuration.record(durationSeconds, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function recordCommunitySearchDuration(durationSeconds: number) {
  communitySearchDuration.record(durationSeconds, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function recordLiveSessionStartDuration(durationSeconds: number) {
  liveSessionStartDuration.record(durationSeconds, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementMembershipOperationErrors() {
  membershipOperationErrorsTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementLiveArchiveUploadAttempts() {
  liveArchiveUploadAttemptsTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementLiveArchiveUploadFailures() {
  liveArchiveUploadFailuresTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementLiveChatModerationActions() {
  liveChatModerationActionsTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function incrementSubscriptionPaymentFailures() {
  subscriptionPaymentFailuresTotal.add(1, {
    environment: process.env.NEXLIOX_ENV || "development",
  });
}

export function decrementCommunityRequestSuccessRate() {
  communityRequestSuccessRate.add(-1);
}
