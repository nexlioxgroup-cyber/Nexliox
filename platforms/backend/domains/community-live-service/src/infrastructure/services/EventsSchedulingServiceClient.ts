import axios from "axios";
import { EnvConfig } from "../../config/env-schema";
import { logger } from "../../utils/logger";

export interface EventPayload {
  id?: string;
  communityId: string;
  title: string;
  description?: string;
  startTime: string; // ISO
  endTime?: string; // ISO
  timezone?: string;
  location?: string;
  locationType?: "physical" | "virtual" | "hybrid";
  tags?: string[];
}

export class EventsSchedulingServiceClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(config: EnvConfig) {
    this.baseUrl = config.NEXLIOX_EVENTS_SCHEDULING_SERVICE_URL;
    this.apiKey = config.NEXLIOX_EVENTS_SCHEDULING_SERVICE_API_KEY;
  }

  async createEvent(event: EventPayload): Promise<EventPayload | null> {
    try {
      const res = await axios.post<EventPayload>(
        `${this.baseUrl}/events`,
        event,
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          timeout: 4000,
        },
      );

      return res.data;
    } catch (error) {
      logger.error("EventsSchedulingServiceClient.createEvent failed", { error, event });
      return null;
    }
  }

  async notifyEventCreated(eventId: string): Promise<void> {
    try {
      await axios.post(
        `${this.baseUrl}/events/${eventId}/notify`,
        {},
        {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          timeout: 3000,
        },
      );
    } catch (error) {
      logger.error("EventsSchedulingServiceClient.notifyEventCreated failed", { error, eventId });
      // swallow error
    }
  }
}
