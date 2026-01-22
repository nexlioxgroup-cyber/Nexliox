'use client';

import { useState } from 'react';
import { Users, Search, Plus, Bell, Mail, Briefcase, Building, MapPin, Calendar, Link as LinkIcon, Heart, MessageCircle, Share, MoreHorizontal, ChevronRight } from 'lucide-react';

const GroupsPage = () => {
  const [activeTab, setActiveTab] = useState<'my' | 'suggested' | 'all'>('my');
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for groups
  const myGroups = [
    {
      id: 'g1',
      name: 'Software Engineers Network',
      members: 12500,
      posts: 342,
      description: 'A community for software engineers to share knowledge and opportunities',
      category: 'Technology',
      isMember: true,
      isModerator: false,
      avatar: 'https://via.placeholder.com/50x50/3b82f6/ffffff?text=SE',
    },
    {
      id: 'g2',
      name: 'Product Management Masters',
      members: 8750,
      posts: 189,
      description: 'For product managers to discuss best practices and industry trends',
      category: 'Business',
      isMember: true,
      isModerator: true,
      avatar: 'https://via.placeholder.com/50x50/ef4444/ffffff?text=PM',
    },
    {
      id: 'g3',
      name: 'Data Science Professionals',
      members: 15600,
      posts: 421,
      description: 'A group for data scientists and analysts to share insights',
      category: 'Data & Analytics',
      isMember: true,
      isModerator: false,
      avatar: 'https://via.placeholder.com/50x50/10b981/ffffff?text=DS',
    },
  ];

  const suggestedGroups = [
    {
      id: 'g4',
      name: 'Marketing Innovators',
      members: 9800,
      posts: 234,
      description: 'For marketing professionals to discuss innovative strategies',
      category: 'Marketing',
      isMember: false,
      avatar: 'https://via.placeholder.com/50x50/8b5cf6/ffffff?text=MI',
    },
    {
      id: 'g5',
      name: 'UX/UI Designers Collective',
      members: 11200,
      posts: 301,
      description: 'A community for designers to share work and get feedback',
      category: 'Design',
      isMember: false,
      avatar: 'https://via.placeholder.com/50x50/f97316/ffffff?text=UX',
    },
    {
      id: 'g6',
      name: 'Startup Founders Network',
      members: 7500,
      posts: 156,
      description: 'Connecting startup founders and entrepreneurs',
      category: 'Entrepreneurship',
      isMember: false,
      avatar: 'https://via.placeholder.com/50x50/06b6d4/ffffff?text=SF',
    },
  ];

  const filteredMyGroups = myGroups.filter(group => 
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSuggestedGroups = suggestedGroups.filter(group => 
    group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    group.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Groups</h1>
          <p className="text-gray-600">Connect with professionals in your field of interest</p>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div className="relative w-full md:w-1/3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search groups..."
              className="w-full bg-white text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <button className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 font-medium">
            <Plus className="h-4 w-4 mr-2" />
            Create Group
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300 mb-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('my')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'my'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Groups
            </button>
            <button
              onClick={() => setActiveTab('suggested')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'suggested'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Suggested
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'all'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              All Groups
            </button>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'my' && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Your Groups ({filteredMyGroups.length})</h2>
            {filteredMyGroups.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No groups joined</h3>
                <p className="text-gray-600 mb-4">
                  You haven't joined any groups yet. Join suggested groups to start networking.
                </p>
                <button 
                  onClick={() => setActiveTab('suggested')}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Browse Suggested Groups
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredMyGroups.map((group) => (
                  <div key={group.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-5">
                      <div className="flex items-start">
                        <img 
                          src={group.avatar} 
                          alt={group.name} 
                          className="w-12 h-12 rounded mr-4"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <h3 className="font-bold text-gray-900">{group.name}</h3>
                            {group.isModerator && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                Moderator
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{group.category}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {group.members.toLocaleString()} members • {group.posts} posts this week
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mt-3 line-clamp-2">{group.description}</p>
                    </div>
                    <div className="bg-gray-50 px-5 py-3 flex justify-between items-center">
                      <div className="flex space-x-2">
                        <button className="p-1.5 rounded-full hover:bg-gray-200">
                          <MessageCircle className="h-4 w-4 text-gray-600" />
                        </button>
                        <button className="p-1.5 rounded-full hover:bg-gray-200">
                          <Share className="h-4 w-4 text-gray-600" />
                        </button>
                        <button className="p-1.5 rounded-full hover:bg-gray-200">
                          <MoreHorizontal className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                      <button className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center">
                        View <ChevronRight className="h-4 w-4 ml-1" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'suggested' && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">Suggested for You</h2>
            {filteredSuggestedGroups.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No suggestions</h3>
                <p className="text-gray-600">
                  No groups match your search. Try different keywords.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredSuggestedGroups.map((group) => (
                  <div key={group.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-5">
                      <div className="flex items-start">
                        <img 
                          src={group.avatar} 
                          alt={group.name} 
                          className="w-12 h-12 rounded mr-4"
                        />
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-900">{group.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{group.category}</p>
                          <p className="text-xs text-gray-500 mt-2">
                            {group.members.toLocaleString()} members • {group.posts} posts this week
                          </p>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 mt-3 line-clamp-2">{group.description}</p>
                    </div>
                    <div className="bg-gray-50 px-5 py-3 flex justify-between items-center">
                      <div className="flex space-x-2">
                        <button className="p-1.5 rounded-full hover:bg-gray-200">
                          <MessageCircle className="h-4 w-4 text-gray-600" />
                        </button>
                        <button className="p-1.5 rounded-full hover:bg-gray-200">
                          <Share className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                      <button className="px-4 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                        Join
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'all' && (
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-4">All Groups</h2>
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-4 border-b border-gray-200">
                <p className="text-gray-600">Browse all available groups in the ProLink network</p>
              </div>
              <div className="divide-y divide-gray-200">
                {[...myGroups, ...suggestedGroups].map((group) => (
                  <div key={group.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <img 
                        src={group.avatar} 
                        alt={group.name} 
                        className="w-12 h-12 rounded mr-4"
                      />
                      <div>
                        <h3 className="font-medium text-gray-900">{group.name}</h3>
                        <p className="text-sm text-gray-600">{group.category}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {group.members.toLocaleString()} members
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="text-sm text-gray-500">
                        {group.posts} posts this week
                      </span>
                      {group.isMember ? (
                        <button className="px-4 py-1.5 bg-gray-200 text-gray-800 rounded text-sm font-medium">
                          Joined
                        </button>
                      ) : (
                        <button className="px-4 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">
                          Join
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GroupsPage;