'use client';

import React, { useState } from 'react';
import { 
  Package, 
  Calendar, 
  DollarSign, 
  Clock, 
  AlertTriangle,
  Check,
  X,
  Edit3,
  Plus,
  RotateCcw
} from 'lucide-react';

interface Subscription {
  id: string;
  name: string;
  price: number;
  frequency: string;
  nextDelivery: string;
  status: 'Active' | 'Paused' | 'Cancelled';
  items: string[];
  totalOrders: number;
  nextCharge: string;
}

const mockSubscriptions: Subscription[] = [
  {
    id: 'sub1',
    name: 'NexMart Fresh Subscription',
    price: 29.99,
    frequency: 'Monthly',
    nextDelivery: 'Jan 15, 2024',
    status: 'Active',
    items: ['Organic Vegetables', 'Fresh Fruits', 'Dairy Products'],
    totalOrders: 12,
    nextCharge: 'Jan 15, 2024'
  },
  {
    id: 'sub2',
    name: 'Coffee & Tea Monthly',
    price: 19.99,
    frequency: 'Monthly',
    nextDelivery: 'Jan 20, 2024',
    status: 'Active',
    items: ['Premium Coffee Beans', 'Assorted Teas'],
    totalOrders: 8,
    nextCharge: 'Jan 20, 2024'
  },
  {
    id: 'sub3',
    name: 'Pet Care Essentials',
    price: 49.99,
    frequency: 'Bi-weekly',
    nextDelivery: 'Jan 18, 2024',
    status: 'Paused',
    items: ['Pet Food', 'Toys', 'Grooming Supplies'],
    totalOrders: 6,
    nextCharge: 'Jan 18, 2024'
  }
];

const SubscriptionsPage = () => {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(mockSubscriptions);
  const [isAdding, setIsAdding] = useState(false);
  const [newSubscription, setNewSubscription] = useState({
    name: '',
    price: 0,
    frequency: 'Monthly',
    nextDelivery: '',
    items: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewSubscription(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSubscription = (e: React.FormEvent) => {
    e.preventDefault();
    const newSub: Subscription = {
      id: `sub${subscriptions.length + 1}`,
      name: newSubscription.name,
      price: newSubscription.price,
      frequency: newSubscription.frequency,
      nextDelivery: newSubscription.nextDelivery,
      status: 'Active',
      items: newSubscription.items.split(',').map(item => item.trim()),
      totalOrders: 0,
      nextCharge: newSubscription.nextDelivery
    };
    setSubscriptions([...subscriptions, newSub]);
    setNewSubscription({
      name: '',
      price: 0,
      frequency: 'Monthly',
      nextDelivery: '',
      items: ''
    });
    setIsAdding(false);
  };

  const toggleSubscriptionStatus = (id: string) => {
    setSubscriptions(subscriptions.map(sub => 
      sub.id === id 
        ? { 
            ...sub, 
            status: sub.status === 'Active' ? 'Paused' : 
                   sub.status === 'Paused' ? 'Active' : sub.status 
          } 
        : sub
    ));
  };

  const cancelSubscription = (id: string) => {
    setSubscriptions(subscriptions.map(sub => 
      sub.id === id ? { ...sub, status: 'Cancelled' } : sub
    ));
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Paused': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Subscriptions</h1>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900">Your Subscriptions</h2>
            <button
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
              onClick={() => setIsAdding(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Subscription
            </button>
          </div>
          
          {isAdding && (
            <form onSubmit={handleAddSubscription} className="mb-6 p-4 border border-gray-200 rounded-lg">
              <h3 className="font-bold text-gray-900 mb-4">Create New Subscription</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subscription Name</label>
                  <input
                    type="text"
                    name="name"
                    value={newSubscription.name}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Weekly Groceries"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    name="price"
                    value={newSubscription.price}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Frequency</label>
                  <select
                    name="frequency"
                    value={newSubscription.frequency}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Weekly">Weekly</option>
                    <option value="Bi-weekly">Bi-weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Quarterly">Quarterly</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Next Delivery Date</label>
                  <input
                    type="date"
                    name="nextDelivery"
                    value={newSubscription.nextDelivery}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Items (comma separated)</label>
                  <input
                    type="text"
                    name="items"
                    value={newSubscription.items}
                    onChange={handleInputChange}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Organic Vegetables, Fresh Fruits, Dairy Products"
                    required
                  />
                </div>
              </div>
              <div className="mt-4 flex space-x-3">
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                >
                  Create Subscription
                </button>
                <button
                  type="button"
                  className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium"
                  onClick={() => setIsAdding(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscription</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Frequency</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Next Delivery</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                          <Package className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{subscription.name}</div>
                          <div className="text-sm text-gray-500">{subscription.items.join(', ')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(subscription.status)}`}>
                        {subscription.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 text-gray-500 mr-1" />
                        <span>{subscription.price.toFixed(2)}/{subscription.frequency === 'Monthly' ? 'mo' : subscription.frequency === 'Weekly' ? 'wk' : 'bi-wk'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subscription.frequency}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-gray-500 mr-1" />
                        <span>{subscription.nextDelivery}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        {subscription.status !== 'Cancelled' && (
                          <button
                            onClick={() => toggleSubscriptionStatus(subscription.id)}
                            className={`${
                              subscription.status === 'Active' 
                                ? 'text-yellow-600 hover:text-yellow-900' 
                                : 'text-green-600 hover:text-green-900'
                            }`}
                          >
                            {subscription.status === 'Active' ? 'Pause' : 'Resume'}
                          </button>
                        )}
                        {subscription.status !== 'Cancelled' && (
                          <button
                            onClick={() => cancelSubscription(subscription.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Cancel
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
        
        {/* Subscription Benefits */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 rounded-lg mr-4">
                <Package className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Subscriptions</p>
                <p className="text-2xl font-bold text-gray-900">
                  {subscriptions.filter(s => s.status === 'Active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 rounded-lg mr-4">
                <DollarSign className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Monthly Savings</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(subscriptions.filter(s => s.status === 'Active').reduce((sum, sub) => sum + sub.price, 0) * 0.15).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 rounded-lg mr-4">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Next Delivery</p>
                <p className="text-2xl font-bold text-gray-900">
                  {subscriptions.length > 0 
                    ? new Date(Math.min(...subscriptions.filter(s => s.status === 'Active').map(s => new Date(s.nextDelivery).getTime()))).toLocaleDateString() 
                    : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Subscription Management Tips */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Subscription Management Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h3 className="font-medium text-blue-900 mb-2">Pause When Needed</h3>
              <p className="text-sm text-blue-800">
                Pause your subscription if you're going on vacation or don't need deliveries for a while. 
                Resume anytime without losing your subscription benefits.
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h3 className="font-medium text-green-900 mb-2">Update Items</h3>
              <p className="text-sm text-green-800">
                Customize your subscription boxes to include items that match your changing needs and preferences.
              </p>
            </div>
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h3 className="font-medium text-yellow-900 mb-2">Skip Deliveries</h3>
              <p className="text-sm text-yellow-800">
                Skip a delivery if you have enough supplies without canceling your subscription completely.
              </p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h3 className="font-medium text-purple-900 mb-2">Manage Payment</h3>
              <p className="text-sm text-purple-800">
                Update payment methods and billing information to ensure uninterrupted service.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionsPage;