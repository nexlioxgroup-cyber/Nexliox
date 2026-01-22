'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Wishlist, WishlistItem, Product } from '../types';

// Mock API functions
const fetchWishlist = async (): Promise<Wishlist> => {
  const stored = localStorage.getItem('nexmart-wishlist');
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    id: 'wishlist-1',
    userId: 'user-1',
    items: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
};

const saveWishlist = async (wishlist: Wishlist): Promise<Wishlist> => {
  localStorage.setItem('nexmart-wishlist', JSON.stringify(wishlist));
  return wishlist;
};

export const useWishlist = () => {
  const queryClient = useQueryClient();

  const {
    data: wishlist,
    isLoading,
    error
  } = useQuery({
    queryKey: ['nexmart-wishlist'],
    queryFn: fetchWishlist,
    staleTime: 1000 * 60 * 5
  });

  const updateWishlistMutation = useMutation({
    mutationFn: saveWishlist,
    onSuccess: (newWishlist) => {
      queryClient.setQueryData(['nexmart-wishlist'], newWishlist);
    }
  });

  const items = wishlist?.items || [];

  const addToWishlist = useCallback(
    async (productId: string, product?: Partial<Product>) => {
      if (!wishlist) return;

      const existingItem = wishlist.items.find((item) => item.productId === productId);
      if (existingItem) return;

      const newItem: WishlistItem = {
        id: `wishlist-item-${Date.now()}`,
        productId,
        product: product as Product,
        addedAt: new Date().toISOString()
      };

      const updatedWishlist: Wishlist = {
        ...wishlist,
        items: [...wishlist.items, newItem],
        updatedAt: new Date().toISOString()
      };

      await updateWishlistMutation.mutateAsync(updatedWishlist);
    },
    [wishlist, updateWishlistMutation]
  );

  const removeFromWishlist = useCallback(
    async (productId: string) => {
      if (!wishlist) return;

      const updatedItems = wishlist.items.filter((item) => item.productId !== productId);
      const updatedWishlist: Wishlist = {
        ...wishlist,
        items: updatedItems,
        updatedAt: new Date().toISOString()
      };

      await updateWishlistMutation.mutateAsync(updatedWishlist);
    },
    [wishlist, updateWishlistMutation]
  );

  const toggleWishlist = useCallback(
    async (productId: string, product?: Partial<Product>) => {
      if (isInWishlist(productId)) {
        await removeFromWishlist(productId);
      } else {
        await addToWishlist(productId, product);
      }
    },
    [items]
  );

  const isInWishlist = useCallback(
    (productId: string) => {
      return items.some((item) => item.productId === productId);
    },
    [items]
  );

  const clearWishlist = useCallback(async () => {
    if (!wishlist) return;

    const updatedWishlist: Wishlist = {
      ...wishlist,
      items: [],
      updatedAt: new Date().toISOString()
    };

    await updateWishlistMutation.mutateAsync(updatedWishlist);
  }, [wishlist, updateWishlistMutation]);

  return {
    wishlist,
    items,
    count: items.length,
    isLoading: isLoading || updateWishlistMutation.isPending,
    error,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist,
    clearWishlist
  };
};

export default useWishlist;
