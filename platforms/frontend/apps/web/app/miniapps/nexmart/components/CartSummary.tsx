'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingCart, Truck, Shield, Tag } from 'lucide-react';
import { useCart } from '../hooks/useCart';

export const CartSummary: React.FC = () => {
  const { items, totalItems, subtotal, savings, isLoading } = useCart();

  const shippingThreshold = 35;
  const remainingForFreeShipping = Math.max(0, shippingThreshold - subtotal);
  const qualifiesForFreeShipping = subtotal >= shippingThreshold;

  if (items.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <div className="text-center">
          <ShoppingCart className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Your cart is empty
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Add items to your cart to see them here
          </p>
          <Link
            href="/miniapps/nexmart"
            className="inline-block px-6 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg transition-colors"
          >
            Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 sticky top-4">
      {/* Free Shipping Progress */}
      {!qualifiesForFreeShipping && (
        <div className="mb-6">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
            <Truck className="w-4 h-4" />
            <span>Add ${remainingForFreeShipping.toFixed(2)} for FREE shipping</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div
              className="bg-green-500 h-2 rounded-full transition-all"
              style={{ width: `${Math.min(100, (subtotal / shippingThreshold) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {qualifiesForFreeShipping && (
        <div className="mb-6 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center gap-2">
          <Truck className="w-5 h-5 text-green-600" />
          <span className="text-sm text-green-700 dark:text-green-400 font-medium">
            Your order qualifies for FREE Shipping!
          </span>
        </div>
      )}

      {/* Order Summary */}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
        Order Summary
      </h3>

      <div className="space-y-3 mb-4">
        <div className="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Items ({totalItems}):</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>

        {savings > 0 && (
          <div className="flex justify-between text-green-600">
            <span className="flex items-center gap-1">
              <Tag className="w-4 h-4" />
              Savings:
            </span>
            <span>-${savings.toFixed(2)}</span>
          </div>
        )}

        <div className="flex justify-between text-gray-600 dark:text-gray-400">
          <span>Shipping:</span>
          <span>{qualifiesForFreeShipping ? 'FREE' : 'Calculated at checkout'}</span>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
          <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
            <span>Order Total:</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Checkout Button */}
      <Link
        href="/miniapps/nexmart/checkout"
        className="block w-full py-3 bg-yellow-400 hover:bg-yellow-500 text-black font-semibold rounded-lg text-center transition-colors"
      >
        Proceed to Checkout
      </Link>

      {/* Security Badge */}
      <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <Shield className="w-4 h-4" />
        <span>Secure checkout powered by Stripe</span>
      </div>

      {/* Prime Benefits */}
      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <p className="text-xs text-blue-700 dark:text-blue-400">
          <span className="font-bold">Prime members</span> get FREE Same-Day or One-Day delivery on eligible items.
        </p>
      </div>
    </div>
  );
};

export default CartSummary;
