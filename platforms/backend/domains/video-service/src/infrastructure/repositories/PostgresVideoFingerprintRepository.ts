import { Pool } from 'pg';
import { VideoFingerprintRepository } from '../../domain/repositories/VideoFingerprintRepository';
import { VideoFingerprint } from '../../domain/models/VideoFingerprint';

export class PostgresVideoFingerprintRepository implements VideoFingerprintRepository {
  constructor(private dbPool: Pool) {}

  async create(fingerprint: VideoFingerprint): Promise<VideoFingerprint> {
    const query = `
      INSERT INTO video_fingerprints (id, video_id, fingerprint_hash, audio_segments, video_segments, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    
    const values = [
      fingerprint.id,
      fingerprint.videoId,
      fingerprint.fingerprintHash,
      JSON.stringify(fingerprint.audioSegments),
      JSON.stringify(fingerprint.videoSegments),
      fingerprint.createdAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToVideoFingerprint(result.rows[0]);
  }

  async findById(id: string): Promise<VideoFingerprint | null> {
    const query = 'SELECT * FROM video_fingerprints WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToVideoFingerprint(result.rows[0]);
  }

  async findByVideoId(videoId: string): Promise<VideoFingerprint | null> {
    const query = 'SELECT * FROM video_fingerprints WHERE video_id = $1';
    const result = await this.dbPool.query(query, [videoId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToVideoFingerprint(result.rows[0]);
  }

  async findByFingerprintHash(fingerprintHash: string): Promise<VideoFingerprint[]> {
    const query = 'SELECT * FROM video_fingerprints WHERE fingerprint_hash = $1';
    const result = await this.dbPool.query(query, [fingerprintHash]);
    return result.rows.map(row => this.mapRowToVideoFingerprint(row));
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM video_fingerprints WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  private mapRowToVideoFingerprint(row: any): VideoFingerprint {
    return {
      id: row.id,
      videoId: row.video_id,
      fingerprintHash: row.fingerprint_hash,
      audioSegments: row.audio_segments,
      videoSegments: row.video_segments,
      createdAt: row.created_at
    };
  }

  // Data retention method
  async deleteFingerprintsOlderThan(cutoffDate: Date): Promise<number> {
    // Delete video fingerprints that were created before the cutoff date
    // Note: In a real implementation, we would need to check if the associated video still exists
    const query = `
      DELETE FROM video_fingerprints 
      WHERE created_at < $1
    `;
    
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rowCount || 0;
  }

  /**
   * Find recent fingerprints for fraud detection
   * @param since Date to find fingerprints created since
   */
  async findRecentFingerprints(since: Date): Promise<VideoFingerprint[]> {
    const query = `
      SELECT * FROM video_fingerprints 
      WHERE created_at >= $1
      ORDER BY created_at DESC
      LIMIT 1000
    `;
    
    const result = await this.dbPool.query(query, [since]);
    return result.rows.map(row => this.mapRowToVideoFingerprint(row));
  }
}
