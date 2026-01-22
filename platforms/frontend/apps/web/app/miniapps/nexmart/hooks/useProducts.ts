'use client';

import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Product, SearchFilters, SearchResult, Category } from '../types';

// Mock API - replace with actual API client
const API_BASE = '/api/nexmart';

// Fetch products with pagination and filters
export const useProducts = (filters: SearchFilters = {}, pageSize: number = 20) => {
  return useInfiniteQuery({
    queryKey: ['nexmart-products', filters],
    queryFn: async ({ pageParam = 1 }) => {
      // In production, this would be an actual API call
      const params = new URLSearchParams({
        page: pageParam.toString(),
        pageSize: pageSize.toString(),
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v !== undefined && v !== null)
        )
      });

      // Mock response
      const mockProducts: Product[] = Array(pageSize)
        .fill(null)
        .map((_, i) => ({
          id: `product-${pageParam}-${i}`,
          name: `Product ${pageParam}-${i}`,
          description: 'Product description',
          price: Math.random() * 100 + 10,
          originalPrice: Math.random() > 0.5 ? Math.random() * 150 + 50 : undefined,
          currency: 'USD',
          imageUrl: '/placeholder.png',
          images: ['/placeholder.png'],
          rating: Math.random() * 2 + 3,
          reviewCount: Math.floor(Math.random() * 1000),
          inStock: Math.random() > 0.1,
          isPrime: Math.random() > 0.5,
          sellerId: 'seller-1',
          categoryId: 'category-1',
          sku: `SKU-${pageParam}-${i}`,
          tags: [],
          attributes: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }));

      return {
        products: mockProducts,
        totalCount: 100,
        page: pageParam,
        pageSize,
        hasNextPage: pageParam < 5
      };
    },
    getNextPageParam: (lastPage) => (lastPage.hasNextPage ? lastPage.page + 1 : undefined),
    initialPageParam: 1
  });
};

// Fetch single product
export const useProduct = (productId: string) => {
  return useQuery({
    queryKey: ['nexmart-product', productId],
    queryFn: async () => {
      // In production, this would be an API call
      const mockProduct: Product = {
        id: productId,
        name: 'Sample Product',
        description:
          'This is a detailed product description with all the features and specifications.',
        price: 49.99,
        originalPrice: 79.99,
        currency: 'USD',
        imageUrl: '/placeholder.png',
        images: ['/placeholder.png', '/placeholder.png', '/placeholder.png'],
        rating: 4.5,
        reviewCount: 1234,
        inStock: true,
        stockCount: 50,
        isPrime: true,
        sellerId: 'seller-1',
        sellerName: 'Top Seller Store',
        categoryId: 'category-1',
        categoryName: 'Electronics',
        brandId: 'brand-1',
        brandName: 'Premium Brand',
        sku: `SKU-${productId}`,
        tags: ['bestseller', 'featured'],
        attributes: [
          { name: 'Color', value: 'Black' },
          { name: 'Size', value: 'Medium' },
          { name: 'Material', value: 'Premium Plastic' }
        ],
        variants: [
          { id: 'v1', name: 'Color', value: 'Black', inStock: true },
          { id: 'v2', name: 'Color', value: 'White', inStock: true },
          { id: 'v3', name: 'Color', value: 'Blue', inStock: false }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      return mockProduct;
    },
    enabled: !!productId
  });
};

// Fetch categories
export const useCategories = (parentId?: string) => {
  return useQuery({
    queryKey: ['nexmart-categories', parentId],
    queryFn: async () => {
      const mockCategories: Category[] = [
        { id: '1', name: 'Electronics', slug: 'electronics', icon: '📱', productCount: 5000 },
        { id: '2', name: 'Fashion', slug: 'fashion', icon: '👔', productCount: 8000 },
        { id: '3', name: 'Home & Garden', slug: 'home-garden', icon: '🏠', productCount: 3000 },
        { id: '4', name: 'Sports', slug: 'sports', icon: '⚽', productCount: 2000 },
        { id: '5', name: 'Books', slug: 'books', icon: '📚', productCount: 10000 },
        { id: '6', name: 'Toys', slug: 'toys', icon: '🧸', productCount: 1500 },
        { id: '7', name: 'Beauty', slug: 'beauty', icon: '💄', productCount: 4000 },
        { id: '8', name: 'Automotive', slug: 'automotive', icon: '🚗', productCount: 2500 }
      ];

      return mockCategories;
    }
  });
};

// Search products
export const useProductSearch = (query: string, filters: SearchFilters = {}) => {
  return useQuery({
    queryKey: ['nexmart-search', query, filters],
    queryFn: async () => {
      // Mock search result
      const mockResult: SearchResult = {
        products: [],
        totalCount: 0,
        page: 1,
        pageSize: 20,
        filters: {
          categories: [
            { id: '1', name: 'Electronics', count: 150 },
            { id: '2', name: 'Fashion', count: 80 }
          ],
          brands: [
            { id: '1', name: 'Brand A', count: 45 },
            { id: '2', name: 'Brand B', count: 30 }
          ],
          priceRange: { min: 0, max: 1000 }
        }
      };

      return mockResult;
    },
    enabled: query.length >= 2
  });
};

// Related products
export const useRelatedProducts = (productId: string, limit: number = 10) => {
  return useQuery({
    queryKey: ['nexmart-related-products', productId],
    queryFn: async () => {
      // Mock related products
      return [] as Product[];
    },
    enabled: !!productId
  });
};

// Trending products
export const useTrendingProducts = (limit: number = 10) => {
  return useQuery({
    queryKey: ['nexmart-trending-products', limit],
    queryFn: async () => {
      // Mock trending products
      return [] as Product[];
    }
  });
};

export default useProducts;
