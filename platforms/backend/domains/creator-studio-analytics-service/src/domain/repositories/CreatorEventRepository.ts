import { CreatorEvent, EventType } from "../models/CreatorEvent";

export interface CreatorEventRepository {
  findById(id: string): Promise<CreatorEvent | null>;
  findByCreatorId(
    creatorId: string,
    limit?: number,
    offset?: number,
  ): Promise<CreatorEvent[]>;
  findByEventType(eventType: EventType): Promise<CreatorEvent[]>;
  create(event: Omit<CreatorEvent, "id" | "timestamp">): Promise<CreatorEvent>;
  delete(id: string): Promise<boolean>;
  findEventsAfter(creatorId: string, timestamp: Date): Promise<CreatorEvent[]>;
}
