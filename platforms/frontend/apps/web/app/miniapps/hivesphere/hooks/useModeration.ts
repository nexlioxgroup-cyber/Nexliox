'use client';

import { useState, useCallback } from 'react';
import { ModAction, ModActionType, Report, Ban } from '../types';

interface UseModerationOptions {
  communityId: string;
}

interface UseModerationReturn {
  // Post moderation
  approvePost: (postId: string) => Promise<void>;
  removePost: (postId: string, reason: string) => Promise<void>;
  spamPost: (postId: string) => Promise<void>;
  lockPost: (postId: string) => Promise<void>;
  unlockPost: (postId: string) => Promise<void>;
  stickyPost: (postId: string, slot?: number) => Promise<void>;
  unstickyPost: (postId: string) => Promise<void>;
  markNsfw: (postId: string) => Promise<void>;
  unmarkNsfw: (postId: string) => Promise<void>;
  markSpoiler: (postId: string) => Promise<void>;
  unmarkSpoiler: (postId: string) => Promise<void>;
  distinguishPost: (postId: string) => Promise<void>;
  ignoreReports: (postId: string) => Promise<void>;

  // Comment moderation
  approveComment: (commentId: string) => Promise<void>;
  removeComment: (commentId: string, reason: string) => Promise<void>;
  spamComment: (commentId: string) => Promise<void>;
  distinguishComment: (commentId: string) => Promise<void>;

  // User moderation
  banUser: (userId: string, options: BanOptions) => Promise<void>;
  unbanUser: (userId: string) => Promise<void>;
  muteUser: (userId: string, duration: number, reason?: string) => Promise<void>;
  unmuteUser: (userId: string) => Promise<void>;

  // Mod queue
  getModQueue: (filter?: ModQueueFilter) => Promise<Report[]>;
  resolveReport: (reportId: string, action: ModActionType, note?: string) => Promise<void>;
  dismissReport: (reportId: string, note?: string) => Promise<void>;

  // Mod log
  getModLog: (options?: ModLogOptions) => Promise<ModAction[]>;

  // State
  isLoading: boolean;
}

interface BanOptions {
  reason: string;
  message?: string;
  duration?: number; // days, undefined = permanent
  note?: string;
}

type ModQueueFilter = 'posts' | 'comments' | 'all';

interface ModLogOptions {
  moderatorId?: string;
  actionType?: ModActionType;
  limit?: number;
  cursor?: string;
}

const API_BASE = '/api/v1/moderation';

