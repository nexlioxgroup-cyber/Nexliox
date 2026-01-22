import { ServiceFactory } from '../../infrastructure/factories/ServiceFactory';

export class SurfacingService {
  private redisClient: any;
  private inMemoryScores: Map<string, number> = new Map();
  private surfaced: string[] = [];

  constructor(redisClient?: any) {
    this.redisClient = redisClient || null;
  }

  public async recordActivity(roomId: string, score: number = 1) {
    if (this.redisClient && this.redisClient.zIncrBy) {
      try {
        await this.redisClient.zIncrBy('rooms:activity', score, roomId);
        return;
      } catch (err) {
        // fallback
      }
    }
    const prev = this.inMemoryScores.get(roomId) || 0;
    this.inMemoryScores.set(roomId, prev + score);
  }

  public async computeTrending(topN: number = 10) {
    let top: Array<{ roomId: string; score: number }> = [];
    if (this.redisClient && this.redisClient.zRangeWithScores) {
      try {
        const entries = await this.redisClient.zRangeWithScores('rooms:activity', -topN, -1, { REV: true });
        top = entries.map((e: any) => ({ roomId: e.value, score: Number(e.score) }));
      } catch (err) {
        // ignore
      }
    } else {
      const arr = Array.from(this.inMemoryScores.entries()).map(([roomId, score]) => ({ roomId, score }));
      arr.sort((a, b) => b.score - a.score);
      top = arr.slice(0, topN);
    }
    this.surfaced = top.map((t) => t.roomId);
    return this.surfaced;
  }

  public getSurfaced() {
    return this.surfaced;
  }
}