'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, Package, MapPin, ChevronRight, RefreshCcw, MessageCircle } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderCardProps {
  order: Order;
  onTrack?: (orderId: string) => void;
  onReorder?: (orderId: string) => void;
  onContact?: (orderId: string) => void;
}

const getStatusConfig = (status: OrderStatus) => {
  const configs: Record<OrderStatus, { color: string; label: string; bgColor: string }> = {
    pending: { color: 'text-yellow-600', label: 'Pending', bgColor: 'bg-yellow-100 dark:bg-yellow-900/30' },
    confirmed: { color: 'text-blue-600', label: 'Confirmed', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
    processing: { color: 'text-purple-600', label: 'Processing', bgColor: 'bg-purple-100 dark:bg-purple-900/30' },
    shipped: { color: 'text-indigo-600', label: 'Shipped', bgColor: 'bg-indigo-100 dark:bg-indigo-900/30' },
    out_for_delivery: { color: 'text-cyan-600', label: 'Out for Delivery', bgColor: 'bg-cyan-100 dark:bg-cyan-900/30' },
    delivered: { color: 'text-green-600', label: 'Delivered', bgColor: 'bg-green-100 dark:bg-green-900/30' },
    cancelled: { color: 'text-red-600', label: 'Cancelled', bgColor: 'bg-red-100 dark:bg-red-900/30' },
    returned: { color: 'text-gray-600', label: 'Returned', bgColor: 'bg-gray-100 dark:bg-gray-700' },
    refunded: { color: 'text-orange-600', label: 'Refunded', bgColor: 'bg-orange-100 dark:bg-orange-900/30' }
  };
  return configs[status] || configs.pending;
};

export const OrderCard: React.FC<OrderCardProps> = ({ order, onTrack, onReorder, onContact }) => {
  const statusConfig = getStatusConfig(order.status);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
      {/* Order Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <p className="text-gray-500 dark:text-gray-400">Order placed</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {new Date(order.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Total</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              ${order.total.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-gray-500 dark:text-gray-400">Ship to</p>
            <p className="font-medium text-gray-900 dark:text-gray-100">
              {order.shippingAddress.name}
            </p>
          </div>
        </div>
        <div className="text-sm">
          <p className="text-gray-500 dark:text-gray-400">Order # {order.orderNumber}</p>
          <Link
            href={`/miniapps/nexmart/orders/${order.id}`}
            className="text-blue-600 hover:underline flex items-center gap-1"
          >
            View order details <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Status */}
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusConfig.bgColor} ${statusConfig.color}`}>
            {statusConfig.label}
          </span>
          {order.estimatedDelivery && order.status !== 'delivered' && order.status !== 'cancelled' && (
            <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
              <Clock className="w-4 h-4" />
              Expected by {new Date(order.estimatedDelivery).toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'short',
                day: 'numeric'
              })}
            </span>
          )}
          {order.trackingNumber && (
            <span className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400">
              <Package className="w-4 h-4" />
              {order.trackingNumber}
            </span>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div className="px-6 py-4">
        <div className="space-y-4">
          {order.items.slice(0, 3).map((item) => (
            <Link
              key={item.id}
              href={`/miniapps/nexmart/product-detail/${item.productId}`}
              className="flex gap-4 group"
            >
              <div className="relative w-20 h-20 flex-shrink-0">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  className="object-cover rounded-md"
                />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 dark:text-gray-100 group-hover:text-blue-600 line-clamp-2">
                  {item.name}
                </h4>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Qty: {item.quantity} × ${item.price.toFixed(2)}
                </p>
              </div>
            </Link>
          ))}
          {order.items.length > 3 && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              +{order.items.length - 3} more items
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-3 px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
        {order.status === 'shipped' || order.status === 'out_for_delivery' ? (
          <button
            onClick={() => onTrack?.(order.id)}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors"
          >
            <MapPin className="w-4 h-4" />
            Track Package
          </button>
        ) : null}
        {order.status === 'delivered' && (
          <button
            onClick={() => onReorder?.(order.id)}
            className="flex items-center gap-2 px-4 py-2 bg-yellow-400 hover:bg-yellow-500 text-black font-medium rounded-lg transition-colors"
          >
            <RefreshCcw className="w-4 h-4" />
            Buy Again
          </button>
        )}
        <button
          onClick={() => onContact?.(order.id)}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          Contact Seller
        </button>
        <Link
          href={`/miniapps/nexmart/orders/${order.id}/invoice`}
          className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          View Invoice
        </Link>
      </div>
    </div>
  );
};

export default OrderCard;
