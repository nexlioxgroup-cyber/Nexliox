'use client';

import { useState, useCallback, useEffect } from 'react';
import { Subscription } from '../types';

interface UseSubscriptionsReturn {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  isSubscribed: (communityId: string) => boolean;
  subscribe: (communityId: string) => Promise<void>;
  unsubscribe: (communityId: string) => Promise<void>;
  toggleSubscription: (communityId: string) => Promise<void>;
  updateNotificationLevel: (
    communityId: string,
    level: Subscription['notificationLevel']
  ) => Promise<void>;
  toggleFavorite: (communityId: string) => Promise<void>;
  refetch: () => Promise<void>;
}

const API_BASE = '/api/v1/subscriptions';

export function useSubscriptions(): UseSubscriptionsReturn {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSubscriptions = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(API_BASE, { credentials: 'include' });

      if (!response.ok) {
        throw new Error('Failed to fetch subscriptions');
      }

      const data = await response.json();
      setSubscriptions(data.subscriptions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubscriptions();
  }, [fetchSubscriptions]);

  const isSubscribed = useCallback(
    (communityId: string): boolean =>
      subscriptions.some((sub) => sub.communityId === communityId),
    [subscriptions]
  );

  const subscribe = useCallback(async (communityId: string) => {
    // Optimistic update
    setSubscriptions((prev) => {
      if (prev.some((s) => s.communityId === communityId)) return prev;
      return [
        ...prev,
        {
          id: `temp-${communityId}`,
          userId: '',
          communityId,
          communityName: '',
          notificationLevel: 'low' as const,
          isFavorite: false,
          subscribedAt: new Date().toISOString(),
        },
      ];
    });

    try {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to subscribe');
      }

      const data = await response.json();
      setSubscriptions((prev) =>
        prev.map((s) => (s.communityId === communityId ? data.subscription : s))
      );
    } catch (error) {
      // Revert optimistic update
      setSubscriptions((prev) => prev.filter((s) => s.communityId !== communityId));
      throw error;
    }
  }, []);

  const unsubscribe = useCallback(async (communityId: string) => {
    // Store for potential rollback
    const removed = subscriptions.find((s) => s.communityId === communityId);

    // Optimistic update
    setSubscriptions((prev) => prev.filter((s) => s.communityId !== communityId));

    try {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to unsubscribe');
      }
    } catch (error) {
      // Revert optimistic update
      if (removed) {
        setSubscriptions((prev) => [...prev, removed]);
      }
      throw error;
    }
  }, [subscriptions]);

  const toggleSubscription = useCallback(
    async (communityId: string) => {
      if (isSubscribed(communityId)) {
        await unsubscribe(communityId);
      } else {
        await subscribe(communityId);
      }
    },
    [isSubscribed, subscribe, unsubscribe]
  );

  const updateNotificationLevel = useCallback(
    async (communityId: string, level: Subscription['notificationLevel']) => {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ notificationLevel: level }),
      });

      if (!response.ok) {
        throw new Error('Failed to update notification level');
      }

      setSubscriptions((prev) =>
        prev.map((s) =>
          s.communityId === communityId ? { ...s, notificationLevel: level } : s
        )
      );
    },
    []
  );

  const toggleFavorite = useCallback(async (communityId: string) => {
    const subscription = subscriptions.find((s) => s.communityId === communityId);
    if (!subscription) return;

    const newFavorite = !subscription.isFavorite;

    // Optimistic update
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.communityId === communityId ? { ...s, isFavorite: newFavorite } : s
      )
    );

    try {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isFavorite: newFavorite }),
      });

      if (!response.ok) {
        throw new Error('Failed to update favorite');
      }
    } catch (error) {
      // Revert optimistic update
      setSubscriptions((prev) =>
        prev.map((s) =>
          s.communityId === communityId ? { ...s, isFavorite: !newFavorite } : s
        )
      );
      throw error;
    }
  }, [subscriptions]);

  return {
    subscriptions,
    isLoading,
    error,
    isSubscribed,
    subscribe,
    unsubscribe,
    toggleSubscription,
    updateNotificationLevel,
    toggleFavorite,
    refetch: fetchSubscriptions,
  };
}

// Hook for a single community subscription status
export function useCommunitySubscription(communityId: string) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch(`${API_BASE}/${communityId}`, {
          credentials: 'include',
        });

        if (response.status === 404) {
          setSubscription(null);
        } else if (response.ok) {
          const data = await response.json();
          setSubscription(data.subscription);
        }
      } catch {
        setSubscription(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatus();
  }, [communityId]);

  const join = useCallback(async () => {
    setIsJoining(true);
    try {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'POST',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to join community');
      }

      const data = await response.json();
      setSubscription(data.subscription);
    } finally {
      setIsJoining(false);
    }
  }, [communityId]);

  const leave = useCallback(async () => {
    setIsJoining(true);
    try {
      const response = await fetch(`${API_BASE}/${communityId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to leave community');
      }

      setSubscription(null);
    } finally {
      setIsJoining(false);
    }
  }, [communityId]);

  const toggle = useCallback(async () => {
    if (subscription) {
      await leave();
    } else {
      await join();
    }
  }, [subscription, join, leave]);

  return {
    subscription,
    isSubscribed: !!subscription,
    isLoading,
    isJoining,
    join,
    leave,
    toggle,
  };
}
