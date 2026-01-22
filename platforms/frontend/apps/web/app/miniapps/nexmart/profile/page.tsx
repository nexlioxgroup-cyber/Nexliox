'use client';

import React, { useState } from 'react';
import { Star, ShoppingCart, Package, Shield, RotateCcw, Headphones, MapPin, Heart, Share, Truck, User, Settings, Award, Calendar, Clock } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  phone: '+1 (555) 123-4567',
  location: 'San Francisco, CA',
  joinDate: 'March 2020',
  orders: 128,
  reviews: 45,
  wishlist: 23,
  verified: true,
};

// Mock data for user orders
const mockOrders = [
  { 
    id: 'ORD-001', 
    date: '2023-12-15',
    items: 3,
    total: 89.99,
    status: 'Delivered',
    statusColor: 'bg-green-100 text-green-800',
    estimatedDelivery: '2023-12-18',
    tracking: 'TRK123456789'
  },
  { 
    id: 'ORD-002', 
    date: '2023-12-10',
    items: 1,
    total: 199.99,
    status: 'Shipped',
    statusColor: 'bg-blue-100 text-blue-800',
    estimatedDelivery: '2023-12-15',
    tracking: 'TRK987654321'
  },
  { 
    id: 'ORD-003', 
    date: '2023-12-05',
    items: 2,
    total: 129.99,
    status: 'Processing',
    statusColor: 'bg-yellow-100 text-yellow-800',
    estimatedDelivery: '2023-12-12',
    tracking: 'TRK456789123'
  },
];

const NexMartProfilePage = () => {
  const [user] = useState(userProfile);
  const [orders] = useState(mockOrders);
  const [activeTab, setActiveTab] = useState('orders');
  const [editMode, setEditMode] = useState(false);

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="flex flex-col lg:flex-row">
        {/* Left Sidebar */}
        <div className="lg:w-1/4 mb-6 lg:mb-0 lg:pr-6">
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-4">
                <img 
                  src="https://via.placeholder.com/100x100/6366f1/ffffff?text=AJ" 
                  alt={user.name} 
                  className="w-24 h-24 rounded-full"
                />
                <button className="absolute bottom-0 right-0 bg-yellow-400 rounded-full p-2">
                  <Settings className="h-4 w-4 text-gray-900" />
                </button>
              </div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <p className="text-gray-600">{user.email}</p>
              {user.verified && (
                <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded-full mt-2 flex items-center">
                  <Award className="h-3 w-3 mr-1" />
                  Verified Customer
                </span>
              )}
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <User className="h-5 w-5 mr-3 text-gray-600" />
                <span>Account Settings</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <MapPin className="h-5 w-5 mr-3 text-gray-600" />
                <span>Addresses</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <Headphones className="h-5 w-5 mr-3 text-gray-600" />
                <span>Customer Service</span>
              </div>
              <div className="flex items-center p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                <Shield className="h-5 w-5 mr-3 text-gray-600" />
                <span>Security</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Main Content */}
        <div className="lg:w-3/4">
          <div className="bg-white rounded-lg border border-gray-300 mb-6">
            <div className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <h1 className="text-2xl font-bold">Your Account</h1>
                <button 
                  onClick={() => setEditMode(!editMode)}
                  className="mt-4 md:mt-0 bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-medium"
                >
                  {editMode ? 'Cancel' : 'Edit Profile'}
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="font-bold mb-3">Personal Information</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                      {editMode ? (
                        <input 
                          type="text" 
                          defaultValue={user.name}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      ) : (
                        <p className="text-gray-900">{user.name}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                      {editMode ? (
                        <input 
                          type="email" 
                          defaultValue={user.email}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      ) : (
                        <p className="text-gray-900">{user.email}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      {editMode ? (
                        <input 
                          type="tel" 
                          defaultValue={user.phone}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      ) : (
                        <p className="text-gray-900">{user.phone}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                      {editMode ? (
                        <input 
                          type="text" 
                          defaultValue={user.location}
                          className="w-full p-2 border border-gray-300 rounded-lg"
                        />
                      ) : (
                        <p className="text-gray-900">{user.location}</p>
                      )}
                    </div>
                  </div>
                </div>
                
                <div>
                  <h2 className="font-bold mb-3">Account Details</h2>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Member Since</label>
                      <p className="text-gray-900">{user.joinDate}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Total Orders</label>
                      <p className="text-gray-900">{user.orders}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Reviews Written</label>
                      <p className="text-gray-900">{user.reviews}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Wishlist Items</label>
                      <p className="text-gray-900">{user.wishlist}</p>
                    </div>
                  </div>
                </div>
              </div>
              
              {editMode && (
                <div className="mt-6 flex justify-end">
                  <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-6 py-2 rounded-lg font-medium">
                    Save Changes
                  </button>
                </div>
              )}
            </div>
          </div>
          
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-300 mb-6">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'orders'
                  ? 'border-b-2 border-yellow-500 text-yellow-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Package className="h-4 w-4 inline mr-1" />
              My Orders
            </button>
            <button
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'reviews'
                  ? 'border-b-2 border-yellow-500 text-yellow-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Star className="h-4 w-4 inline mr-1" />
              My Reviews
            </button>
            <button
              onClick={() => setActiveTab('wishlist')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'wishlist'
                  ? 'border-b-2 border-yellow-500 text-yellow-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Heart className="h-4 w-4 inline mr-1" />
              Wishlist
            </button>
            <button
              onClick={() => setActiveTab('returns')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'returns'
                  ? 'border-b-2 border-yellow-500 text-yellow-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <RotateCcw className="h-4 w-4 inline mr-1" />
              Returns & Refunds
            </button>
          </div>
          
          {/* Content */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white rounded-lg border border-gray-300 p-6">
                  <div className="flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                      <h3 className="font-bold text-lg">Order #{order.id}</h3>
                      <p className="text-gray-600">Placed on {order.date}</p>
                    </div>
                    <div className="mt-2 md:mt-0">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${order.statusColor}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-gray-500">Items</p>
                      <p className="font-medium">{order.items} item(s)</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Total</p>
                      <p className="font-medium">${order.total}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Estimated Delivery</p>
                      <p className="font-medium">{order.estimatedDelivery}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button className="bg-yellow-400 hover:bg-yellow-500 text-gray-900 px-4 py-2 rounded-lg font-medium">
                      Track Package
                    </button>
                    <button className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium">
                      View Details
                    </button>
                    <button className="bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg font-medium">
                      Reorder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {activeTab === 'reviews' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Your Reviews</h2>
              <p className="text-gray-600">You haven't written any reviews yet.</p>
            </div>
          )}
          
          {activeTab === 'wishlist' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Your Wishlist</h2>
              <p className="text-gray-600">Your wishlist is empty. Start adding items you like!</p>
            </div>
          )}
          
          {activeTab === 'returns' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Returns & Refunds</h2>
              <p className="text-gray-600">No recent returns. If you need to return an item, you can start the process here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NexMartProfilePage;