/**
 * Social Feed Service Client
 * 
 * HTTP client for interacting with the Social Feed Service API.
 */

interface FeedResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface Post {
  id: string;
  authorId: string;
  authorUsername: string;
  content: string;
  mediaUrls: string[];
  likeCount: number;
  commentCount: number;
  shareCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorUsername: string;
  content: string;
  likeCount: number;
  createdAt: string;
}

interface FeedPage {
  posts: Post[];
  nextCursor?: string;
  hasMore: boolean;
}

export class SocialFeedClient {
  private readonly baseUrl: string;
  private authToken?: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setAuthToken(token: string): void {
    this.authToken = token;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    return headers;
  }

  async getFeed(
    userId: string,
    options: { cursor?: string; limit?: number } = {}
  ): Promise<FeedResponse<FeedPage>> {
    const params = new URLSearchParams({
      limit: String(options.limit || 20),
      ...(options.cursor && { cursor: options.cursor }),
    });

    const response = await fetch(`${this.baseUrl}/api/v1/feed/${userId}?${params}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return response.json();
  }

  async getPost(postId: string): Promise<FeedResponse<Post>> {
    const response = await fetch(`${this.baseUrl}/api/v1/posts/${postId}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return response.json();
  }

  async createPost(content: string, mediaUrls?: string[]): Promise<FeedResponse<Post>> {
    const response = await fetch(`${this.baseUrl}/api/v1/posts`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ content, mediaUrls: mediaUrls || [] }),
    });
    return response.json();
  }

  async likePost(postId: string): Promise<FeedResponse<{ liked: boolean; likeCount: number }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/posts/${postId}/like`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return response.json();
  }

  async unlikePost(postId: string): Promise<FeedResponse<{ liked: boolean; likeCount: number }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/posts/${postId}/like`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });
    return response.json();
  }

  async getComments(
    postId: string,
    options: { cursor?: string; limit?: number } = {}
  ): Promise<FeedResponse<{ comments: Comment[]; hasMore: boolean; nextCursor?: string }>> {
    const params = new URLSearchParams({
      limit: String(options.limit || 20),
      ...(options.cursor && { cursor: options.cursor }),
    });

    const response = await fetch(`${this.baseUrl}/api/v1/posts/${postId}/comments?${params}`, {
      method: 'GET',
      headers: this.getHeaders(),
    });
    return response.json();
  }

  async createComment(postId: string, content: string): Promise<FeedResponse<Comment>> {
    const response = await fetch(`${this.baseUrl}/api/v1/posts/${postId}/comments`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ content }),
    });
    return response.json();
  }

  async deleteComment(
    postId: string,
    commentId: string
  ): Promise<FeedResponse<{ deleted: boolean }>> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/posts/${postId}/comments/${commentId}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );
    return response.json();
  }
}
