'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, Heart, Tag } from 'lucide-react';
import { CartItem as CartItemType } from '../types';
import { useCart } from '../hooks/useCart';

interface CartItemProps {
  item: CartItemType;
  onMoveToWishlist?: (productId: string) => void;
}

export const CartItem: React.FC<CartItemProps> = ({ item, onMoveToWishlist }) => {
  const { updateQuantity, removeFromCart, isLoading } = useCart();
  const [quantity, setQuantity] = useState(item.quantity);

  const handleQuantityChange = async (newQuantity: number) => {
    if (newQuantity < 1 || newQuantity > 99) return;
    setQuantity(newQuantity);
    await updateQuantity(item.productId, newQuantity);
  };

  const handleRemove = async () => {
    await removeFromCart(item.productId);
  };

  const savings = item.originalPrice 
    ? (item.originalPrice - item.price) * item.quantity 
    : 0;

  return (
    <div className="flex gap-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
      {/* Product Image */}
      <Link href={`/miniapps/nexmart/product-detail/${item.productId}`}>
        <div className="relative w-24 h-24 flex-shrink-0">
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className="object-cover rounded-md"
          />
        </div>
      </Link>

      {/* Product Details */}
      <div className="flex-1 min-w-0">
        <Link href={`/miniapps/nexmart/product-detail/${item.productId}`}>
          <h3 className="text-base font-medium text-gray-900 dark:text-gray-100 hover:text-blue-600 line-clamp-2">
            {item.name}
          </h3>
        </Link>

        {/* Stock Status */}
        <p className={`text-sm mt-1 ${item.inStock ? 'text-green-600' : 'text-red-600'}`}>
          {item.inStock ? 'In Stock' : 'Out of Stock'}
        </p>

        {/* Prime Badge */}
        {item.isPrime && (
          <p className="text-xs text-blue-600 mt-1">
            <span className="font-bold">Prime</span> FREE Delivery
          </p>
        )}

        {/* Price */}
        <div className="flex items-baseline gap-2 mt-2">
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            ${item.price.toFixed(2)}
          </span>
          {item.originalPrice && (
            <span className="text-sm text-gray-500 line-through">
              ${item.originalPrice.toFixed(2)}
            </span>
          )}
        </div>

        {/* Savings */}
        {savings > 0 && (
          <div className="flex items-center gap-1 text-green-600 text-sm mt-1">
            <Tag className="w-3 h-3" />
            <span>You save ${savings.toFixed(2)}</span>
          </div>
        )}

        {/* Quantity Controls & Actions */}
        <div className="flex items-center gap-4 mt-3">
          {/* Quantity Selector */}
          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
            <button
              onClick={() => handleQuantityChange(quantity - 1)}
              disabled={quantity <= 1 || isLoading}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-l-lg"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="px-4 py-2 font-medium text-gray-900 dark:text-gray-100">
              {quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(quantity + 1)}
              disabled={quantity >= 99 || isLoading}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 rounded-r-lg"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Divider */}
          <span className="text-gray-300 dark:text-gray-600">|</span>

          {/* Delete Button */}
          <button
            onClick={handleRemove}
            disabled={isLoading}
            className="text-sm text-red-600 hover:text-red-700 flex items-center gap-1 disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>

          {/* Divider */}
          <span className="text-gray-300 dark:text-gray-600">|</span>

          {/* Move to Wishlist */}
          <button
            onClick={() => onMoveToWishlist?.(item.productId)}
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            <Heart className="w-4 h-4" />
            Save for Later
          </button>
        </div>
      </div>

      {/* Subtotal */}
      <div className="text-right flex-shrink-0">
        <p className="text-lg font-bold text-gray-900 dark:text-white">
          ${(item.price * item.quantity).toFixed(2)}
        </p>
        {savings > 0 && (
          <p className="text-sm text-green-600">
            -${savings.toFixed(2)}
          </p>
        )}
      </div>
    </div>
  );
};

export default CartItem;
