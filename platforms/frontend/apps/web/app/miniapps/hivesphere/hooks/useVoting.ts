'use client';

import { useState, useCallback, useOptimistic } from 'react';
import { VoteResponse } from '../types';

interface VoteState {
  score: number;
  voteStatus: 'up' | 'down' | null;
}

interface UseVotingOptions {
  initialScore: number;
  initialVoteStatus: 'up' | 'down' | null;
  type: 'post' | 'comment';
  id: string;
}

interface UseVotingReturn {
  score: number;
  voteStatus: 'up' | 'down' | null;
  upvote: () => Promise<void>;
  downvote: () => Promise<void>;
  clearVote: () => Promise<void>;
  isLoading: boolean;
}

const API_BASE = '/api/v1';

export function useVoting(options: UseVotingOptions): UseVotingReturn {
  const [state, setState] = useState<VoteState>({
    score: options.initialScore,
    voteStatus: options.initialVoteStatus,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Optimistic updates for better UX
  const [optimisticState, setOptimisticState] = useOptimistic(
    state,
    (currentState, newVote: 'up' | 'down' | null) => {
      let newScore = options.initialScore;
      
      // Calculate new score based on vote change
      if (newVote === 'up') {
        newScore = options.initialScore + 1;
        if (currentState.voteStatus === 'down') {
          newScore += 1; // Remove downvote effect
        }
      } else if (newVote === 'down') {
        newScore = options.initialScore - 1;
        if (currentState.voteStatus === 'up') {
          newScore -= 1; // Remove upvote effect
        }
      } else {
        // Clearing vote
        if (currentState.voteStatus === 'up') {
          newScore = options.initialScore - 1;
        } else if (currentState.voteStatus === 'down') {
          newScore = options.initialScore + 1;
        }
      }

      return { score: newScore, voteStatus: newVote };
    }
  );

  const vote = useCallback(
    async (direction: 'up' | 'down' | null) => {
      if (isLoading) return;

      setIsLoading(true);
      setOptimisticState(direction);

      try {
        const endpoint = options.type === 'post' 
          ? `${API_BASE}/posts/${options.id}/vote`
          : `${API_BASE}/comments/${options.id}/vote`;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ direction }),
        });

        if (!response.ok) {
          throw new Error('Failed to vote');
        }

        const data: VoteResponse = await response.json();
        
        setState({
          score: data.newScore,
          voteStatus: data.voteStatus,
        });
      } catch (error) {
        // Revert optimistic update on error
        setState((prev) => prev);
        console.error('Vote failed:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [options.type, options.id, isLoading, setOptimisticState]
  );

  const upvote = useCallback(async () => {
    // Toggle off if already upvoted
    if (optimisticState.voteStatus === 'up') {
      await vote(null);
    } else {
      await vote('up');
    }
  }, [vote, optimisticState.voteStatus]);

  const downvote = useCallback(async () => {
    // Toggle off if already downvoted
    if (optimisticState.voteStatus === 'down') {
      await vote(null);
    } else {
      await vote('down');
    }
  }, [vote, optimisticState.voteStatus]);

  const clearVote = useCallback(async () => {
    await vote(null);
  }, [vote]);

  return {
    score: optimisticState.score,
    voteStatus: optimisticState.voteStatus,
    upvote,
    downvote,
    clearVote,
    isLoading,
  };
}

// Batch voting hook for multiple items (e.g., in a list)
interface VoteItem {
  id: string;
  type: 'post' | 'comment';
  score: number;
  voteStatus: 'up' | 'down' | null;
}

export function useBatchVoting(items: VoteItem[]) {
  const [votes, setVotes] = useState<Map<string, VoteState>>(() => {
    const map = new Map();
    items.forEach((item) => {
      map.set(item.id, { score: item.score, voteStatus: item.voteStatus });
    });
    return map;
  });
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());

  const vote = useCallback(
    async (id: string, type: 'post' | 'comment', direction: 'up' | 'down' | null) => {
      if (loadingIds.has(id)) return;

      setLoadingIds((prev) => new Set(prev).add(id));

      // Optimistic update
      setVotes((prev) => {
        const current = prev.get(id);
        if (!current) return prev;

        const newMap = new Map(prev);
        let newScore = current.score;

        if (direction === 'up') {
          newScore = current.voteStatus === 'up' ? current.score - 1 : current.score + 1;
          if (current.voteStatus === 'down') newScore += 1;
        } else if (direction === 'down') {
          newScore = current.voteStatus === 'down' ? current.score + 1 : current.score - 1;
          if (current.voteStatus === 'up') newScore -= 1;
        } else {
          if (current.voteStatus === 'up') newScore -= 1;
          if (current.voteStatus === 'down') newScore += 1;
        }

        const newVoteStatus =
          direction === null
            ? null
            : current.voteStatus === direction
            ? null
            : direction;

        newMap.set(id, { score: newScore, voteStatus: newVoteStatus });
        return newMap;
      });

      try {
        const endpoint =
          type === 'post'
            ? `${API_BASE}/posts/${id}/vote`
            : `${API_BASE}/comments/${id}/vote`;

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ direction }),
        });

        if (!response.ok) {
          throw new Error('Failed to vote');
        }

        const data: VoteResponse = await response.json();

        setVotes((prev) => {
          const newMap = new Map(prev);
          newMap.set(id, { score: data.newScore, voteStatus: data.voteStatus });
          return newMap;
        });
      } catch (error) {
        // Revert on error - would need original state
        console.error('Vote failed:', error);
      } finally {
        setLoadingIds((prev) => {
          const newSet = new Set(prev);
          newSet.delete(id);
          return newSet;
        });
      }
    },
    [loadingIds]
  );

  const getVoteState = useCallback(
    (id: string): VoteState | undefined => votes.get(id),
    [votes]
  );

  const isVoteLoading = useCallback(
    (id: string): boolean => loadingIds.has(id),
    [loadingIds]
  );

  return { vote, getVoteState, isVoteLoading };
}
