'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronRight } from 'lucide-react';
import { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  variant?: 'default' | 'compact' | 'featured';
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, variant = 'default' }) => {
  if (variant === 'compact') {
    return (
      <Link href={`/miniapps/nexmart/categories/${category.slug}`}>
        <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg hover:shadow-md transition-shadow">
          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl">
                {category.icon || '📦'}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-gray-900 dark:text-gray-100 truncate">
              {category.name}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {category.productCount?.toLocaleString() || 0} items
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400" />
        </div>
      </Link>
    );
  }

  if (variant === 'featured') {
    return (
      <Link href={`/miniapps/nexmart/categories/${category.slug}`}>
        <div className="relative group overflow-hidden rounded-xl">
          <div className="relative aspect-[4/3]">
            {category.imageUrl ? (
              <Image
                src={category.imageUrl}
                alt={category.name}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-6xl">
                {category.icon || '📦'}
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
          </div>
          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-xl font-bold text-white mb-1">{category.name}</h3>
            <p className="text-sm text-gray-200">{category.description}</p>
            <span className="inline-flex items-center text-sm text-yellow-400 mt-2 group-hover:translate-x-1 transition-transform">
              Shop Now <ChevronRight className="w-4 h-4 ml-1" />
            </span>
          </div>
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <Link href={`/miniapps/nexmart/categories/${category.slug}`}>
      <div className="group bg-white dark:bg-gray-800 rounded-lg overflow-hidden hover:shadow-lg transition-shadow">
        <div className="relative aspect-square">
          {category.imageUrl ? (
            <Image
              src={category.imageUrl}
              alt={category.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center text-4xl">
              {category.icon || '📦'}
            </div>
          )}
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-yellow-600 transition-colors">
            {category.name}
          </h3>
          {category.productCount !== undefined && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {category.productCount.toLocaleString()} products
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

interface CategoryNavProps {
  categories: Category[];
  selectedSlug?: string;
  orientation?: 'horizontal' | 'vertical';
}

export const CategoryNav: React.FC<CategoryNavProps> = ({
  categories,
  selectedSlug,
  orientation = 'horizontal'
}) => {
  if (orientation === 'vertical') {
    return (
      <nav className="space-y-1">
        {categories.map((category) => (
          <Link
            key={category.id}
            href={`/miniapps/nexmart/categories/${category.slug}`}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              selectedSlug === category.slug
                ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
            }`}
          >
            <span className="text-xl">{category.icon || '📦'}</span>
            <span className="font-medium">{category.name}</span>
            {category.productCount !== undefined && (
              <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
                ({category.productCount})
              </span>
            )}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <Link
        href="/miniapps/nexmart/categories"
        className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
          !selectedSlug
            ? 'bg-yellow-400 text-black'
            : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
        }`}
      >
        All
      </Link>
      {categories.map((category) => (
        <Link
          key={category.id}
          href={`/miniapps/nexmart/categories/${category.slug}`}
          className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors ${
            selectedSlug === category.slug
              ? 'bg-yellow-400 text-black'
              : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
          }`}
        >
          <span>{category.icon}</span>
          <span>{category.name}</span>
        </Link>
      ))}
    </nav>
  );
};

export default CategoryCard;
