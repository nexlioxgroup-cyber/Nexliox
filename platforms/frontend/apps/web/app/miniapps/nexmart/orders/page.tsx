'use client';

import React, { useState } from 'react';
import { 
  Package, 
  Search, 
  Filter, 
  Star, 
  ChevronRight,
  Calendar,
  MapPin,
  Truck,
  RotateCcw,
  Plus
} from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  orderNumber: string;
  date: string;
  status: 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';
  total: number;
  items: OrderItem[];
  deliveryAddress: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
}

const mockOrders: Order[] = [
  {
    id: 'o1',
    orderNumber: '112-1234567-7890123',
    date: 'Nov 15, 2023',
    status: 'Delivered',
    total: 194.97,
    items: [
      {
        id: 'oi1',
        name: 'Wireless Bluetooth Headphones',
        price: 89.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      },
      {
        id: 'oi2',
        name: 'Smart Fitness Tracker Watch',
        price: 79.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      }
    ],
    deliveryAddress: '123 Main St, New York, NY 10001',
    estimatedDelivery: 'Nov 16, 2023',
    trackingNumber: '1Z999AA1234567890'
  },
  {
    id: 'o2',
    orderNumber: '112-2345678-8901234',
    date: 'Oct 28, 2023',
    status: 'Delivered',
    total: 89.99,
    items: [
      {
        id: 'oi3',
        name: 'Stainless Steel Water Bottle',
        price: 24.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      },
      {
        id: 'oi4',
        name: 'Wireless Charging Pad',
        price: 34.99,
        quantity: 2,
        image: '/api/placeholder/100/100'
      }
    ],
    deliveryAddress: '123 Main St, New York, NY 10001',
    estimatedDelivery: 'Oct 30, 2023',
    trackingNumber: '1Z999AA9876543210'
  },
  {
    id: 'o3',
    orderNumber: '112-3456789-9012345',
    date: 'Oct 10, 2023',
    status: 'Shipped',
    total: 159.98,
    items: [
      {
        id: 'oi5',
        name: 'Yoga Mat with Carrying Strap',
        price: 39.99,
        quantity: 2,
        image: '/api/placeholder/100/100'
      },
      {
        id: 'oi6',
        name: 'Bluetooth Portable Speaker',
        price: 59.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      }
    ],
    deliveryAddress: '123 Main St, New York, NY 10001',
    estimatedDelivery: 'Oct 12, 2023',
    trackingNumber: '1Z999AA1122334455'
  },
  {
    id: 'o4',
    orderNumber: '112-4567890-0123456',
    date: 'Sep 22, 2023',
    status: 'Cancelled',
    total: 199.99,
    items: [
      {
        id: 'oi7',
        name: 'Ergonomic Office Chair',
        price: 199.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      }
    ],
    deliveryAddress: '123 Main St, New York, NY 10001'
  },
  {
    id: 'o5',
    orderNumber: '112-5678901-1234567',
    date: 'Aug 5, 2023',
    status: 'Delivered',
    total: 29.99,
    items: [
      {
        id: 'oi8',
        name: 'Organic Cotton T-Shirt',
        price: 29.99,
        quantity: 1,
        image: '/api/placeholder/100/100'
      }
    ],
    deliveryAddress: '123 Main St, New York, NY 10001',
    estimatedDelivery: 'Aug 7, 2023',
    trackingNumber: '1Z999AA5566778899'
  }
];

const OrdersListPage = () => {
  const [orders, setOrders] = useState<Order[]>(mockOrders);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  const filteredOrders = orders.filter(order => {
    const matchesStatus = filterStatus === 'all' || order.status.toLowerCase() === filterStatus.toLowerCase();
    const matchesSearch = order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          order.items.some(item => item.name.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const statusCounts = {
    all: orders.length,
    delivered: orders.filter(o => o.status === 'Delivered').length,
    shipped: orders.filter(o => o.status === 'Shipped').length,
    processing: orders.filter(o => o.status === 'Processing').length,
    cancelled: orders.filter(o => o.status === 'Cancelled').length
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-800';
      case 'Shipped': return 'bg-blue-100 text-blue-800';
      case 'Processing': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Orders</h1>
        
        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search orders by order number or item name..."
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                className="flex items-center border border-gray-300 rounded-lg px-3 py-2"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-5 w-5 mr-1" />
                <span>Filters</span>
              </button>
            </div>
          </div>
        </div>
        
        {/* Status Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap gap-4">
            {['all', 'delivered', 'shipped', 'processing', 'cancelled'].map((status) => (
              <button
                key={status}
                className={`px-4 py-2 rounded-full text-sm font-medium ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setFilterStatus(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)} ({statusCounts[status as keyof typeof statusCounts]})
              </button>
            ))}
          </div>
        </div>
        
        {/* Orders List */}
        <div className="space-y-6">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-12 text-center">
              <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-600 mb-6">You don't have any orders matching your search criteria.</p>
              <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-3 rounded-lg font-medium">
                Continue Shopping
              </button>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                    <div>
                      <div className="flex items-center">
                        <h3 className="text-lg font-bold text-gray-900 mr-3">Order #{order.orderNumber}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-1">Placed on {order.date}</p>
                    </div>
                    <div className="mt-2 md:mt-0">
                      <p className="text-lg font-bold text-gray-900">Total: ${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                  
                  {/* Order Items */}
                  <div className="mb-6">
                    <h4 className="font-medium text-gray-900 mb-3">Items in this order</h4>
                    <div className="space-y-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-16 h-16 object-contain mr-4"
                          />
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">{item.name}</h5>
                            <p className="text-gray-600">Quantity: {item.quantity}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">${(item.price * item.quantity).toFixed(2)}</p>
                            <p className="text-gray-600">${item.price.toFixed(2)} each</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Order Details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Delivery Information</h4>
                      <div className="flex items-start">
                        <MapPin className="h-5 w-5 text-gray-500 mt-0.5 mr-2" />
                        <div>
                          <p className="text-gray-600">{order.deliveryAddress}</p>
                          {order.estimatedDelivery && (
                            <p className="text-gray-600 mt-1">Estimated delivery: {order.estimatedDelivery}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">Tracking Information</h4>
                      {order.trackingNumber ? (
                        <div className="flex items-center">
                          <Truck className="h-5 w-5 text-gray-500 mr-2" />
                          <div>
                            <p className="text-gray-600">Tracking #: {order.trackingNumber}</p>
                            <button className="text-blue-600 hover:text-blue-800 text-sm mt-1">
                              Track Package
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-gray-600">Tracking information not available</p>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Order Actions */}
                <div className="bg-gray-50 px-6 py-4 flex flex-wrap gap-3">
                  <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-medium">
                    View Order Details
                  </button>
                  {order.status === 'Delivered' && (
                    <>
                      <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium">
                        Write a Review
                      </button>
                      <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium">
                        Return or Replace Items
                      </button>
                    </>
                  )}
                  {order.status !== 'Cancelled' && (
                    <button className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium">
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
        
        {/* Load More Button */}
        <div className="mt-8 text-center">
          <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium hover:bg-gray-50">
            Load More Orders
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrdersListPage;