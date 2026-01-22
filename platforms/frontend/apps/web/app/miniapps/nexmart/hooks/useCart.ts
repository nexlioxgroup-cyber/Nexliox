'use client';

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Cart, CartItem } from '../types';

// Mock API functions - replace with actual API calls
const fetchCart = async (): Promise<Cart> => {
  // In production, this would be an API call
  const stored = localStorage.getItem('nexmart-cart');
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    id: 'cart-1',
    userId: 'user-1',
    items: [],
    subtotal: 0,
    savings: 0,
    totalItems: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
};

const saveCart = async (cart: Cart): Promise<Cart> => {
  localStorage.setItem('nexmart-cart', JSON.stringify(cart));
  return cart;
};

export const useCart = () => {
  const queryClient = useQueryClient();

  const {
    data: cart,
    isLoading,
    error
  } = useQuery({
    queryKey: ['nexmart-cart'],
    queryFn: fetchCart,
    staleTime: 1000 * 60 * 5 // 5 minutes
  });

  const updateCartMutation = useMutation({
    mutationFn: saveCart,
    onSuccess: (newCart) => {
      queryClient.setQueryData(['nexmart-cart'], newCart);
    }
  });

  const items = cart?.items || [];
  const totalItems = cart?.totalItems || 0;
  const subtotal = cart?.subtotal || 0;
  const savings = cart?.savings || 0;

  const calculateTotals = useCallback((items: CartItem[]) => {
    let subtotal = 0;
    let savings = 0;
    let totalItems = 0;

    items.forEach((item) => {
      subtotal += item.price * item.quantity;
      if (item.originalPrice) {
        savings += (item.originalPrice - item.price) * item.quantity;
      }
      totalItems += item.quantity;
    });

    return { subtotal, savings, totalItems };
  }, []);

  const addToCart = useCallback(
    async (productId: string, quantity: number = 1, product?: Partial<CartItem>) => {
      if (!cart) return;

      const existingIndex = cart.items.findIndex((item) => item.productId === productId);
      let updatedItems: CartItem[];

      if (existingIndex >= 0) {
        updatedItems = cart.items.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        const newItem: CartItem = {
          id: `cart-item-${Date.now()}`,
          productId,
          name: product?.name || 'Product',
          price: product?.price || 0,
          originalPrice: product?.originalPrice,
          quantity,
          imageUrl: product?.imageUrl || '/placeholder.png',
          inStock: product?.inStock ?? true,
          isPrime: product?.isPrime ?? false
        };
        updatedItems = [...cart.items, newItem];
      }

      const totals = calculateTotals(updatedItems);
      const updatedCart: Cart = {
        ...cart,
        items: updatedItems,
        ...totals,
        updatedAt: new Date().toISOString()
      };

      await updateCartMutation.mutateAsync(updatedCart);
    },
    [cart, calculateTotals, updateCartMutation]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!cart) return;

      const updatedItems = cart.items.map((item) =>
        item.productId === productId ? { ...item, quantity: Math.max(1, quantity) } : item
      );

      const totals = calculateTotals(updatedItems);
      const updatedCart: Cart = {
        ...cart,
        items: updatedItems,
        ...totals,
        updatedAt: new Date().toISOString()
      };

      await updateCartMutation.mutateAsync(updatedCart);
    },
    [cart, calculateTotals, updateCartMutation]
  );

  const removeFromCart = useCallback(
    async (productId: string) => {
      if (!cart) return;

      const updatedItems = cart.items.filter((item) => item.productId !== productId);
      const totals = calculateTotals(updatedItems);
      const updatedCart: Cart = {
        ...cart,
        items: updatedItems,
        ...totals,
        updatedAt: new Date().toISOString()
      };

      await updateCartMutation.mutateAsync(updatedCart);
    },
    [cart, calculateTotals, updateCartMutation]
  );

  const clearCart = useCallback(async () => {
    if (!cart) return;

    const updatedCart: Cart = {
      ...cart,
      items: [],
      subtotal: 0,
      savings: 0,
      totalItems: 0,
      updatedAt: new Date().toISOString()
    };

    await updateCartMutation.mutateAsync(updatedCart);
  }, [cart, updateCartMutation]);

  const isInCart = useCallback(
    (productId: string) => {
      return items.some((item) => item.productId === productId);
    },
    [items]
  );

  const getItemQuantity = useCallback(
    (productId: string) => {
      const item = items.find((item) => item.productId === productId);
      return item?.quantity || 0;
    },
    [items]
  );

  return {
    cart,
    items,
    totalItems,
    subtotal,
    savings,
    isLoading: isLoading || updateCartMutation.isPending,
    error,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    isInCart,
    getItemQuantity
  };
};

export default useCart;
