'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, BookOpen, Plus, Search, MoreHorizontal, TrendingUp, Award, Star, Hash, Eye, Calendar, User as UserIcon, Mail, Shield, Check } from 'lucide-react';

// Mock data for the space
const mockSpace = {
  id: '1',
  name: 'React Developers',
  description: 'A space for React developers to discuss best practices, new features, and solve problems.',
  members: 12450,
  posts: 3200,
  followers: 8900,
  isFollowing: true,
  isMember: true,
  isModerator: false,
  icon: '⚛️',
  category: 'Technology',
  created: '2 years ago',
};

// Mock data for space members
const mockMembers = [
  {
    id: '1',
    name: 'React Core Team',
    username: 'reactcore',
    bio: 'Member of the React Core Team at Meta',
    posts: 320,
    upvotes: 12400,
    isFollowing: true,
    isModerator: true,
    isVerified: true,
    role: 'Admin',
    joinDate: '2 years ago',
  },
  {
    id: '2',
    name: 'Senior React Developer',
    username: 'srreactdev',
    bio: 'Senior Frontend Engineer with 8+ years of experience',
    posts: 180,
    upvotes: 8900,
    isFollowing: true,
    isModerator: true,
    isVerified: true,
    role: 'Moderator',
    joinDate: '3 years ago',
  },
  {
    id: '3',
    name: 'React Enthusiast',
    username: 'reactenthusiast',
    bio: 'Passionate about React and modern web development',
    posts: 120,
    upvotes: 4500,
    isFollowing: false,
    isModerator: false,
    isVerified: false,
    role: 'Member',
    joinDate: '1 year ago',
  },
  {
    id: '4',
    name: 'Frontend Specialist',
    username: 'frontendspec',
    bio: 'Specializing in React and modern frontend technologies',
    posts: 95,
    upvotes: 3200,
    isFollowing: true,
    isModerator: false,
    isVerified: true,
    role: 'Member',
    joinDate: '2 years ago',
  },
  {
    id: '5',
    name: 'React Newbie',
    username: 'reactnewbie',
    bio: 'Learning React and looking for guidance',
    posts: 15,
    upvotes: 120,
    isFollowing: false,
    isModerator: false,
    isVerified: false,
    role: 'Member',
    joinDate: '6 months ago',
  },
  {
    id: '6',
    name: 'UI/UX Designer',
    username: 'uidesigner',
    bio: 'Creating beautiful interfaces with React',
    posts: 80,
    upvotes: 2400,
    isFollowing: true,
    isModerator: false,
    isVerified: false,
    role: 'Member',
    joinDate: '1 year ago',
  },
];

const SpaceMembersPage = () => {
  const [members, setMembers] = useState(mockMembers);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter members based on search and role
  const filteredMembers = members
    .filter(member => {
      if (activeTab === 'all') return true;
      if (activeTab === 'moderators') return member.isModerator;
      if (activeTab === 'verified') return member.isVerified;
      return true;
    })
    .filter(member => {
      if (!searchQuery) return true;
      return (
        member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        member.bio.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

  const memberCounts = {
    all: members.length,
    moderators: members.filter(m => m.isModerator).length,
    verified: members.filter(m => m.isVerified).length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Space Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-4">
            <div className="text-5xl">{mockSpace.icon}</div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{mockSpace.name}</h1>
              <p className="text-gray-600">{mockSpace.description}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search members..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                <Plus className="h-4 w-4 mr-1" />
                Invite Members
              </button>
            </div>
          </div>

          <div className="flex space-x-4 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 px-1 font-medium ${
                activeTab === 'all'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              All Members ({memberCounts.all})
            </button>
            <button
              onClick={() => setActiveTab('moderators')}
              className={`pb-3 px-1 font-medium ${
                activeTab === 'moderators'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Moderators ({memberCounts.moderators})
            </button>
            <button
              onClick={() => setActiveTab('verified')}
              className={`pb-3 px-1 font-medium ${
                activeTab === 'verified'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Verified ({memberCounts.verified})
            </button>
          </div>

          <div className="space-y-4">
            {filteredMembers.map((member) => (
              <div key={member.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-gray-900">{member.name}</h3>
                      {member.isVerified && <Check className="h-4 w-4 text-blue-600" />}
                      {member.isModerator && (
                        <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          {member.role}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-sm mb-1">@{member.username}</p>
                    <p className="text-gray-700 text-sm max-w-md">{member.bio}</p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 mt-1">
                      <span>{member.posts} posts</span>
                      <span>{member.upvotes.toLocaleString()} upvotes</span>
                      <span>Joined {member.joinDate}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button className="p-2 text-gray-400 hover:text-gray-600">
                    <Mail className="h-5 w-5" />
                  </button>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                    Message
                  </button>
                  {member.isFollowing ? (
                    <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium">
                      Following
                    </button>
                  ) : (
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                      Follow
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 flex justify-center">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
              Load More Members
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Users className="h-6 w-6 text-blue-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Member Stats</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Members</span>
                <span className="font-medium">{mockSpace.members.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">New This Week</span>
                <span className="font-medium">42</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Today</span>
                <span className="font-medium">1,245</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-4">
              <TrendingUp className="h-6 w-6 text-green-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Top Contributors</h2>
            </div>
            <div className="space-y-3">
              {members.slice(0, 3).map((member, index) => (
                <div key={member.id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-500">#{index + 1}</span>
                    <span className="font-medium">{member.name}</span>
                  </div>
                  <span className="text-gray-600">{member.upvotes.toLocaleString()} upvotes</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-4">
              <Award className="h-6 w-6 text-yellow-600 mr-2" />
              <h2 className="text-lg font-semibold text-gray-900">Moderation</h2>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Moderators</span>
                <span className="font-medium">{memberCounts.moderators}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Admins</span>
                <span className="font-medium">1</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Verified Members</span>
                <span className="font-medium">{memberCounts.verified}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SpaceMembersPage;