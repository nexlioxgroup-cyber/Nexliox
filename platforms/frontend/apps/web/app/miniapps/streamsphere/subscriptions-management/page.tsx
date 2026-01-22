'use client';

import React, { useState } from 'react';
import { User, Users, Bell, X, Search, Filter, Settings, Eye, EyeOff } from 'lucide-react';

// Mock data for subscriptions
const mockSubscriptions = [
  {
    id: '1',
    name: 'Web Dev Pro',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=WD',
    subscribers: '1.2M',
    isSubscribed: true,
    notifications: 'all',
    isHidden: false,
  },
  {
    id: '2',
    name: 'React Masters',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RM',
    subscribers: '850K',
    isSubscribed: true,
    notifications: 'all',
    isHidden: false,
  },
  {
    id: '3',
    name: 'Next.js Weekly',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=NJ',
    subscribers: '520K',
    isSubscribed: true,
    notifications: 'all',
    isHidden: true,
  },
  {
    id: '4',
    name: 'JavaScript Guru',
    avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=JG',
    subscribers: '2.1M',
    isSubscribed: true,
    notifications: 'mentions',
    isHidden: false,
  },
  {
    id: '5',
    name: 'CSS Wizardry',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=CW',
    subscribers: '450K',
    isSubscribed: true,
    notifications: 'none',
    isHidden: false,
  },
  {
    id: '6',
    name: 'UI/UX Insights',
    avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=UI',
    subscribers: '320K',
    isSubscribed: true,
    notifications: 'all',
    isHidden: false,
  },
  {
    id: '7',
    name: 'Frontend Daily',
    avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=FD',
    subscribers: '780K',
    isSubscribed: true,
    notifications: 'all',
    isHidden: true,
  },
  {
    id: '8',
    name: 'Backend Basics',
    avatar: 'https://via.placeholder.com/40x40/14b8a6/ffffff?text=BB',
    subscribers: '290K',
    isSubscribed: true,
    notifications: 'mentions',
    isHidden: false,
  },
];

const StreamSphereSubscriptionsManagementPage = () => {
  const [subscriptions, setSubscriptions] = useState(mockSubscriptions);
  const [filteredSubscriptions, setFilteredSubscriptions] = useState(mockSubscriptions);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all'); // all, hidden, notifications-all, notifications-mentions, notifications-none
  const [sortBy, setSortBy] = useState('name'); // name, subscribers

  const handleUnsubscribe = (id: string) => {
    setSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, isSubscribed: false } : sub
    ));
    setFilteredSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, isSubscribed: false } : sub
    ));
  };

  const handleToggleNotifications = (id: string, level: string) => {
    setSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, notifications: level } : sub
    ));
    setFilteredSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, notifications: level } : sub
    ));
  };

  const handleToggleHidden = (id: string) => {
    setSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, isHidden: !sub.isHidden } : sub
    ));
    setFilteredSubscriptions(prev => prev.map(sub => 
      sub.id === id ? { ...sub, isHidden: !sub.isHidden } : sub
    ));
  };

  const applyFilters = () => {
    let result = [...subscriptions];
    
    // Apply search filter
    if (searchQuery) {
      result = result.filter(sub => 
        sub.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply category filter
    if (filter !== 'all') {
      if (filter === 'hidden') {
        result = result.filter(sub => sub.isHidden);
      } else if (filter.startsWith('notifications')) {
        const notificationLevel = filter.split('-')[1];
        result = result.filter(sub => sub.notifications === notificationLevel);
      }
    }
    
    // Apply sort
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else {
        return parseInt(b.subscribers) - parseInt(a.subscribers);
      }
    });
    
    setFilteredSubscriptions(result);
  };

  React.useEffect(() => {
    applyFilters();
  }, [subscriptions, searchQuery, filter, sortBy]);

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Subscriptions Management</h1>
      
      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search subscriptions..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="all">All Subscriptions</option>
              <option value="hidden">Hidden Subscriptions</option>
              <option value="notifications-all">All Notifications</option>
              <option value="notifications-mentions">Mentions Only</option>
              <option value="notifications-none">No Notifications</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              <option value="name">Sort by Name</option>
              <option value="subscribers">Sort by Subscribers</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subscriptions List */}
      <div className="space-y-4">
        {filteredSubscriptions.map((sub) => (
          <div key={sub.id} className="bg-gray-800 rounded-lg p-4 flex items-center">
            <img 
              src={sub.avatar} 
              alt={sub.name} 
              className="w-12 h-12 rounded-full mr-4"
            />
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-white">{sub.name}</h3>
                  <p className="text-gray-400 text-sm">{sub.subscribers} subscribers</p>
                </div>
                
                <div className="flex items-center space-x-3">
                  {sub.isHidden ? (
                    <button
                      onClick={() => handleToggleHidden(sub.id)}
                      className="flex items-center text-gray-400 hover:text-white"
                    >
                      <Eye className="h-5 w-5 mr-1" />
                      <span>Show</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleToggleHidden(sub.id)}
                      className="flex items-center text-gray-400 hover:text-white"
                    >
                      <EyeOff className="h-5 w-5 mr-1" />
                      <span>Hide</span>
                    </button>
                  )}
                  
                  <select
                    value={sub.notifications}
                    onChange={(e) => handleToggleNotifications(sub.id, e.target.value)}
                    className="bg-gray-700 text-white rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-red-600"
                  >
                    <option value="all">All Notifications</option>
                    <option value="mentions">Mentions Only</option>
                    <option value="none">No Notifications</option>
                  </select>
                  
                  <button
                    onClick={() => handleUnsubscribe(sub.id)}
                    className="text-red-500 hover:text-red-400 flex items-center"
                  >
                    <X className="h-5 w-5 mr-1" />
                    <span>Unsubscribe</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {filteredSubscriptions.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No subscriptions found</h3>
          <p className="text-gray-400">
            {searchQuery ? 'Try a different search term' : 'You haven\'t subscribed to any channels yet'}
          </p>
        </div>
      )}

      {/* Summary Stats */}
      <div className="mt-8 bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-white mb-4">Subscription Summary</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {subscriptions.filter(s => s.isSubscribed).length}
            </p>
            <p className="text-gray-400">Total Subscriptions</p>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {subscriptions.filter(s => s.isHidden).length}
            </p>
            <p className="text-gray-400">Hidden Channels</p>
          </div>
          
          <div className="bg-gray-700 rounded-lg p-4 text-center">
            <p className="text-2xl font-bold text-white">
              {subscriptions.filter(s => s.notifications === 'all').length}
            </p>
            <p className="text-gray-400">Notifications On</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereSubscriptionsManagementPage;