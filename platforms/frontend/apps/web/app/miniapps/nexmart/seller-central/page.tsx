'use client';

import { useState } from 'react';
import { Package, ShoppingCart, DollarSign, Users, TrendingUp, BarChart3, Settings, Bell, MessageSquare, Calendar, MapPin, Star, Eye, Filter, Search } from 'lucide-react';

interface Order {
  id: string;
  customer: string;
  date: string;
  amount: number;
  status: 'pending' | 'shipped' | 'delivered' | 'cancelled';
  items: number;
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  sold: number;
  rating: number;
}

interface Review {
  id: string;
  customer: string;
  rating: number;
  comment: string;
  date: string;
  product: string;
}

const SellerCentralDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [searchQuery, setSearchQuery] = useState('');

  const orders: Order[] = [
    { id: 'ORD-001', customer: 'John Smith', date: '2023-11-15', amount: 129.99, status: 'delivered', items: 2 },
    { id: 'ORD-002', customer: 'Sarah Johnson', date: '2023-11-14', amount: 89.50, status: 'shipped', items: 1 },
    { id: 'ORD-003', customer: 'Mike Williams', date: '2023-11-14', amount: 249.99, status: 'pending', items: 3 },
    { id: 'ORD-004', customer: 'Emily Davis', date: '2023-11-13', amount: 59.99, status: 'delivered', items: 1 },
    { id: 'ORD-005', customer: 'Robert Brown', date: '2023-11-12', amount: 199.99, status: 'cancelled', items: 2 },
  ];

  const products: Product[] = [
    { id: 'PROD-001', name: 'Wireless Headphones', price: 89.99, stock: 45, sold: 120, rating: 4.5 },
    { id: 'PROD-002', name: 'Smart Watch', price: 199.99, stock: 23, sold: 85, rating: 4.7 },
    { id: 'PROD-003', name: 'Bluetooth Speaker', price: 59.99, stock: 67, sold: 92, rating: 4.3 },
    { id: 'PROD-004', name: 'Laptop Stand', price: 39.99, stock: 34, sold: 78, rating: 4.6 },
    { id: 'PROD-005', name: 'Phone Charger', price: 19.99, stock: 120, sold: 200, rating: 4.2 },
  ];

  const reviews: Review[] = [
    { id: 'REV-001', customer: 'John Smith', rating: 5, comment: 'Great product, works perfectly!', date: '2023-11-15', product: 'Wireless Headphones' },
    { id: 'REV-002', customer: 'Sarah Johnson', rating: 4, comment: 'Good quality but took longer to ship', date: '2023-11-14', product: 'Smart Watch' },
    { id: 'REV-003', customer: 'Mike Williams', rating: 5, comment: 'Exceeded my expectations', date: '2023-11-13', product: 'Bluetooth Speaker' },
    { id: 'REV-004', customer: 'Emily Davis', rating: 3, comment: 'Average product, could be better', date: '2023-11-12', product: 'Laptop Stand' },
    { id: 'REV-005', customer: 'Robert Brown', rating: 4, comment: 'Good value for money', date: '2023-11-11', product: 'Phone Charger' },
  ];

  const stats = {
    totalSales: 24567.89,
    totalOrders: 342,
    totalProducts: 45,
    totalReviews: 128
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Seller Central Dashboard</h1>
              <p className="text-gray-600">Manage your products, orders, and business performance</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search orders, products, customers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <button className="p-2 rounded-lg hover:bg-gray-100">
                <Bell className="w-6 h-6 text-gray-600" />
              </button>
              <button className="p-2 rounded-lg hover:bg-gray-100">
                <Settings className="w-6 h-6 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <h2 className="font-semibold text-gray-900 mb-4">Navigation</h2>
              <ul className="space-y-2">
                <li>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'overview' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <BarChart3 className="w-5 h-5" />
                    <span>Overview</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('products')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'products' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <Package className="w-5 h-5" />
                    <span>Products</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'orders' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>Orders</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('reviews')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'reviews' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <Star className="w-5 h-5" />
                    <span>Reviews</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'analytics' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <TrendingUp className="w-5 h-5" />
                    <span>Analytics</span>
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setActiveTab('messages')}
                    className={`w-full text-left px-4 py-2 rounded-lg flex items-center gap-3 ${
                      activeTab === 'messages' ? 'bg-blue-100 text-blue-800' : 'hover:bg-gray-100'
                    }`}
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>Messages</span>
                  </button>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mt-6">
              <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100">
                  + Add New Product
                </button>
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100">
                  + Create Promotion
                </button>
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100">
                  View Reports
                </button>
                <button className="w-full text-left px-4 py-2 rounded-lg hover:bg-gray-100">
                  Manage Inventory
                </button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'overview' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600">Total Sales</p>
                        <p className="text-2xl font-bold text-gray-900">${stats.totalSales.toLocaleString()}</p>
                        <p className="text-sm text-green-600 mt-1">+12.5% from last month</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                        <DollarSign className="w-6 h-6 text-green-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600">Total Orders</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalOrders}</p>
                        <p className="text-sm text-green-600 mt-1">+8.3% from last month</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                        <ShoppingCart className="w-6 h-6 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600">Active Products</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                        <p className="text-sm text-gray-600 mt-1">0% from last month</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                        <Package className="w-6 h-6 text-purple-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-600">Reviews</p>
                        <p className="text-2xl font-bold text-gray-900">{stats.totalReviews}</p>
                        <p className="text-sm text-green-600 mt-1">+5.2% from last month</p>
                      </div>
                      <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                        <Star className="w-6 h-6 text-yellow-600" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
                      <button className="text-blue-600 hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                      {orders.slice(0, 4).map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{order.id}</p>
                            <p className="text-sm text-gray-600">{order.customer}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">${order.amount.toFixed(2)}</p>
                            <p className="text-sm text-gray-600">{order.date}</p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                            order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-semibold text-gray-900">Top Products</h2>
                      <button className="text-blue-600 hover:underline">View All</button>
                    </div>
                    <div className="space-y-4">
                      {products.slice(0, 4).map((product) => (
                        <div key={product.id} className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gray-200 rounded flex items-center justify-center">
                            <Package className="w-6 h-6 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{product.name}</p>
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-gray-600">${product.price.toFixed(2)}</span>
                              <span className="text-sm text-gray-500">•</span>
                              <span className="text-sm text-gray-600">{product.sold} sold</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium text-gray-900">{product.stock}</p>
                            <p className="text-sm text-gray-600">in stock</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Reviews</h2>
                    <button className="text-blue-600 hover:underline">View All</button>
                  </div>
                  <div className="space-y-4">
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              <p className="font-medium text-gray-900">{review.customer}</p>
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <Star 
                                    key={i} 
                                    className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`} 
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-600 mb-2">{review.comment}</p>
                            <p className="text-sm text-gray-500">{review.product} • {review.date}</p>
                          </div>
                          <button className="p-2 rounded-lg hover:bg-gray-100">
                            <Eye className="w-5 h-5 text-gray-600" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'products' && (
              <div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h2 className="text-xl font-semibold text-gray-900">Your Products</h2>
                    <div className="flex gap-3">
                      <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        + Add New Product
                      </button>
                      <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Filter className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left p-4">Product</th>
                        <th className="text-left p-4">Price</th>
                        <th className="text-left p-4">Stock</th>
                        <th className="text-left p-4">Sold</th>
                        <th className="text-left p-4">Rating</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr key={product.id} className="border-t border-gray-200 hover:bg-gray-50">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-gray-200 rounded flex items-center justify-center">
                                <Package className="w-6 h-6 text-gray-600" />
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{product.name}</p>
                                <p className="text-sm text-gray-600">{product.id}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">${product.price.toFixed(2)}</td>
                          <td className="p-4">{product.stock}</td>
                          <td className="p-4">{product.sold}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span>{product.rating}</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <button className="text-blue-600 hover:underline mr-3">Edit</button>
                            <button className="text-red-600 hover:underline">Delete</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h2 className="text-xl font-semibold text-gray-900">Recent Orders</h2>
                    <div className="flex gap-3">
                      <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Filter className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left p-4">Order ID</th>
                        <th className="text-left p-4">Customer</th>
                        <th className="text-left p-4">Date</th>
                        <th className="text-left p-4">Amount</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Items</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order) => (
                        <tr key={order.id} className="border-t border-gray-200 hover:bg-gray-50">
                          <td className="p-4 font-medium text-gray-900">{order.id}</td>
                          <td className="p-4">{order.customer}</td>
                          <td className="p-4">{order.date}</td>
                          <td className="p-4">${order.amount.toFixed(2)}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                              order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                            </span>
                          </td>
                          <td className="p-4">{order.items}</td>
                          <td className="p-4">
                            <button className="text-blue-600 hover:underline mr-3">View</button>
                            <button className="text-gray-600 hover:underline">Track</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div>
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <h2 className="text-xl font-semibold text-gray-900">Product Reviews</h2>
                    <div className="flex gap-3">
                      <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                        <Filter className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left p-4">Customer</th>
                        <th className="text-left p-4">Product</th>
                        <th className="text-left p-4">Rating</th>
                        <th className="text-left p-4">Comment</th>
                        <th className="text-left p-4">Date</th>
                        <th className="text-left p-4">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((review) => (
                        <tr key={review.id} className="border-t border-gray-200 hover:bg-gray-50">
                          <td className="p-4 font-medium text-gray-900">{review.customer}</td>
                          <td className="p-4">{review.product}</td>
                          <td className="p-4">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                              <span>{review.rating}</span>
                            </div>
                          </td>
                          <td className="p-4 max-w-xs truncate">{review.comment}</td>
                          <td className="p-4">{review.date}</td>
                          <td className="p-4">
                            <button className="text-blue-600 hover:underline mr-3">Reply</button>
                            <button className="text-red-600 hover:underline">Remove</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SellerCentralDashboard;