/**
 * Search Service Client
 * 
 * HTTP client for interacting with the Search Discovery Service API.
 */

interface SearchResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface SearchResult {
  id: string;
  type: string;
  title: string;
  snippet: string;
  score: number;
  highlights: string[];
  metadata: Record<string, unknown>;
}

interface SearchResults {
  results: SearchResult[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

interface AutocompleteSuggestion {
  text: string;
  type: string;
  score: number;
}

interface TrendingHashtag {
  tag: string;
  count: number;
  trend: 'up' | 'down' | 'stable';
}

export class SearchServiceClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async searchContent(
    query: string,
    options: {
      type?: string;
      page?: number;
      pageSize?: number;
      filters?: Record<string, string>;
    } = {}
  ): Promise<SearchResponse<SearchResults>> {
    const params = new URLSearchParams({
      q: query,
      page: String(options.page || 1),
      pageSize: String(options.pageSize || 20),
      ...(options.type && { type: options.type }),
      ...(options.filters && Object.entries(options.filters).reduce((acc, [k, v]) => {
        acc[`filter_${k}`] = v;
        return acc;
      }, {} as Record<string, string>)),
    });

    const response = await fetch(`${this.baseUrl}/api/v1/search/content?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  }

  async searchUsers(
    query: string,
    options: { page?: number; pageSize?: number } = {}
  ): Promise<SearchResponse<SearchResults>> {
    const params = new URLSearchParams({
      q: query,
      page: String(options.page || 1),
      pageSize: String(options.pageSize || 20),
    });

    const response = await fetch(`${this.baseUrl}/api/v1/search/users?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  }

  async getTrendingHashtags(limit = 10): Promise<SearchResponse<{ hashtags: TrendingHashtag[] }>> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/search/trending/hashtags?limit=${limit}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );
    return response.json();
  }

  async getAutocomplete(
    query: string,
    type?: string
  ): Promise<SearchResponse<{ suggestions: AutocompleteSuggestion[] }>> {
    const params = new URLSearchParams({ q: query });
    if (type) params.set('type', type);

    const response = await fetch(`${this.baseUrl}/api/v1/search/autocomplete?${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    return response.json();
  }

  async indexContent(content: {
    id: string;
    type: string;
    title: string;
    body: string;
    metadata?: Record<string, unknown>;
  }): Promise<SearchResponse<{ indexed: boolean; documentId: string }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/search/index`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(content),
    });
    return response.json();
  }
}
