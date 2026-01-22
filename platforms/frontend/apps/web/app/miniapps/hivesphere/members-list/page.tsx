'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Calendar, Search, Filter, Plus, Heart, Share2, MoreHorizontal, UserPlus, UserCheck, UserX } from 'lucide-react';

const HiveSphereMembersListPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  
  // Mock members data
  const members = [
    {
      id: 1,
      name: 'Alex Johnson',
      username: '@alexj',
      role: 'Admin',
      status: 'active',
      joinDate: '2022-01-15',
      posts: 142,
      followers: 2450,
      following: 320,
      bio: 'Tech enthusiast and community moderator. Love discussing the latest in AI and blockchain.',
      avatar: 'https://via.placeholder.com/100x100/ef4444/ffffff?text=AJ',
      isFollowing: true,
      isFavorite: true,
    },
    {
      id: 2,
      name: 'Sam Smith',
      username: '@samsmith',
      role: 'Moderator',
      status: 'active',
      joinDate: '2022-03-22',
      posts: 89,
      followers: 1870,
      following: 210,
      bio: 'Design lover and content creator. Always looking for the next creative challenge.',
      avatar: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=SS',
      isFollowing: false,
      isFavorite: false,
    },
    {
      id: 3,
      name: 'Taylor Brown',
      username: '@taylorb',
      role: 'Member',
      status: 'active',
      joinDate: '2022-05-10',
      posts: 56,
      followers: 890,
      following: 156,
      bio: 'Photographer and nature lover. Sharing my adventures one photo at a time.',
      avatar: 'https://via.placeholder.com/100x100/10b981/ffffff?text=TB',
      isFollowing: true,
      isFavorite: false,
    },
    {
      id: 4,
      name: 'Jordan Lee',
      username: '@jordanl',
      role: 'Member',
      status: 'inactive',
      joinDate: '2022-07-18',
      posts: 34,
      followers: 420,
      following: 89,
      bio: 'Fitness enthusiast and nutrition expert. Helping others achieve their health goals.',
      avatar: 'https://via.placeholder.com/100x100/f59e0b/ffffff?text=JL',
      isFollowing: false,
      isFavorite: true,
    },
    {
      id: 5,
      name: 'Casey Davis',
      username: '@caseyd',
      role: 'Moderator',
      status: 'active',
      joinDate: '2022-09-05',
      posts: 201,
      followers: 3200,
      following: 420,
      bio: 'Writer and storyteller. Crafting narratives that inspire and inform.',
      avatar: 'https://via.placeholder.com/100x100/8b5cf6/ffffff?text=CD',
      isFollowing: true,
      isFavorite: false,
    },
    {
      id: 6,
      name: 'Morgan Wilson',
      username: '@morganw',
      role: 'Member',
      status: 'active',
      joinDate: '2022-11-12',
      posts: 78,
      followers: 1250,
      following: 180,
      bio: 'Gaming expert and streamer. Sharing tips and tricks for your favorite games.',
      avatar: 'https://via.placeholder.com/100x100/ec4899/ffffff?text=MW',
      isFollowing: false,
      isFavorite: false,
    },
    {
      id: 7,
      name: 'Riley Martinez',
      username: '@rileym',
      role: 'Member',
      status: 'active',
      joinDate: '2023-01-30',
      posts: 45,
      followers: 670,
      following: 120,
      bio: 'Artist and designer. Creating beautiful things with pixels and imagination.',
      avatar: 'https://via.placeholder.com/100x100/06b6d4/ffffff?text=RM',
      isFollowing: true,
      isFavorite: false,
    },
    {
      id: 8,
      name: 'Quinn Anderson',
      username: '@quinn',
      role: 'Admin',
      status: 'active',
      joinDate: '2023-03-15',
      posts: 312,
      followers: 4890,
      following: 560,
      bio: 'Community manager and event organizer. Bringing people together through shared interests.',
      avatar: 'https://via.placeholder.com/100x100/84cc16/ffffff?text=QA',
      isFollowing: true,
      isFavorite: true,
    },
  ];

  const roles = ['all', 'Admin', 'Moderator', 'Member'];
  const statuses = ['all', 'active', 'inactive'];

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          member.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          member.bio.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || member.role === filterRole;
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getRoleColor = (role: string) => {
    switch(role) {
      case 'Admin': return 'bg-red-100 text-red-800';
      case 'Moderator': return 'bg-blue-100 text-blue-800';
      case 'Member': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Members</h1>
            <p className="text-gray-600 mt-2">Connect with the community members</p>
          </div>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-4 h-4" />
            <span>Invite Members</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search members..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterRole}
                onChange={(e) => setFilterRole(e.target.value)}
              >
                {roles.map(role => (
                  <option key={role} value={role}>
                    {role === 'all' ? 'All Roles' : role}
                  </option>
                ))}
              </select>
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                {statuses.map(status => (
                  <option key={status} value={status}>
                    {status === 'all' ? 'All Statuses' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
              <button className="flex items-center space-x-1 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button 
                  className={`px-3 py-2 ${viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('grid')}
                >
                  Grid
                </button>
                <button 
                  className={`px-3 py-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('list')}
                >
                  List
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Members List */}
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredMembers.map((member) => (
              <div key={member.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={member.avatar} 
                        alt={member.name} 
                        className="w-16 h-16 rounded-full"
                      />
                      <div>
                        <h3 className="font-semibold text-lg">{member.name}</h3>
                        <p className="text-gray-500 text-sm">{member.username}</p>
                      </div>
                    </div>
                    <button className="p-1.5 rounded-full hover:bg-gray-100">
                      <MoreHorizontal className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="mt-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                      {member.role}
                    </span>
                  </div>
                  
                  <p className="text-gray-600 mt-3 text-sm line-clamp-2">{member.bio}</p>
                  
                  <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        <span>{member.posts}</span>
                      </div>
                      <div className="flex items-center">
                        <UserPlus className="w-4 h-4 mr-1" />
                        <span>{member.followers}</span>
                      </div>
                    </div>
                    
                    <button 
                      className={`p-1 ${member.isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                      onClick={() => {}}
                    >
                      <Heart className={`w-4 h-4 ${member.isFavorite ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  
                  <div className="mt-6 flex space-x-2">
                    <button 
                      className={`flex-1 py-2 rounded-lg border ${
                        member.isFollowing 
                          ? 'border-gray-300 bg-gray-100 text-gray-700' 
                          : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                      onClick={() => {}}
                    >
                      {member.isFollowing ? 'Following' : 'Follow'}
                    </button>
                    <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="bg-gray-50 px-6 py-3 text-xs text-gray-500">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>Joined {formatDate(member.joinDate)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200">
              {filteredMembers.map((member) => (
                <div key={member.id} className="p-6 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <img 
                      src={member.avatar} 
                      alt={member.name} 
                      className="w-14 h-14 rounded-full"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{member.name}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                          {member.role}
                        </span>
                      </div>
                      <p className="text-gray-500 text-sm">{member.username}</p>
                      <p className="text-gray-600 mt-1 text-sm max-w-md">{member.bio}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6">
                    <div className="text-center">
                      <p className="font-medium">{member.posts}</p>
                      <p className="text-gray-500 text-xs">Posts</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium">{member.followers}</p>
                      <p className="text-gray-500 text-xs">Followers</p>
                    </div>
                    <div className="text-center">
                      <p className="font-medium">{formatDate(member.joinDate)}</p>
                      <p className="text-gray-500 text-xs">Joined</p>
                    </div>
                    <div className="flex space-x-2">
                      <button 
                        className={`px-4 py-2 rounded-lg border ${
                          member.isFollowing 
                            ? 'border-gray-300 bg-gray-100 text-gray-700' 
                            : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                        onClick={() => {}}
                      >
                        {member.isFollowing ? 'Following' : 'Follow'}
                      </button>
                      <button 
                        className={`p-2 rounded-lg ${
                          member.isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'
                        }`}
                        onClick={() => {}}
                      >
                        <Heart className={`w-4 h-4 ${member.isFavorite ? 'fill-current' : ''}`} />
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
      </div>
    </div>
  );
};

export default HiveSphereMembersListPage;