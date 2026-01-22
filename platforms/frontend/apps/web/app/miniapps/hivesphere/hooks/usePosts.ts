'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Post, PostSortType, TopTimeRange, PaginatedResponse, CreatePostInput } from '../types';

interface UsePostsOptions {
  communityId?: string;
  communityName?: string;
  userId?: string;
  sortType?: PostSortType;
  timeRange?: TopTimeRange;
  limit?: number;
}

interface UsePostsReturn {
  posts: Post[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refetch: () => Promise<void>;
  sortType: PostSortType;
  setSortType: (sort: PostSortType) => void;
  timeRange: TopTimeRange;
  setTimeRange: (range: TopTimeRange) => void;
}

const API_BASE = '/api/v1/posts';

export function usePosts(options: UsePostsOptions = {}): UsePostsReturn {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [sortType, setSortType] = useState<PostSortType>(options.sortType || 'hot');
  const [timeRange, setTimeRange] = useState<TopTimeRange>(options.timeRange || 'day');
  const cursorRef = useRef<string | null>(null);
  const limit = options.limit || 25;

  const buildUrl = useCallback(
    (cursor?: string | null) => {
      const params = new URLSearchParams();
      params.set('sort', sortType);
      params.set('limit', limit.toString());

      if (sortType === 'top') {
        params.set('t', timeRange);
      }

      if (options.communityId) {
        params.set('communityId', options.communityId);
      } else if (options.communityName) {
        params.set('community', options.communityName);
      }

      if (options.userId) {
        params.set('userId', options.userId);
      }

      if (cursor) {
        params.set('cursor', cursor);
      }

      return `${API_BASE}?${params.toString()}`;
    },
    [sortType, timeRange, limit, options.communityId, options.communityName, options.userId]
  );

  const fetchPosts = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setIsLoading(true);
        cursorRef.current = null;
      }

      setError(null);

      try {
        const url = buildUrl(isRefresh ? null : cursorRef.current);
        const response = await fetch(url, { credentials: 'include' });

        if (!response.ok) {
          throw new Error('Failed to fetch posts');
        }

        const data: PaginatedResponse<Post> = await response.json();

        if (isRefresh) {
          setPosts(data.data);
        } else {
          setPosts((prev) => [...prev, ...data.data]);
        }

        cursorRef.current = data.nextCursor || null;
        setHasMore(data.hasMore);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [buildUrl]
  );

  // Initial fetch and refetch when sort/time changes
  useEffect(() => {
    fetchPosts(true);
  }, [sortType, timeRange, options.communityId, options.communityName, options.userId]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    await fetchPosts(false);
  }, [isLoadingMore, hasMore, fetchPosts]);

  const refetch = useCallback(async () => {
    await fetchPosts(true);
  }, [fetchPosts]);

  const handleSetSortType = useCallback((sort: PostSortType) => {
    setSortType(sort);
    // Reset time range if not 'top'
    if (sort !== 'top') {
      setTimeRange('day');
    }
  }, []);

  return {
    posts,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    loadMore,
    refetch,
    sortType,
    setSortType: handleSetSortType,
    timeRange,
    setTimeRange,
  };
}

// Hook for a single post
interface UsePostOptions {
  postId: string;
  includeComments?: boolean;
}

export function usePost(options: UsePostOptions) {
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPost = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams();
      if (options.includeComments) {
        params.set('includeComments', 'true');
      }

      const url = `${API_BASE}/${options.postId}?${params.toString()}`;
      const response = await fetch(url, { credentials: 'include' });

      if (!response.ok) {
        throw new Error(
          response.status === 404 ? 'Post not found' : 'Failed to fetch post'
        );
      }

      const data = await response.json();
      setPost(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [options.postId, options.includeComments]);

  useEffect(() => {
    fetchPost();
  }, [fetchPost]);

  return { post, isLoading, error, refetch: fetchPost, setPost };
}

// Hook for creating posts
export function useCreatePost() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createPost = useCallback(async (input: CreatePostInput): Promise<Post> => {
    setIsLoading(true);
    setError(null);

    try {
      // Handle file uploads for media posts
      let body: BodyInit;
      let headers: HeadersInit = {};

      if (input.mediaItems && input.mediaItems.length > 0) {
        const formData = new FormData();
        formData.append('communityId', input.communityId);
        formData.append('title', input.title);
        formData.append('type', input.type);
        
        if (input.content) formData.append('content', input.content);
        if (input.flairId) formData.append('flairId', input.flairId);
        if (input.isNsfw) formData.append('isNsfw', 'true');
        if (input.isSpoiler) formData.append('isSpoiler', 'true');
        if (input.isOC) formData.append('isOC', 'true');

        input.mediaItems.forEach((file, index) => {
          formData.append(`media_${index}`, file);
        });

        body = formData;
      } else {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(input);
      }

      const response = await fetch(API_BASE, {
        method: 'POST',
        headers,
        credentials: 'include',
        body,
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to create post');
      }

      return await response.json();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { createPost, isLoading, error };
}

// Hook for post actions (edit, delete, hide, save)
export function usePostActions(postId: string) {
  const [isLoading, setIsLoading] = useState(false);

  const deletePost = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/${postId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete post');
      }
    } finally {
      setIsLoading(false);
    }
  }, [postId]);

  const editPost = useCallback(
    async (updates: { title?: string; content?: string }) => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE}/${postId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(updates),
        });

        if (!response.ok) {
          throw new Error('Failed to edit post');
        }

        return await response.json();
      } finally {
        setIsLoading(false);
      }
    },
    [postId]
  );

  const savePost = useCallback(async () => {
    const response = await fetch(`${API_BASE}/${postId}/save`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to save post');
    }
  }, [postId]);

  const unsavePost = useCallback(async () => {
    const response = await fetch(`${API_BASE}/${postId}/save`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to unsave post');
    }
  }, [postId]);

  const hidePost = useCallback(async () => {
    const response = await fetch(`${API_BASE}/${postId}/hide`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to hide post');
    }
  }, [postId]);

  const reportPost = useCallback(
    async (reason: string, customReason?: string) => {
      const response = await fetch(`${API_BASE}/${postId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason, customReason }),
      });

      if (!response.ok) {
        throw new Error('Failed to report post');
      }
    },
    [postId]
  );

  return {
    deletePost,
    editPost,
    savePost,
    unsavePost,
    hidePost,
    reportPost,
    isLoading,
  };
}
