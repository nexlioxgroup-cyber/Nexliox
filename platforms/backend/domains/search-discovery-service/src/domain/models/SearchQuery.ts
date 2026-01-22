export interface SearchQuery {
  id: string;
  queryText: string;
  type: string;
  filters: Record<string, any>;
  page: number;
  size: number;
  userId?: string;
  sessionId?: string;
  timestamp: Date;
}

export class SearchQueryEntity implements SearchQuery {
  id: string;
  queryText: string;
  type: string;
  filters: Record<string, any>;
  page: number;
  size: number;
  userId?: string;
  sessionId?: string;
  timestamp: Date;

  constructor(
    id: string,
    queryText: string,
    type: string,
    filters: Record<string, any>,
    page: number,
    size: number,
    userId: string | undefined,
    sessionId: string | undefined,
    timestamp: Date
  ) {
    this.id = id;
    this.queryText = queryText;
    this.type = type;
    this.filters = filters;
    this.page = page;
    this.size = size;
    this.userId = userId;
    this.sessionId = sessionId;
    this.timestamp = timestamp;
  }

  static create(
    queryText: string,
    type: string,
    filters: Record<string, any>,
    page: number,
    size: number,
    userId?: string,
    sessionId?: string
  ): SearchQueryEntity {
    return new SearchQueryEntity(
      this.generateId(),
      queryText,
      type,
      filters,
      page,
      size,
      userId,
      sessionId,
      new Date()
    );
  }

  private static generateId(): string {
    return `qry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  isValid(): boolean {
    return this.queryText.length > 0 && this.size > 0 && this.page >= 0;
  }

  getResultOffset(): number {
    return this.page * this.size;
  }
}