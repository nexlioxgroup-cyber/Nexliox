'use client';

import { useState, useCallback, useEffect } from 'react';
import { Community, CommunitySettings, CommunityRule, Flair } from '../types';

interface UseCommunityOptions {
  communityId?: string;
  communityName?: string;
}

interface UseCommunityReturn {
  community: Community | null;
  settings: CommunitySettings | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateSettings: (settings: Partial<CommunitySettings>) => Promise<void>;
  updateRules: (rules: CommunityRule[]) => Promise<void>;
  addFlair: (flair: Omit<Flair, 'id'>) => Promise<Flair>;
  removeFlair: (flairId: string) => Promise<void>;
}

const API_BASE = '/api/v1/communities';

export function useCommunity(options: UseCommunityOptions): UseCommunityReturn {
  const [community, setCommunity] = useState<Community | null>(null);
  const [settings, setSettings] = useState<CommunitySettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const identifier = options.communityId || options.communityName;

  const fetchCommunity = useCallback(async () => {
    if (!identifier) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const endpoint = options.communityId
        ? `${API_BASE}/${options.communityId}`
        : `${API_BASE}/name/${options.communityName}`;

      const response = await fetch(endpoint, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? 'Community not found'
            : 'Failed to fetch community'
        );
      }

      const data = await response.json();
      setCommunity(data.community);
      setSettings(data.settings || null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [identifier, options.communityId, options.communityName]);

  useEffect(() => {
    fetchCommunity();
  }, [fetchCommunity]);

  const updateSettings = useCallback(
    async (newSettings: Partial<CommunitySettings>) => {
      if (!community) throw new Error('No community loaded');

      const response = await fetch(`${API_BASE}/${community.id}/settings`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(newSettings),
      });

      if (!response.ok) {
        throw new Error('Failed to update settings');
      }

      const updated = await response.json();
      setSettings(updated.settings);
    },
    [community]
  );

  const updateRules = useCallback(
    async (rules: CommunityRule[]) => {
      if (!community) throw new Error('No community loaded');

      const response = await fetch(`${API_BASE}/${community.id}/rules`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ rules }),
      });

      if (!response.ok) {
        throw new Error('Failed to update rules');
      }

      const updated = await response.json();
      setCommunity((prev) => (prev ? { ...prev, rules: updated.rules } : null));
    },
    [community]
  );

  const addFlair = useCallback(
    async (flair: Omit<Flair, 'id'>): Promise<Flair> => {
      if (!community) throw new Error('No community loaded');

      const response = await fetch(`${API_BASE}/${community.id}/flairs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(flair),
      });

      if (!response.ok) {
        throw new Error('Failed to add flair');
      }

      const newFlair = await response.json();
      setCommunity((prev) =>
        prev ? { ...prev, flairs: [...prev.flairs, newFlair] } : null
      );
      return newFlair;
    },
    [community]
  );

  const removeFlair = useCallback(
    async (flairId: string) => {
      if (!community) throw new Error('No community loaded');

      const response = await fetch(
        `${API_BASE}/${community.id}/flairs/${flairId}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      );

      if (!response.ok) {
        throw new Error('Failed to remove flair');
      }

      setCommunity((prev) =>
        prev
          ? { ...prev, flairs: prev.flairs.filter((f) => f.id !== flairId) }
          : null
      );
    },
    [community]
  );

  return {
    community,
    settings,
    isLoading,
    error,
    refetch: fetchCommunity,
    updateSettings,
    updateRules,
    addFlair,
    removeFlair,
  };
}

// Hook for creating a new community
interface CreateCommunityInput {
  name: string;
  displayName: string;
  description: string;
  isNsfw?: boolean;
  isPrivate?: boolean;
  isRestricted?: boolean;
}

export function useCreateCommunity() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const createCommunity = useCallback(
    async (input: CreateCommunityInput): Promise<Community> => {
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
          throw new Error(data.message || 'Failed to create community');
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

  return { createCommunity, isLoading, error };
}

// Hook for fetching trending communities
export function useTrendingCommunities(limit: number = 5) {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrending = async () => {
      try {
        const response = await fetch(`${API_BASE}/trending?limit=${limit}`, {
          credentials: 'include',
        });

        if (!response.ok) {
          throw new Error('Failed to fetch trending communities');
        }

        const data = await response.json();
        setCommunities(data.communities);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTrending();
  }, [limit]);

  return { communities, isLoading, error };
}

// Hook for searching communities
export function useSearchCommunities() {
  const [results, setResults] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_BASE}/search?q=${encodeURIComponent(query)}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error('Search failed');
      }

      const data = await response.json();
      setResults(data.communities);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { results, search, isLoading, error };
}
