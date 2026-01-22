import { VideoFingerprint } from '../models/VideoFingerprint';

export interface VideoFingerprintRepository {
  create(fingerprint: VideoFingerprint): Promise<VideoFingerprint>;
  findById(id: string): Promise<VideoFingerprint | null>;
  findByVideoId(videoId: string): Promise<VideoFingerprint | null>;
  findByFingerprintHash(fingerprintHash: string): Promise<VideoFingerprint[]>;
  delete(id: string): Promise<void>;
  
  // Data retention methods
  deleteFingerprintsOlderThan(cutoffDate: Date): Promise<number>;
  
  // Fraud detection methods
  findRecentFingerprints(since: Date): Promise<VideoFingerprint[]>;
}