export interface TranscodingJob {
  id: string;
  videoId: string;
  profile: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  assignedWorker: string;
  createdAt: Date;
  updatedAt: Date;
}