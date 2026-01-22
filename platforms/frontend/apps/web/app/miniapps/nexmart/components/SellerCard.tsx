'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Star, MapPin, Shield, MessageCircle, ChevronRight } from 'lucide-react';
import { Seller } from '../types';

interface SellerCardProps {
  seller: Seller;
  variant?: 'default' | 'compact' | 'inline';
}

export const SellerCard: React.FC<SellerCardProps> = ({ seller, variant = 'default' }) => {
  if (variant === 'inline') {
    return (
      <Link href={`/miniapps/nexmart/seller-store/${seller.id}`}>
        <div className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700">
            {seller.logoUrl ? (
              <Image
                src={seller.logoUrl}
                alt={seller.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-lg font-bold text-gray-500">
                {seller.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 truncate">
              {seller.name}
            </p>
            <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span>{seller.rating.toFixed(1)}</span>
              <span>·</span>
              <span>{seller.productCount} products</span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600" />
        </div>
      </Link>
    );
  }

  if (variant === 'compact') {
    return (
      <Link href={`/miniapps/nexmart/seller-store/${seller.id}`}>
        <div className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow group">
          <div className="relative w-16 h-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
            {seller.logoUrl ? (
              <Image
                src={seller.logoUrl}
                alt={seller.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-gray-500">
                {seller.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 group-hover:text-blue-600 truncate">
                {seller.name}
              </h3>
              {seller.isVerified && (
                <Shield className="w-4 h-4 text-blue-500" />
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mt-1">
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                {seller.rating.toFixed(1)}
              </span>
              <span>{seller.productCount} products</span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  // Default variant
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Header */}
      <div className="relative h-24 bg-gradient-to-r from-yellow-400 to-orange-500">
        {seller.bannerUrl && (
          <Image
            src={seller.bannerUrl}
            alt={`${seller.name} banner`}
            fill
            className="object-cover"
          />
        )}
      </div>

      {/* Content */}
      <div className="p-6 -mt-10 relative">
        <div className="flex items-end gap-4 mb-4">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-white dark:bg-gray-800 border-4 border-white dark:border-gray-800 shadow-lg">
            {seller.logoUrl ? (
              <Image
                src={seller.logoUrl}
                alt={seller.name}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-gray-500 bg-gray-200 dark:bg-gray-700">
                {seller.name.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0 pb-1">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 truncate">
                {seller.name}
              </h2>
              {seller.isVerified && (
                <Shield className="w-5 h-5 text-blue-500 flex-shrink-0" />
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {seller.rating.toFixed(1)}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center justify-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              Rating
            </p>
          </div>
          <div className="text-center border-x border-gray-200 dark:border-gray-700">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {seller.productCount.toLocaleString()}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Products</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {seller.followerCount?.toLocaleString() || 0}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Followers</p>
          </div>
        </div>

        {/* Location */}
        {seller.location && (
          <p className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 mb-4">
            <MapPin className="w-4 h-4" />
            {seller.location}
          </p>
        )}

        {/* Description */}
        {seller.description && (
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
            {seller.description}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            href={`/miniapps/nexmart/seller-store/${seller.id}`}
            className="flex-1 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg text-center transition-colors"
          >
            Visit Store
          </Link>
          <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
            <MessageCircle className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SellerCard;
