import { CopyrightPolicy } from './CopyrightPolicy';

export interface CopyrightMatch {
  id: string;
  videoId: string;
  referenceId: string;
  matchScore: number;
  policy: CopyrightPolicy;
  status: 'pending' | 'confirmed' | 'disputed';
  startTime: number;
  endTime: number;
  createdAt: Date;
  updatedAt: Date;
}