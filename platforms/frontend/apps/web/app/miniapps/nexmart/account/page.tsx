'use client';

import React, { useState } from 'react';
import { 
  User, 
  Package, 
  CreditCard, 
  MapPin, 
  Heart, 
  ShoppingCart, 
  Star, 
  Shield, 
  Settings,
  Bell,
  Globe,
  Home,
  Phone,
  Award,
  BarChart3,
  TrendingUp,
  DollarSign,
  Package2,
  Calendar,
  ChevronRight,
  Plus
} from 'lucide-react';

const AccountDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for account statistics
  const accountStats = {
    orders: 24,
    itemsSaved: 15,
    spending: 1245.67,
    rewards: 125
  };

  // Mock recent orders
  const recentOrders = [
    { id: '112-1234567-7890123', date: 'Nov 15, 2023', status: 'Delivered', total: 194.97 },
    { id: '112-2345678-8901234', date: 'Oct 28, 2023', status: 'Delivered', total: 89.99 },
    { id: '112-3456789-9012345', date: 'Oct 10, 2023', status: 'Shipped', total: 159.98 }
  ];

  // Mock saved items
  const savedItems = [
    { id: 'p1', name: 'Wireless Bluetooth Headphones', price: 89.99, image: '/api/placeholder/100/100' },
    { id: 'p2', name: 'Smart Fitness Tracker Watch', price: 79.99, image: '/api/placeholder/100/100' },
    { id: 'p3', name: 'Stainless Steel Water Bottle', price: 24.99, image: '/api/placeholder/100/100' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Your Account</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Account Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mr-4">
                  <User className="h-8 w-8 text-gray-600" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">John Doe</h2>
                  <p className="text-sm text-gray-600">john.doe@example.com</p>
                </div>
              </div>
              
              <nav className="space-y-2">
                {[
                  { id: 'overview', label: 'Account Overview', icon: User },
                  { id: 'orders', label: 'Your Orders', icon: Package },
                  { id: 'addresses', label: 'Addresses', icon: MapPin },
                  { id: 'payment', label: 'Payment Methods', icon: CreditCard },
                  { id: 'prime', label: 'Prime Membership', icon: Shield },
                  { id: 'settings', label: 'Account Settings', icon: Settings },
                  { id: 'notifications', label: 'Notifications', icon: Bell },
                  { id: 'preferences', label: 'Preferences', icon: Globe },
                  { id: 'saved', label: 'Saved for Later', icon: Heart },
                  { id: 'reviews', label: 'Your Reviews', icon: Star },
                  { id: 'returns', label: 'Returns & Refunds', icon: Package2 },
                  { id: 'help', label: 'Help & Support', icon: Phone }
                ].map((item) => (
                  <button
                    key={item.id}
                    className={`w-full flex items-center px-4 py-3 rounded-lg text-left ${
                      activeTab === item.id
                        ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Account Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-3 bg-blue-100 rounded-lg mr-4">
                        <Package className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Orders</p>
                        <p className="text-2xl font-bold text-gray-900">{accountStats.orders}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-3 bg-green-100 rounded-lg mr-4">
                        <Heart className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Saved Items</p>
                        <p className="text-2xl font-bold text-gray-900">{accountStats.itemsSaved}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-3 bg-purple-100 rounded-lg mr-4">
                        <DollarSign className="h-6 w-6 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Spending</p>
                        <p className="text-2xl font-bold text-gray-900">${accountStats.spending.toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center">
                      <div className="p-3 bg-yellow-100 rounded-lg mr-4">
                        <Award className="h-6 w-6 text-yellow-600" />
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Rewards Points</p>
                        <p className="text-2xl font-bold text-gray-900">{accountStats.rewards}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Recent Orders */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View All
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      {recentOrders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                          <div>
                            <p className="font-medium text-gray-900">#{order.id}</p>
                            <p className="text-sm text-gray-600">{order.date}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">${order.total.toFixed(2)}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              order.status === 'Delivered' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Saved for Later */}
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex justify-between items-center mb-4">
                      <h2 className="text-lg font-bold text-gray-900">Saved for Later</h2>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                        View All
                      </button>
                    </div>
                    
                    <div className="space-y-4">
                      {savedItems.map((item) => (
                        <div key={item.id} className="flex items-center">
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            className="w-16 h-16 object-contain mr-4"
                          />
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 text-sm">{item.name}</h3>
                            <p className="text-sm font-bold text-gray-900">${item.price.toFixed(2)}</p>
                          </div>
                          <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-3 py-1 rounded text-sm">
                            Add to Cart
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Recommendations */}
                <div className="bg-white rounded-lg shadow p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Recommendations for You</h2>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { id: 'r1', name: 'Wireless Charging Pad', price: 29.99, image: '/api/placeholder/200/200' },
                      { id: 'r2', name: 'Bluetooth Speaker', price: 49.99, image: '/api/placeholder/200/200' },
                      { id: 'r3', name: 'Yoga Mat', price: 34.99, image: '/api/placeholder/200/200' },
                      { id: 'r4', name: 'Coffee Maker', price: 79.99, image: '/api/placeholder/200/200' }
                    ].map((item) => (
                      <div key={item.id} className="text-center">
                        <img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-32 object-contain mb-2"
                        />
                        <h3 className="text-sm font-medium text-gray-900 line-clamp-2">{item.name}</h3>
                        <p className="text-sm font-bold text-gray-900">${item.price.toFixed(2)}</p>
                        <button className="mt-2 text-blue-600 hover:text-blue-800 text-xs">
                          Add to Cart
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            
            {activeTab !== 'overview' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">
                  {[
                    { id: 'overview', label: 'Account Overview', icon: User },
                    { id: 'orders', label: 'Your Orders', icon: Package },
                    { id: 'addresses', label: 'Addresses', icon: MapPin },
                    { id: 'payment', label: 'Payment Methods', icon: CreditCard },
                    { id: 'prime', label: 'Prime Membership', icon: Shield },
                    { id: 'settings', label: 'Account Settings', icon: Settings },
                    { id: 'notifications', label: 'Notifications', icon: Bell },
                    { id: 'preferences', label: 'Preferences', icon: Globe },
                    { id: 'saved', label: 'Saved for Later', icon: Heart },
                    { id: 'reviews', label: 'Your Reviews', icon: Star },
                    { id: 'returns', label: 'Returns & Refunds', icon: Package2 },
                    { id: 'help', label: 'Help & Support', icon: Phone }
                  ].find(item => item.id === activeTab)?.label}
                </h2>
                
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    {[
                      { id: 'overview', label: 'Account Overview', icon: User },
                      { id: 'orders', label: 'Your Orders', icon: Package },
                      { id: 'addresses', label: 'Addresses', icon: MapPin },
                      { id: 'payment', label: 'Payment Methods', icon: CreditCard },
                      { id: 'prime', label: 'Prime Membership', icon: Shield },
                      { id: 'settings', label: 'Account Settings', icon: Settings },
                      { id: 'notifications', label: 'Notifications', icon: Bell },
                      { id: 'preferences', label: 'Preferences', icon: Globe },
                      { id: 'saved', label: 'Saved for Later', icon: Heart },
                      { id: 'reviews', label: 'Your Reviews', icon: Star },
                      { id: 'returns', label: 'Returns & Refunds', icon: Package2 },
                      { id: 'help', label: 'Help & Support', icon: Phone }
                    ].find(item => item.id === activeTab)?.icon({ className: "h-8 w-8 text-gray-400" })}
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {[
                      { id: 'overview', label: 'Account Overview', icon: User },
                      { id: 'orders', label: 'Your Orders', icon: Package },
                      { id: 'addresses', label: 'Addresses', icon: MapPin },
                      { id: 'payment', label: 'Payment Methods', icon: CreditCard },
                      { id: 'prime', label: 'Prime Membership', icon: Shield },
                      { id: 'settings', label: 'Account Settings', icon: Settings },
                      { id: 'notifications', label: 'Notifications', icon: Bell },
                      { id: 'preferences', label: 'Preferences', icon: Globe },
                      { id: 'saved', label: 'Saved for Later', icon: Heart },
                      { id: 'reviews', label: 'Your Reviews', icon: Star },
                      { id: 'returns', label: 'Returns & Refunds', icon: Package2 },
                      { id: 'help', label: 'Help & Support', icon: Phone }
                    ].find(item => item.id === activeTab)?.label}
                  </h3>
                  <p className="text-gray-600">
                    This section is under development. Content will be added soon.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountDashboardPage;