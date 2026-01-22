export interface CallParticipant {
  userId: string;
  role: string; // 'host', 'participant', 'observer'
}

export interface CallSession {
  id: string;
  conversationId: string;
  participants: CallParticipant[];
  recordingRef?: string;
  startedAt: Date;
  endedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
