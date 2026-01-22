export type ModerationAlert = {
  id: string;
  roomId: string;
  reportedBy: string;
  type: string; // e.g., 'screenshot', 'spam'
  details?: any;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt: string;
};