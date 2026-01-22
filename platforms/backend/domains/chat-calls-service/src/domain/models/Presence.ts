export enum PresenceStatus {
  ONLINE = "online",
  OFFLINE = "offline",
  AWAY = "away",
  INVISIBLE = "invisible",
}

export interface Presence {
  id: string;
  userId: string;
  status: PresenceStatus;
  lastSeen: Date;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
