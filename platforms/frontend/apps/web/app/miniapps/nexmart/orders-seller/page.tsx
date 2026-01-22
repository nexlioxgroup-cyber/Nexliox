'use client';

import { useState } from 'react';
import { Package, ShoppingCart, DollarSign, Users, TrendingUp, BarChart3, Settings, Bell, MessageSquare, Calendar, MapPin, Star, Eye, Filter, Search, Truck, Package2, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  total: number;
}

interface Order {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  items: number;
  trackingNumber?: string;
  shippingAddress: string;
  itemsList: OrderItem[];
}

const SellerOrders = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const orders: Order[] = [
    {
      id: 'ORD-001',
      customer: 'John Smith',
      date: '2023-11-15',
      amount: 129.99,
      status: 'delivered',
      items: 2,
      trackingNumber: '1Z999AA1234567890',
      shippingAddress: '123 Main St, New York, NY 10001',
      itemsList: [
        { id: '1', name: 'Wireless Headphones', sku: 'WH-001', price: 89.99, quantity: 1, total: 89.99 },
        { id: '2', name: 'Phone Case', sku: 'PC-001', price: 19.99, quantity: 2, total: 39.99 }
      ]
    },
    {
      id: 'ORD-002',
      customer: 'Sarah Johnson',
      date: '2023-11-14',
      amount: 89.50,
      status: 'shipped',
      items: 1,
      trackingNumber: '1Z999AA1234567891',
      shippingAddress: '456 Oak Ave, Los Angeles, CA 90001',
      itemsList: [
        { id: '3', name: 'Smart Watch', sku: 'SW-001', price: 89.50, quantity: 1, total: 89.50 }
      ]
    },
    {
      id: 'ORD-003',
      customer: 'Mike Williams',
      date: '2023-11-14',
      amount: 249.99,
      status: 'processing',
      items: 3,
      shippingAddress: '789 Pine Rd, Chicago, IL 60001',
      itemsList: [
        { id: '4', name: 'Laptop Stand', sku: 'LS-001', price: 39.99, quantity: 1, total: 39.99 },
        { id: '5', name: 'Wireless Mouse', sku: 'WM-001', price: 29.99, quantity: 2, total: 59.98 },
        { id: '6', name: 'USB Cable', sku: 'UC-001', price: 19.99, quantity: 1, total: 19.99 }
      ]
    },
    {
      id: 'ORD-004',
      customer: 'Emily Davis',
      date: '2023-11-13',
      amount: 59.99,
      status: 'pending',
      items: 1,
      shippingAddress: '321 Elm St, Houston, TX 77001',
      itemsList: [
        { id: '7', name: 'Bluetooth Speaker', sku: 'BS-001', price: 59.99, quantity: 1, total: 59.99 }
      ]
    },
    {
      id: 'ORD-005',
      customer: 'Robert Brown',
      date: '2023-11-12',
      amount: 199.99,
      status: 'cancelled',
      items: 2,
      shippingAddress: '654 Maple Dr, Phoenix, AZ 85001',
      itemsList: [
        { id: '8', name: 'Gaming Keyboard', sku: 'GK-001', price: 89.99, quantity: 1, total: 89.99 },
        { id: '9', name: 'Gaming Mouse', sku: 'GM-001', price: 59.99, quantity: 1, total: 59.99 }
      ]
    },
    {
      id: 'ORD-006',
      customer: 'Jennifer Wilson',
      date: '2023-11-11',
      amount: 149.97,
      status: 'returned',
      items: 3,
      shippingAddress: '987 Cedar Ln, Philadelphia, PA 19001',
      itemsList: [
        { id: '10', name: 'Tablet', sku: 'TB-001', price: 99.99, quantity: 1, total: 99.99 },
        { id: '11', name: 'Tablet Case', sku: 'TC-001', price: 29.99, quantity: 1, total: 29.99 },
        { id: '12', name: 'Screen Protector', sku: 'SP-001', price: 19.99, quantity: 1, total: 19.99 }
      ]
    }
  ];

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          order.customer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = activeTab === 'all' || order.status === activeTab;
    
    return matchesSearch && matchesStatus;
  });

  const statusCounts = {
    all: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    cancelled: orders.filter(o => o.status === 'cancelled').length,
    returned: orders.filter(o => o.status === 'returned').length
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      case 'returned': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />;
      case 'processing': return <Package2 className="w-4 h-4" />;
      case 'shipped': return <Truck className="w-4 h-4" />;
      case 'delivered': return <CheckCircle className="w-4 h-4" />;
      case 'cancelled': return <AlertCircle className="w-4 h-4" />;
      case 'returned': return <Package className="w-4 h-4" />;
      default: return <Package className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Seller Orders</h1>
              <p className="text-gray-600">Manage and track your orders</p>
            </div>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Export Orders
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Order Status Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex overflow-x-auto gap-4 pb-2 hide-scrollbar">
            {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'].map((status) => (
              <button
                key={status}
                onClick={() => setActiveTab(status)}
                className={`px-4 py-2 rounded-lg whitespace-nowrap flex items-center gap-2 ${
                  activeTab === status
                    ? 'bg-blue-100 text-blue-800 font-medium'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {getStatusIcon(status)}
                <span className="capitalize">{status}</span>
                <span className="bg-gray-200 text-gray-800 text-xs px-2 py-1 rounded-full">
                  {statusCounts[status as keyof typeof statusCounts]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search orders by ID or customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-80"
              />
            </div>
            <div className="flex gap-3">
              <select className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                <option>Sort by Date (Newest)</option>
                <option>Sort by Date (Oldest)</option>
                <option>Sort by Amount (High to Low)</option>
                <option>Sort by Amount (Low to High)</option>
              </select>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Orders Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4">Order ID</th>
                  <th className="text-left p-4">Customer</th>
                  <th className="text-left p-4">Date</th>
                  <th className="text-left p-4">Items</th>
                  <th className="text-left p-4">Amount</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-t border-gray-200 hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-900">{order.id}</td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium">{order.customer}</p>
                        <p className="text-sm text-gray-600">Order: {order.items} items</p>
                      </div>
                    </td>
                    <td className="p-4 text-gray-600">{order.date}</td>
                    <td className="p-4 text-gray-600">{order.items}</td>
                    <td className="p-4 font-medium">${order.amount.toFixed(2)}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedOrder(order)}
                          className="p-2 rounded-lg hover:bg-gray-100"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        {order.status === 'pending' && (
                          <button className="p-2 rounded-lg hover:bg-blue-100 text-blue-600">
                            <Package2 className="w-4 h-4" />
                          </button>
                        )}
                        {order.status === 'processing' && (
                          <button className="p-2 rounded-lg hover:bg-indigo-100 text-indigo-600">
                            <Truck className="w-4 h-4" />
                          </button>
                        )}
                        {order.status === 'shipped' && order.trackingNumber && (
                          <button className="p-2 rounded-lg hover:bg-green-100 text-green-600">
                            <Truck className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="text-gray-600">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredOrders.length}</span> of{' '}
            <span className="font-medium">{filteredOrders.length}</span> results
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              1
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              2
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              3
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
                  <p className="text-gray-600">Order ID: {selectedOrder.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Name:</span> {selectedOrder.customer}</p>
                    <p><span className="font-medium">Email:</span> customer@example.com</p>
                    <p><span className="font-medium">Phone:</span> (555) 123-4567</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Order Information</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Order Date:</span> {selectedOrder.date}</p>
                    <p><span className="font-medium">Status:</span> 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedOrder.status)}`}>
                        {getStatusIcon(selectedOrder.status)}
                        {selectedOrder.status.charAt(0).toUpperCase() + selectedOrder.status.slice(1)}
                      </span>
                    </p>
                    <p><span className="font-medium">Total Amount:</span> ${selectedOrder.amount.toFixed(2)}</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Shipping Address</h3>
                <p className="text-gray-700">{selectedOrder.shippingAddress}</p>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left p-4">Product</th>
                        <th className="text-left p-4">SKU</th>
                        <th className="text-left p-4">Price</th>
                        <th className="text-left p-4">Quantity</th>
                        <th className="text-left p-4">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.itemsList.map((item) => (
                        <tr key={item.id} className="border-t border-gray-200">
                          <td className="p-4 font-medium">{item.name}</td>
                          <td className="p-4 text-gray-600">{item.sku}</td>
                          <td className="p-4">${item.price.toFixed(2)}</td>
                          <td className="p-4">{item.quantity}</td>
                          <td className="p-4 font-medium">${item.total.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                {selectedOrder.status === 'pending' && (
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Process Order
                  </button>
                )}
                {selectedOrder.status === 'processing' && (
                  <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                    Mark as Shipped
                  </button>
                )}
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default SellerOrders;