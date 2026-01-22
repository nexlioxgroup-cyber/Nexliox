import { RoomService } from "../application/services/RoomService";
import { localEventBus } from "../utils/LocalEventBus";

export class RoomExpirySweeper {
  private roomService: RoomService;
  private intervalMs: number;
  private timer: NodeJS.Timeout | null = null;

  constructor(roomService: RoomService, intervalMs: number = 30_000) {
    this.roomService = roomService;
    this.intervalMs = intervalMs;
  }

  public start() {
    if (this.timer) return;
    this.timer = setInterval(this.run.bind(this), this.intervalMs);
  }

  public stop() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private async run() {
    try {
      const expired = await this.roomService.expireDueRooms(new Date());
      for (const room of expired) {
        // Notify listeners that room expired
        localEventBus.emit('room.expired', room);
      }
    } catch (error) {
      console.error('Error running RoomExpirySweeper', error);
    }
  }
}
