'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { Comment, CommentSortType, PaginatedResponse, CreateCommentInput } from '../types';

interface UseCommentsOptions {
  postId: string;
  sortType?: CommentSortType;
  parentId?: string;
  limit?: number;
}

interface UseCommentsReturn {
  comments: Comment[];
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  refetch: () => Promise<void>;
  sortType: CommentSortType;
  setSortType: (sort: CommentSortType) => void;
  addComment: (comment: Comment) => void;
  updateComment: (commentId: string, updates: Partial<Comment>) => void;
  removeComment: (commentId: string) => void;
}

const API_BASE = '/api/v1/comments';

export function useComments(options: UseCommentsOptions): UseCommentsReturn {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [sortType, setSortType] = useState<CommentSortType>(options.sortType || 'best');
  const cursorRef = useRef<string | null>(null);
  const limit = options.limit || 50;

  const buildUrl = useCallback(
    (cursor?: string | null) => {
      const params = new URLSearchParams();
      params.set('postId', options.postId);
      params.set('sort', sortType);
      params.set('limit', limit.toString());

      if (options.parentId) {
        params.set('parentId', options.parentId);
      }

      if (cursor) {
        params.set('cursor', cursor);
      }

      return `${API_BASE}?${params.toString()}`;
    },
    [options.postId, options.parentId, sortType, limit]
  );

  const fetchComments = useCallback(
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
          throw new Error('Failed to fetch comments');
        }

        const data: PaginatedResponse<Comment> = await response.json();

        if (isRefresh) {
          setComments(data.data);
        } else {
          setComments((prev) => [...prev, ...data.data]);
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

  useEffect(() => {
    fetchComments(true);
  }, [options.postId, sortType]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    await fetchComments(false);
  }, [isLoadingMore, hasMore, fetchComments]);

  const refetch = useCallback(async () => {
    await fetchComments(true);
  }, [fetchComments]);

  const addComment = useCallback((comment: Comment) => {
    if (comment.parentId) {
      // Add as a reply to existing comment
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === comment.parentId) {
            return {
              ...c,
              replies: [comment, ...c.replies],
              replyCount: c.replyCount + 1,
            };
          }
          return c;
        })
      );
    } else {
      // Add as a top-level comment
      setComments((prev) => [comment, ...prev]);
    }
  }, []);

  const updateComment = useCallback((commentId: string, updates: Partial<Comment>) => {
    const updateRecursively = (comments: Comment[]): Comment[] =>
      comments.map((comment) => {
        if (comment.id === commentId) {
          return { ...comment, ...updates };
        }
        if (comment.replies.length > 0) {
          return { ...comment, replies: updateRecursively(comment.replies) };
        }
        return comment;
      });

    setComments((prev) => updateRecursively(prev));
  }, []);

  const removeComment = useCallback((commentId: string) => {
    const removeRecursively = (comments: Comment[]): Comment[] =>
      comments
        .filter((comment) => comment.id !== commentId)
        .map((comment) => ({
          ...comment,
          replies: removeRecursively(comment.replies),
        }));

    setComments((prev) => removeRecursively(prev));
  }, []);

  return {
    comments,
    isLoading,
    isLoadingMore,
    error,
    hasMore,
    loadMore,
    refetch,
    sortType,
    setSortType,
    addComment,
    updateComment,
    removeComment,
  };
}

// Hook for creating comments
export function useCreateComment() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createComment = useCallback(
    async (input: CreateCommentInput): Promise<Comment> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(input),
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Failed to create comment');
        }

        return await response.json();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An error occurred';
        setError(message);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { createComment, isLoading, error };
}

// Hook for comment actions
export function useCommentActions(commentId: string) {
  const [isLoading, setIsLoading] = useState(false);

  const deleteComment = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE}/${commentId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete comment');
      }
    } finally {
      setIsLoading(false);
    }
  }, [commentId]);

  const editComment = useCallback(
    async (content: string): Promise<Comment> => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE}/${commentId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ content }),
        });

        if (!response.ok) {
          throw new Error('Failed to edit comment');
        }

        return await response.json();
      } finally {
        setIsLoading(false);
      }
    },
    [commentId]
  );

  const saveComment = useCallback(async () => {
    const response = await fetch(`${API_BASE}/${commentId}/save`, {
      method: 'POST',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to save comment');
    }
  }, [commentId]);

  const unsaveComment = useCallback(async () => {
    const response = await fetch(`${API_BASE}/${commentId}/save`, {
      method: 'DELETE',
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error('Failed to unsave comment');
    }
  }, [commentId]);

  const reportComment = useCallback(
    async (reason: string, customReason?: string) => {
      const response = await fetch(`${API_BASE}/${commentId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason, customReason }),
      });

      if (!response.ok) {
        throw new Error('Failed to report comment');
      }
    },
    [commentId]
  );

  return {
    deleteComment,
    editComment,
    saveComment,
    unsaveComment,
    reportComment,
    isLoading,
  };
}

// Hook for loading more replies (for deeply nested threads)
export function useLoadMoreReplies(postId: string) {
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});

  const loadReplies = useCallback(
    async (commentId: string): Promise<Comment[]> => {
      setIsLoading((prev) => ({ ...prev, [commentId]: true }));

      try {
        const response = await fetch(
          `${API_BASE}?postId=${postId}&parentId=${commentId}`,
          { credentials: 'include' }
        );

        if (!response.ok) {
          throw new Error('Failed to load replies');
        }

        const data: PaginatedResponse<Comment> = await response.json();
        return data.data;
      } finally {
        setIsLoading((prev) => ({ ...prev, [commentId]: false }));
      }
    },
    [postId]
  );

  return { loadReplies, isLoading };
}
