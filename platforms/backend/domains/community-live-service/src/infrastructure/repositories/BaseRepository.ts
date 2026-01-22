import { Pool, QueryResult } from "pg";
import { withSpan } from "../../utils/tracing";

export class BaseRepository {
  constructor(protected readonly db: Pool) {}

  protected async query(
    text: string,
    params: any[] = [],
  ): Promise<QueryResult> {
    return withSpan("BaseRepository.query", async () => {
      return this.db.query(text, params);
    });
  }

  protected async findOne<T>(
    query: string,
    params: any[] = [],
  ): Promise<T | null> {
    return withSpan("BaseRepository.findOne", async () => {
      const result = await this.query(query, params);
      return result.rows.length > 0 ? (result.rows[0] as T) : null;
    });
  }

  protected async findMany<T>(query: string, params: any[] = []): Promise<T[]> {
    return withSpan("BaseRepository.findMany", async () => {
      const result = await this.query(query, params);
      return result.rows as T[];
    });
  }
}
