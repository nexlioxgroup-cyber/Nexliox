'use client';

import React, { useState } from 'react';
import { CreditCard, Package, Star, Calendar, Clock, DollarSign, Filter, Search, Plus } from 'lucide-react';

// Mock data for purchases
const mockPurchases = [
  {
    id: '1',
    title: 'Premium Membership - Annual Plan',
    date: '2023-11-15',
    amount: '$59.99',
    status: 'active',
    nextBilling: '2024-11-15',
    channel: 'StreamSphere Pro',
    recurring: true,
  },
  {
    id: '2',
    title: 'Creator Support - $5/month',
    date: '2023-10-20',
    amount: '$5.00',
    status: 'active',
    nextBilling: '2023-12-20',
    channel: 'Web Dev Weekly',
    recurring: true,
  },
  {
    id: '3',
    title: 'Super Chat - Video #123',
    date: '2023-11-05',
    amount: '$10.00',
    status: 'completed',
    channel: 'Tech Reviews',
    recurring: false,
  },
  {
    id: '4',
    title: 'Premium Membership - Monthly Plan',
    date: '2023-09-10',
    amount: '$5.99',
    status: 'cancelled',
    channel: 'Design Masters',
    recurring: true,
  },
  {
    id: '5',
    title: 'Channel Membership - Tier 2',
    date: '2023-10-01',
    amount: '$9.99',
    status: 'active',
    nextBilling: '2023-12-01',
    channel: 'Animation Hub',
    recurring: true,
  },
  {
    id: '6',
    title: 'Merchandise Purchase',
    date: '2023-11-22',
    amount: '$24.99',
    status: 'completed',
    channel: 'Gaming Central',
    recurring: false,
  },
];

// Mock data for memberships
const mockMemberships = [
  {
    id: '1',
    channel: 'StreamSphere Pro',
    tier: 'Premium',
    joinDate: '2023-05-15',
    monthlyFee: '$5.99',
    benefits: ['Ad-free viewing', 'Exclusive content', 'Early access to videos', 'Special badges'],
    status: 'active',
    nextBilling: '2023-12-15',
  },
  {
    id: '2',
    channel: 'Web Dev Weekly',
    tier: 'Supporter',
    joinDate: '2023-07-20',
    monthlyFee: '$5.00',
    benefits: ['Special badge', 'Members-only chat', 'Monthly stickers'],
    status: 'active',
    nextBilling: '2023-12-20',
  },
  {
    id: '3',
    channel: 'Animation Hub',
    tier: 'Member',
    joinDate: '2023-08-01',
    monthlyFee: '$9.99',
    benefits: ['Ad-free viewing', 'Exclusive content', 'Early access', 'Members-only streams'],
    status: 'active',
    nextBilling: '2023-12-01',
  },
];

