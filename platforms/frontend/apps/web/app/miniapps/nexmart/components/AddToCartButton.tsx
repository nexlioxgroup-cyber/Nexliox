'use client';

import React, { useState } from 'react';
import { Plus, Minus, ShoppingCart, Heart, Zap, Share2 } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../hooks/useCart';
import { useWishlist } from '../hooks/useWishlist';

interface AddToCartButtonProps {
  product: Product;
  variant?: 'default' | 'large' | 'compact';
  showQuantity?: boolean;
  maxQuantity?: number;
}

export const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  product,
  variant = 'default',
  showQuantity = true,
  maxQuantity = 10
}) => {
  const [quantity, setQuantity] = useState(1);
  const { addToCart, isLoading } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const handleQuantityChange = (delta: number) => {
    setQuantity((prev) => Math.min(Math.max(1, prev + delta), maxQuantity));
  };

  const handleAddToCart = async () => {
    await addToCart(product.id, quantity);
  };

  const handleBuyNow = async () => {
    await addToCart(product.id, quantity);
    window.location.href = '/miniapps/nexmart/checkout';
  };

  if (!product.inStock) {
    return (
      <div className="space-y-3">
        <button
          disabled
          className="w-full py-3 bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-semibold rounded-lg cursor-not-allowed"
        >
          Out of Stock
        </button>
        <button
          onClick={() => toggleWishlist(product.id)}
          className="w-full py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-red-500 text-red-500' : ''}`} />
          {isInWishlist(product.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
        </button>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        onClick={handleAddToCart}
        disabled={isLoading}
        className="p-2 bg-yellow-400 hover:bg-yellow-500 text-black rounded-lg disabled:opacity-50 transition-colors"
        aria-label="Add to cart"
      >
        <ShoppingCart className="w-5 h-5" />
      </button>
    );
  }

  if (variant === 'large') {
    return (
      <div className="space-y-4">
        {/* Quantity Selector */}
        {showQuantity && (
          <div className="flex items-center gap-4">
            <span className="text-gray-700 dark:text-gray-300 font-medium">Quantity:</span>
            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
              <button
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-l-lg transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-16 text-center font-semibold text-gray-900 dark:text-gray-100">
                {quantity}
              </span>
              <button
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= maxQuantity}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-r-lg transition-colors"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {product.stockCount ? `${product.stockCount} available` : 'In Stock'}
            </span>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleAddToCart}
            disabled={isLoading}
            className="flex-1 py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            Add to Cart
          </button>
          <button
            onClick={() => toggleWishlist(product.id)}
            className={`p-3 border rounded-lg transition-colors ${
              isInWishlist(product.id)
                ? 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-500'
                : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
            aria-label="Add to wishlist"
          >
            <Heart className={`w-5 h-5 ${isInWishlist(product.id) ? 'fill-current' : ''}`} />
          </button>
          <button
            className="p-3 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Share"
          >
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        {/* Buy Now Button */}
        <button
          onClick={handleBuyNow}
          disabled={isLoading}
          className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
        >
          <Zap className="w-5 h-5" />
          Buy Now
        </button>

        {/* Prime Delivery Info */}
        {product.isPrime && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-400">
              <span className="font-bold">Prime</span> members get FREE Same-Day or One-Day delivery.
              Order within <span className="text-green-600 font-medium">2 hrs 15 mins</span> for delivery tomorrow.
            </p>
          </div>
        )}
      </div>
    );
  }

  // Default variant
  return (
    <div className="flex gap-2">
      {showQuantity && (
        <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
          <button
            onClick={() => handleQuantityChange(-1)}
            disabled={quantity <= 1}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-l-lg"
            aria-label="Decrease quantity"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="w-10 text-center font-medium text-gray-900 dark:text-gray-100">
            {quantity}
          </span>
          <button
            onClick={() => handleQuantityChange(1)}
            disabled={quantity >= maxQuantity}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-r-lg"
            aria-label="Increase quantity"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      )}
      <button
        onClick={handleAddToCart}
        disabled={isLoading}
        className="flex-1 py-2 px-4 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 transition-colors"
      >
        <ShoppingCart className="w-5 h-5" />
        Add to Cart
      </button>
    </div>
  );
};

export default AddToCartButton;
