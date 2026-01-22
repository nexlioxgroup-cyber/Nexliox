'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Order, OrderStatus } from '../types';

// Fetch user orders
export const useOrders = (status?: OrderStatus) => {
  return useInfiniteQuery({
    queryKey: ['nexmart-orders', status],
    queryFn: async ({ pageParam = 1 }) => {
      // Mock orders
      const mockOrders: Order[] = [];

      return {
        orders: mockOrders,
        totalCount: 0,
        page: pageParam,
        pageSize: 10,
        hasNextPage: false
      };
    },
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1
  });
};

// Fetch single order
export const useOrder = (orderId: string) => {
  return useQuery({
    queryKey: ['nexmart-order', orderId],
    queryFn: async () => {
      // Mock order fetch
      return null as Order | null;
    },
    enabled: !!orderId
  });
};

// Track order
export const useOrderTracking = (orderId: string) => {
  return useQuery({
    queryKey: ['nexmart-order-tracking', orderId],
    queryFn: async () => {
      // Mock tracking info
      return {
        orderId,
        status: 'shipped' as OrderStatus,
        trackingNumber: 'TRK123456789',
        carrier: 'FedEx',
        estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
        events: [
          {
            timestamp: new Date().toISOString(),
            status: 'In Transit',
            location: 'Distribution Center',
            description: 'Package is on its way'
          }
        ]
      };
    },
    enabled: !!orderId
  });
};

// Cancel order
export const useCancelOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, reason }: { orderId: string; reason: string }) => {
      // API call to cancel order
      return { success: true };
    },
    onSuccess: (_, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: ['nexmart-order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['nexmart-orders'] });
    }
  });
};

// Return order
export const useReturnOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      itemIds,
      reason
    }: {
      orderId: string;
      itemIds: string[];
      reason: string;
    }) => {
      // API call to initiate return
      return { success: true, returnId: `return-${Date.now()}` };
    },
    onSuccess: (_, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: ['nexmart-order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['nexmart-orders'] });
    }
  });
};

// Reorder
export const useReorder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId: string) => {
      // API call to add order items to cart
      return { success: true };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['nexmart-cart'] });
    }
  });
};

export default useOrders;