const StreamSpherePurchasesMembershipsPage = () => {
  const [purchases] = useState(mockPurchases);
  const [memberships] = useState(mockMemberships);
  const [activeTab, setActiveTab] = useState('purchases'); // purchases, memberships
  const [filteredPurchases, setFilteredPurchases] = useState(mockPurchases);
  const [filteredMemberships, setFilteredMemberships] = useState(mockMemberships);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, active, completed, cancelled

  const applyFilters = () => {
    let purchaseResult = [...purchases];
    let membershipResult = [...memberships];
    
    // Apply search filter
    if (searchQuery) {
      purchaseResult = purchaseResult.filter(purchase => 
        purchase.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        purchase.channel.toLowerCase().includes(searchQuery.toLowerCase())
      );
      membershipResult = membershipResult.filter(membership => 
        membership.channel.toLowerCase().includes(searchQuery.toLowerCase()) ||
        membership.tier.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply status filter to purchases
    if (filterStatus !== 'all') {
      purchaseResult = purchaseResult.filter(purchase => 
        purchase.status === filterStatus
      );
    }
    
    setFilteredPurchases(purchaseResult);
    setFilteredMemberships(membershipResult);
  };

  React.useEffect(() => {
    applyFilters();
  }, [purchases, memberships, searchQuery, filterStatus]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-600/20 text-green-400';
      case 'completed':
        return 'bg-blue-600/20 text-blue-400';
      case 'cancelled':
        return 'bg-gray-600/20 text-gray-400';
      default:
        return 'bg-gray-600/20 text-gray-400';
    }
  };

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Purchases & Memberships</h1>
      
      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'purchases'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Package className="h-5 w-5 inline mr-2" />
          Purchases
        </button>
        <button
          onClick={() => setActiveTab('memberships')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'memberships'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <Star className="h-5 w-5 inline mr-2" />
          Memberships
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search purchases or memberships..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            
            <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center">
              <Plus className="h-5 w-5 mr-1" />
              New Purchase
            </button>
          </div>
        </div>
      </div>

      {/* Purchases Tab */}
      {activeTab === 'purchases' && (
        <div className="space-y-4">
          {filteredPurchases.map((purchase) => (
            <div key={purchase.id} className="bg-gray-800 rounded-lg p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <Package className="h-5 w-5 text-red-500 mr-2" />
                    <h3 className="font-semibold text-white">{purchase.title}</h3>
                  </div>
                  <p className="text-gray-400 mb-2">Channel: {purchase.channel}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>Purchased: {purchase.date}</span>
                    </div>
                    <div className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      <span>Amount: {purchase.amount}</span>
                    </div>
                    {purchase.recurring && purchase.nextBilling && (
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        <span>Next billing: {purchase.nextBilling}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 flex flex-col items-end">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(purchase.status)}`}>
                    {purchase.status.charAt(0).toUpperCase() + purchase.status.slice(1)}
                  </span>
                  <button className="mt-2 text-red-500 hover:text-red-400 text-sm">
                    {purchase.recurring ? 'Manage Subscription' : 'View Details'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Memberships Tab */}
      {activeTab === 'memberships' && (
        <div className="space-y-4">
          {filteredMemberships.map((membership) => (
            <div key={membership.id} className="bg-gray-800 rounded-lg p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center mb-2">
                    <Star className="h-5 w-5 text-yellow-500 mr-2" />
                    <h3 className="font-semibold text-white">{membership.channel}</h3>
                    <span className="ml-3 px-2 py-1 bg-yellow-600/20 text-yellow-400 rounded-full text-xs">
                      {membership.tier} Member
                    </span>
                  </div>
                  <p className="text-gray-400 mb-2">Monthly fee: {membership.monthlyFee}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400 mb-3">
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>Joined: {membership.joinDate}</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Next billing: {membership.nextBilling}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium text-white mb-2">Benefits:</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {membership.benefits.map((benefit, index) => (
                        <li key={index} className="flex items-center text-gray-300">
                          <div className="w-1.5 h-1.5 bg-red-500 rounded-full mr-2"></div>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className="mt-4 md:mt-0 flex flex-col items-end">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(membership.status)}`}>
                    {membership.status.charAt(0).toUpperCase() + membership.status.slice(1)}
                  </span>
                  <button className="mt-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm">
                    Manage Membership
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {activeTab === 'purchases' && filteredPurchases.length === 0 && (
        <div className="text-center py-12">
          <Package className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No purchases found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'You haven\'t made any purchases yet'}
          </p>
        </div>
      )}

      {activeTab === 'memberships' && filteredMemberships.length === 0 && (
        <div className="text-center py-12">
          <Star className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No memberships found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'You haven\'t joined any channel memberships yet'}
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-8 bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              ${purchases
                .filter(p => p.status === 'active' && p.recurring)
                .reduce((sum, p) => sum + parseFloat(p.amount.replace('$', '')), 0)
                .toFixed(2)}
            </p>
            <p className="text-gray-400">Monthly Recurring</p>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {purchases.filter(p => p.status === 'active' && p.recurring).length}
            </p>
            <p className="text-gray-400">Active Subscriptions</p>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {memberships.filter(m => m.status === 'active').length}
            </p>
            <p className="text-gray-400">Active Memberships</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSpherePurchasesMembershipsPage;