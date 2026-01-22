'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Settings, Shield, Plus, Search, Filter, MoreHorizontal, Calendar, Hash, Star, Eye, Edit3, Trash2 } from 'lucide-react';

const HiveSphereCommunityManagementPage = () => {
  const [activeTab, setActiveTab] = useState('my-communities');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  // Mock data for communities
  const myCommunities = [
    {
      id: 1,
      name: 'Tech Enthusiasts',
      description: 'A community for discussing the latest in technology and innovation',
      members: 12450,
      posts: 342,
      category: 'Technology',
      isPublic: true,
      isVerified: true,
      createdAt: '2022-01-15',
      role: 'Admin',
      coverImage: 'https://via.placeholder.com/800x200/3b82f6/ffffff?text=Tech+Community',
      avatar: 'https://via.placeholder.com/50x50/3b82f6/ffffff?text=TE',
    },
    {
      id: 2,
      name: 'Creative Writers',
      description: 'Share your stories, poems, and creative writing with fellow authors',
      members: 8750,
      posts: 210,
      category: 'Arts',
      isPublic: true,
      isVerified: false,
      createdAt: '2022-03-22',
      role: 'Admin',
      coverImage: 'https://via.placeholder.com/800x200/ef4444/ffffff?text=Writing+Community',
      avatar: 'https://via.placeholder.com/50x50/ef4444/ffffff?text=CW',
    },
    {
      id: 3,
      name: 'Fitness & Health',
      description: 'Achieve your fitness goals with our supportive community',
      members: 15600,
      posts: 521,
      category: 'Health',
      isPublic: false,
      isVerified: true,
      createdAt: '2022-05-10',
      role: 'Moderator',
      coverImage: 'https://via.placeholder.com/800x200/10b981/ffffff?text=Fitness+Community',
      avatar: 'https://via.placeholder.com/50x50/10b981/ffffff?text=FH',
    },
    {
      id: 4,
      name: 'Photography Lovers',
      description: 'Share your best shots and learn from other photographers',
      members: 9300,
      posts: 412,
      category: 'Arts',
      isPublic: true,
      isVerified: false,
      createdAt: '2022-07-18',
      role: 'Member',
      coverImage: 'https://via.placeholder.com/800x200/f59e0b/ffffff?text=Photo+Community',
      avatar: 'https://via.placeholder.com/50x50/f59e0b/ffffff?text=PL',
    },
  ];

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'technology', name: 'Technology' },
    { id: 'arts', name: 'Arts' },
    { id: 'health', name: 'Health' },
    { id: 'education', name: 'Education' },
    { id: 'business', name: 'Business' },
  ];

  const filteredCommunities = myCommunities.filter(community => {
    const matchesSearch = community.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          community.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || community.category.toLowerCase() === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCommunityAction = (action: string, communityId: number) => {
    console.log(`${action} action performed on community ${communityId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Community Management</h1>
            <p className="text-gray-600 mt-2">Manage your communities and membership</p>
          </div>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-4 h-4" />
            <span>Create Community</span>
          </button>
        </div>

        {/* Management Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            {[
              { id: 'my-communities', label: 'My Communities', icon: Users },
              { id: 'membership', label: 'My Membership', icon: MessageCircle },
              { id: 'moderation', label: 'Moderation Tools', icon: Shield },
              { id: 'settings', label: 'Community Settings', icon: Settings },
            ].map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <IconComponent className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search communities..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              <button className="flex items-center space-x-1 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
            </div>
          </div>
        </div>

        {/* Community Management Content */}
        <div>
          {/* My Communities Tab */}
          {activeTab === 'my-communities' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCommunities.map((community) => (
                <div key={community.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                  {/* Cover Image */}
                  <div className="h-32 overflow-hidden">
                    <img 
                      src={community.coverImage} 
                      alt={community.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Community Info */}
                  <div className="p-5">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <img 
                          src={community.avatar} 
                          alt={community.name} 
                          className="w-12 h-12 rounded-full border-2 border-white -mt-8"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold text-lg">{community.name}</h3>
                            {community.isVerified && (
                              <Star className="w-4 h-4 text-yellow-400 fill-current" />
                            )}
                          </div>
                          <p className="text-gray-500 text-sm">{community.category}</p>
                        </div>
                      </div>
                      <button className="p-1.5 rounded-full hover:bg-gray-100">
                        <MoreHorizontal className="w-5 h-5 text-gray-500" />
                      </button>
                    </div>
                    
                    <p className="text-gray-600 mt-3 text-sm">{community.description}</p>
                    
                    <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          <span>{community.members.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center">
                          <MessageCircle className="w-4 h-4 mr-1" />
                          <span>{community.posts}</span>
                        </div>
                      </div>
                      
                      <span className={`px-2 py-0.5 rounded-full text-xs ${
                        community.isPublic ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {community.isPublic ? 'Public' : 'Private'}
                      </span>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        community.role === 'Admin' ? 'bg-red-100 text-red-800' : 
                        community.role === 'Moderator' ? 'bg-blue-100 text-blue-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {community.role}
                      </span>
                      
                      <div className="flex space-x-2">
                        <button 
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                          onClick={() => handleCommunityAction('view', community.id)}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button 
                          className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                          onClick={() => handleCommunityAction('edit', community.id)}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* My Membership Tab */}
          {activeTab === 'membership' && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold">My Community Membership</h2>
              </div>
              <div className="divide-y divide-gray-200">
                {myCommunities.map((community) => (
                  <div key={community.id} className="p-6 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <img 
                        src={community.avatar} 
                        alt={community.name} 
                        className="w-12 h-12 rounded-full"
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{community.name}</h3>
                          {community.isVerified && (
                            <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          )}
                        </div>
                        <p className="text-gray-600 text-sm">{community.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-center">
                        <p className="font-medium">{community.members.toLocaleString()}</p>
                        <p className="text-gray-500 text-xs">Members</p>
                      </div>
                      <div className="text-center">
                        <p className="font-medium">{community.posts}</p>
                        <p className="text-gray-500 text-xs">Posts</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        community.role === 'Admin' ? 'bg-red-100 text-red-800' : 
                        community.role === 'Moderator' ? 'bg-blue-100 text-blue-800' : 
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {community.role}
                      </span>
                      <div className="flex space-x-2">
                        <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          View
                        </button>
                        <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Moderation Tools Tab */}
          {activeTab === 'moderation' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold mb-6">Moderation Tools</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                      <Shield className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-medium text-lg mb-2">Content Moderation</h3>
                    <p className="text-gray-600 mb-4">Review and manage reported content in your communities</p>
                    <button className="text-blue-600 hover:text-blue-800 font-medium">Manage Content</button>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <h3 className="font-medium text-lg mb-2">Member Management</h3>
                    <p className="text-gray-600 mb-4">Manage community members, roles, and permissions</p>
                    <button className="text-blue-600 hover:text-blue-800 font-medium">Manage Members</button>
                  </div>
                  
                  <div className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50 transition">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                      <Settings className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-medium text-lg mb-2">Community Settings</h3>
                    <p className="text-gray-600 mb-4">Configure community rules, privacy, and features</p>
                    <button className="text-blue-600 hover:text-blue-800 font-medium">Configure Settings</button>
                  </div>
                </div>
              </div>
              
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold mb-6">Recent Moderation Activity</h2>
                
                <div className="space-y-4">
                  {[
                    { id: 1, action: 'Removed inappropriate post', community: 'Tech Enthusiasts', moderator: 'You', time: '2 hours ago' },
                    { id: 2, action: 'Banned user for spam', community: 'General Discussion', moderator: 'Alex Johnson', time: '5 hours ago' },
                    { id: 3, action: 'Approved content report', community: 'Family Forum', moderator: 'You', time: '1 day ago' },
                    { id: 4, action: 'Updated community rules', community: 'Photography Lovers', moderator: 'Sam Smith', time: '2 days ago' },
                  ].map((activity) => (
                    <div key={activity.id} className="flex items-start border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                      <div className="p-2 bg-gray-100 rounded-full mr-3">
                        <Shield className="w-4 h-4 text-gray-600" />
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{activity.action}</p>
                        <p className="text-gray-600 text-sm">in {activity.community} • {activity.moderator}</p>
                        <p className="text-gray-400 text-xs mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Community Settings Tab */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-lg font-semibold mb-6">Community Settings</h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="font-medium mb-3">General Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Public Visibility</h4>
                          <p className="text-gray-600 text-sm">Allow anyone to find and join this community</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Post Approval</h4>
                          <p className="text-gray-600 text-sm">Require approval for all posts in this community</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-3">Membership Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Join Requests</h4>
                          <p className="text-gray-600 text-sm">Require approval for new members</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-gray-200">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-1" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Member Posts</h4>
                          <p className="text-gray-600 text-sm">Allow members to create posts</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="font-medium mb-3">Content Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Enable Polls</h4>
                          <p className="text-gray-600 text-sm">Allow members to create polls</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">Enable Events</h4>
                          <p className="text-gray-600 text-sm">Allow members to create events</p>
                        </div>
                        <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                          <span className="inline-block w-4 h-4 transform bg-white rounded-full translate-x-6" />
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-4">
                    <button className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition">
                      Save Settings
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HiveSphereCommunityManagementPage;