import { metrics } from '@opentelemetry/api';
import { Counter, Histogram, UpDownCounter } from '@opentelemetry/api';

// Get the meter
const meter = metrics.getMeter('help-support-service');

// Define custom metrics
export const ticketCreatedCounter = meter.createCounter('help_support.ticket.created', {
  description: 'Number of tickets created'
});

export const ticketClosedCounter = meter.createCounter('help_support.ticket.closed', {
  description: 'Number of tickets closed'
});

export const ticketEscalatedCounter = meter.createCounter('help_support.ticket.escalated', {
  description: 'Number of tickets escalated'
});

export const commentAddedCounter = meter.createCounter('help_support.comment.added', {
  description: 'Number of comments added'
});

export const slaViolationCounter = meter.createCounter('help_support.sla.violation', {
  description: 'Number of SLA violations'
});

export const ticketResolutionTimeHistogram = meter.createHistogram('help_support.ticket.resolution_time', {
  description: 'Ticket resolution time in seconds',
  unit: 's'
});

export const ticketResponseTimeHistogram = meter.createHistogram('help_support.ticket.response_time', {
  description: 'Ticket first response time in seconds',
  unit: 's'
});

export const activeTicketsGauge = meter.createUpDownCounter('help_support.tickets.active', {
  description: 'Number of active tickets'
});

export const agentWorkloadGauge = meter.createUpDownCounter('help_support.agent.workload', {
  description: 'Workload per agent'
});

// Helper functions to record metrics
export const recordTicketCreated = (channelId: string, priority: string) => {
  ticketCreatedCounter.add(1, {
    channel_id: channelId,
    priority: priority
  });
};

export const recordTicketClosed = (resolutionTime: number, priority: string) => {
  ticketClosedCounter.add(1, {
    priority: priority
  });
  
  ticketResolutionTimeHistogram.record(resolutionTime, {
    priority: priority
  });
};

export const recordTicketEscalated = (reason: string) => {
  ticketEscalatedCounter.add(1, {
    reason: reason
  });
};

export const recordCommentAdded = (isInternal: boolean) => {
  commentAddedCounter.add(1, {
    is_internal: isInternal.toString()
  });
};

export const recordSLAViolation = (tier: string, violationType: string) => {
  slaViolationCounter.add(1, {
    tier: tier,
    violation_type: violationType
  });
};

export const recordTicketResponseTime = (responseTime: number, priority: string) => {
  ticketResponseTimeHistogram.record(responseTime, {
    priority: priority
  });
};

export const updateActiveTickets = (count: number) => {
  activeTicketsGauge.add(count);
};

export const updateAgentWorkload = (agentId: string, count: number) => {
  agentWorkloadGauge.add(count, {
    agent_id: agentId
  });
};