import { CallSession, CallParticipant } from "../../domain/models/CallSession";
import { CallSessionRepository } from "../../domain/repositories/CallSessionRepository";
import {
  CallQualityService,
  CallQualityMetrics,
  QoSAction,
} from "./CallQualityService";
import { randomUUID } from "crypto";

export interface CallService {
  startCall(
    conversationId: string,
    initiatorId: string,
    participants: CallParticipant[],
  ): Promise<CallSession>;
  endCall(callSessionId: string): Promise<CallSession>;
  getCallSessionById(id: string): Promise<CallSession | null>;
  updateCallSession(
    id: string,
    updates: Partial<CallSession>,
  ): Promise<CallSession>;
  addRecordingToCall(
    callSessionId: string,
    recordingRef: string,
  ): Promise<CallSession>;

  // Call quality monitoring
  recordCallMetrics(
    callSessionId: string,
    metrics: CallQualityMetrics,
  ): Promise<QoSAction | null>;
  getCallMetrics(
    callSessionId: string,
    limit?: number,
  ): Promise<CallQualityMetrics[]>;
  getQoSActions(callSessionId: string): Promise<QoSAction[]>;

  // Event publishing
  setEventBus(eventBus: any): void;
}

export class CallServiceImpl implements CallService {
  private eventBus: any | null = null;

  constructor(
    private callSessionRepository: CallSessionRepository,
    private callQualityService: CallQualityService,
  ) {}

  setEventBus(eventBus: any): void {
    this.eventBus = eventBus;
  }

  private async publishEvent(
    eventType: string,
    payload: any,
    userId?: string,
  ): Promise<void> {
    if (this.eventBus) {
      try {
        const event = {
          id: randomUUID(),
          type: eventType,
          payload,
          timestamp: new Date(),
          userId,
        };

        // If eventBus has a publish method, use it
        if (typeof this.eventBus.publish === "function") {
          await this.eventBus.publish("call-events", event);
        } else {
          // Fallback to console logging
          console.log(`Event: ${eventType}`, JSON.stringify(event));
        }
      } catch (error) {
        console.error(`Failed to publish event ${eventType}`, error);
      }
    } else {
      // Fallback to console logging when no event bus is configured
      console.log(
        `Event: ${eventType}`,
        JSON.stringify({ ...payload, userId }),
      );
    }
  }

  async startCall(
    conversationId: string,
    initiatorId: string,
    participants: CallParticipant[],
  ): Promise<CallSession> {
    // Ensure initiator is in participants
    const initiatorInParticipants = participants.some(
      (p) => p.userId === initiatorId,
    );
    if (!initiatorInParticipants) {
      participants.push({ userId: initiatorId, role: "host" });
    }

    return this.callSessionRepository.create({
      conversationId,
      participants,
      startedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async endCall(callSessionId: string): Promise<CallSession> {
    const callSession = await this.callSessionRepository.endSession(
      callSessionId,
      new Date(),
    );

    // Clear call quality data when call ends
    this.callQualityService.clearCallData(callSessionId);

    return callSession;
  }

  async getCallSessionById(id: string): Promise<CallSession | null> {
    return this.callSessionRepository.findById(id);
  }

  async updateCallSession(
    id: string,
    updates: Partial<CallSession>,
  ): Promise<CallSession> {
    return this.callSessionRepository.update(id, updates);
  }

  async addRecordingToCall(
    callSessionId: string,
    recordingRef: string,
  ): Promise<CallSession> {
    const updatedCallSession = await this.callSessionRepository.update(
      callSessionId,
      { recordingRef },
    );

    // Publish call.recording.added event
    await this.publishEvent("call.recording.added", {
      callSessionId: callSessionId,
      recordingRef: recordingRef,
      timestamp: new Date(),
    });

    return updatedCallSession;
  }

  async recordCallMetrics(
    callSessionId: string,
    metrics: CallQualityMetrics,
  ): Promise<QoSAction | null> {
    // Record the metrics
    this.callQualityService.recordMetrics(callSessionId, metrics);

    // Analyze and apply QoS mechanisms
    return this.callQualityService.analyzeAndApplyQoS(callSessionId);
  }

  async getCallMetrics(
    callSessionId: string,
    limit?: number,
  ): Promise<CallQualityMetrics[]> {
    return this.callQualityService.getRecentMetrics(callSessionId, limit);
  }

  async getQoSActions(callSessionId: string): Promise<QoSAction[]> {
    return this.callQualityService.getQoSActions(callSessionId);
  }
}
