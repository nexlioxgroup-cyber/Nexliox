export interface VideoFingerprint {
  id: string;
  videoId: string;
  fingerprintHash: string;
  audioSegments: Array<{
    start: number;
    end: number;
    hash: string;
  }>;
  videoSegments: Array<{
    start: number;
    end: number;
    hash: string;
  }>;
  createdAt: Date;
}