export function useModeration(options: UseModerationOptions): UseModerationReturn {
  const [isLoading, setIsLoading] = useState(false);
  const { communityId } = options;

  const modAction = useCallback(
    async (
      endpoint: string,
      method: 'POST' | 'DELETE' = 'POST',
      body?: Record<string, unknown>
    ) => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE}/${communityId}${endpoint}`, {
          method,
          headers: body ? { 'Content-Type': 'application/json' } : undefined,
          credentials: 'include',
          body: body ? JSON.stringify(body) : undefined,
        });

        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || 'Moderation action failed');
        }

        return response.json();
      } finally {
        setIsLoading(false);
      }
    },
    [communityId]
  );

  // Post moderation
  const approvePost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/approve`),
    [modAction]
  );

  const removePost = useCallback(
    (postId: string, reason: string) => modAction(`/posts/${postId}/remove`, 'POST', { reason }),
    [modAction]
  );

  const spamPost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/spam`),
    [modAction]
  );

  const lockPost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/lock`),
    [modAction]
  );

  const unlockPost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/lock`, 'DELETE'),
    [modAction]
  );

  const stickyPost = useCallback(
    (postId: string, slot?: number) => modAction(`/posts/${postId}/sticky`, 'POST', { slot }),
    [modAction]
  );

  const unstickyPost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/sticky`, 'DELETE'),
    [modAction]
  );

  const markNsfw = useCallback(
    (postId: string) => modAction(`/posts/${postId}/nsfw`),
    [modAction]
  );

  const unmarkNsfw = useCallback(
    (postId: string) => modAction(`/posts/${postId}/nsfw`, 'DELETE'),
    [modAction]
  );

  const markSpoiler = useCallback(
    (postId: string) => modAction(`/posts/${postId}/spoiler`),
    [modAction]
  );

  const unmarkSpoiler = useCallback(
    (postId: string) => modAction(`/posts/${postId}/spoiler`, 'DELETE'),
    [modAction]
  );

  const distinguishPost = useCallback(
    (postId: string) => modAction(`/posts/${postId}/distinguish`),
    [modAction]
  );

  const ignoreReports = useCallback(
    (postId: string) => modAction(`/posts/${postId}/ignore-reports`),
    [modAction]
  );

  // Comment moderation
  const approveComment = useCallback(
    (commentId: string) => modAction(`/comments/${commentId}/approve`),
    [modAction]
  );

  const removeComment = useCallback(
    (commentId: string, reason: string) =>
      modAction(`/comments/${commentId}/remove`, 'POST', { reason }),
    [modAction]
  );

  const spamComment = useCallback(
    (commentId: string) => modAction(`/comments/${commentId}/spam`),
    [modAction]
  );

  const distinguishComment = useCallback(
    (commentId: string) => modAction(`/comments/${commentId}/distinguish`),
    [modAction]
  );

  // User moderation
  const banUser = useCallback(
    (userId: string, banOptions: BanOptions) =>
      modAction(`/users/${userId}/ban`, 'POST', banOptions as unknown as Record<string, unknown>),
    [modAction]
  );

  const unbanUser = useCallback(
    (userId: string) => modAction(`/users/${userId}/ban`, 'DELETE'),
    [modAction]
  );

  const muteUser = useCallback(
    (userId: string, duration: number, reason?: string) =>
      modAction(`/users/${userId}/mute`, 'POST', { duration, reason }),
    [modAction]
  );

  const unmuteUser = useCallback(
    (userId: string) => modAction(`/users/${userId}/mute`, 'DELETE'),
    [modAction]
  );

  // Mod queue
  const getModQueue = useCallback(
    async (filter: ModQueueFilter = 'all'): Promise<Report[]> => {
      setIsLoading(true);
      try {
        const response = await fetch(`${API_BASE}/${communityId}/queue?filter=${filter}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch mod queue');
        }

        const data = await response.json();
        return data.reports;
      } finally {
        setIsLoading(false);
      }
    },
    [communityId]
  );

  const resolveReport = useCallback(
    (reportId: string, action: ModActionType, note?: string) =>
      modAction(`/reports/${reportId}/resolve`, 'POST', { action, note }),
    [modAction]
  );

  const dismissReport = useCallback(
    (reportId: string, note?: string) =>
      modAction(`/reports/${reportId}/dismiss`, 'POST', { note }),
    [modAction]
  );

  // Mod log
  const getModLog = useCallback(
    async (logOptions?: ModLogOptions): Promise<ModAction[]> => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (logOptions?.moderatorId) params.set('moderatorId', logOptions.moderatorId);
        if (logOptions?.actionType) params.set('type', logOptions.actionType);
        if (logOptions?.limit) params.set('limit', logOptions.limit.toString());
        if (logOptions?.cursor) params.set('cursor', logOptions.cursor);

        const response = await fetch(`${API_BASE}/${communityId}/log?${params.toString()}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch mod log');
        }

        const data = await response.json();
        return data.actions;
      } finally {
        setIsLoading(false);
      }
    },
    [communityId]
  );

  return {
    approvePost,
    removePost,
    spamPost,
    lockPost,
    unlockPost,
    stickyPost,
    unstickyPost,
    markNsfw,
    unmarkNsfw,
    markSpoiler,
    unmarkSpoiler,
    distinguishPost,
    ignoreReports,
    approveComment,
    removeComment,
    spamComment,
    distinguishComment,
    banUser,
    unbanUser,
    muteUser,
    unmuteUser,
    getModQueue,
    resolveReport,
    dismissReport,
    getModLog,
    isLoading,
  };
}

// Hook for fetching banned users
export function useBannedUsers(communityId: string) {
  const [bans, setBans] = useState<Ban[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBans = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_BASE}/${communityId}/bans`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch banned users');
      }

      const data = await response.json();
      setBans(data.bans);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [communityId]);

  const editBan = useCallback(
    async (banId: string, updates: { reason?: string; note?: string; duration?: number }) => {
      const response = await fetch(`${API_BASE}/${communityId}/bans/${banId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(updates),
      });

      if (!response.ok) {
        throw new Error('Failed to update ban');
      }

      await fetchBans();
    },
    [communityId, fetchBans]
  );

  return { bans, isLoading, error, refetch: fetchBans, editBan };
}
