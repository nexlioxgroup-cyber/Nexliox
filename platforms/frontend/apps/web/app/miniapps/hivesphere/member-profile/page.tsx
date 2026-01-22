'use client';

import React, { useState } from 'react';
import { Users, MessageCircle, Calendar, Share2, Heart, MoreHorizontal, UserPlus, UserCheck, Settings, Camera, MapPin, Link, Mail, Calendar as CalendarIcon, TrendingUp, Star, Award } from 'lucide-react';

const HiveSphereMemberProfilePage = () => {
  const [isFollowing, setIsFollowing] = useState(true);
  const [isFavorite, setIsFavorite] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  
  // Mock member data
  const member = {
    id: 1,
    name: 'Alex Johnson',
    username: '@alexj',
    role: 'Admin',
    status: 'active',
    joinDate: '2022-01-15',
    posts: 142,
    followers: 2450,
    following: 320,
    bio: 'Tech enthusiast and community moderator. Love discussing the latest in AI and blockchain. Passionate about creating inclusive tech communities.',
    avatar: 'https://via.placeholder.com/150x150/ef4444/ffffff?text=AJ',
    coverImage: 'https://via.placeholder.com/1200x300/3b82f6/ffffff?text=Cover+Image',
    location: 'San Francisco, CA',
    website: 'https://alexjohnson.dev',
    email: 'alex@johnson.dev',
    isVerified: true,
    achievements: [
      { id: 1, name: 'Top Contributor', icon: Award, description: 'Top 5% of contributors this year' },
      { id: 2, name: 'Community Builder', icon: Users, description: 'Created 10+ successful communities' },
      { id: 3, name: 'Content Creator', icon: Star, description: 'Published 100+ high-quality posts' },
    ]
  };

  // Mock posts data
  const posts = [
    {
      id: 1,
      content: 'Just tried out the new React 18 features. The concurrent rendering capabilities are impressive! What are your thoughts?',
      time: '2 hours ago',
      likes: 24,
      comments: 8,
      shares: 3,
      isLiked: false,
      isBookmarked: false
    },
    {
      id: 2,
      content: 'Check out this amazing new library for state management in React. It simplifies complex state handling significantly.',
      time: '5 hours ago',
      likes: 42,
      comments: 12,
      shares: 7,
      isLiked: true,
      isBookmarked: true
    },
    {
      id: 3,
      content: 'The future of web development looks bright with all these new tools and frameworks emerging. Excited to see what comes next!',
      time: '1 day ago',
      likes: 18,
      comments: 5,
      shares: 2,
      isLiked: false,
      isBookmarked: false
    }
  ];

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
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image */}
      <div className="h-64 overflow-hidden">
        <img 
          src={member.coverImage} 
          alt={member.name} 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-10">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between">
          <div className="flex items-end space-x-6">
            <div className="relative">
              <img 
                src={member.avatar} 
                alt={member.name} 
                className="w-32 h-32 rounded-xl border-4 border-white shadow-lg"
              />
              <button className="absolute bottom-2 right-2 bg-white rounded-full p-1.5 shadow-md border border-gray-200">
                <Camera className="w-4 h-4 text-gray-600" />
              </button>
            </div>
            <div className="pb-4">
              <div className="flex items-center space-x-2">
                <h1 className="text-3xl font-bold text-white">{member.name}</h1>
                {member.isVerified && (
                  <Star className="w-6 h-6 text-yellow-400 fill-current" />
                )}
              </div>
              <p className="text-gray-200 mt-1">{member.username}</p>
              <div className="flex items-center space-x-4 mt-2 text-gray-200">
                <span>{member.location}</span>
                <span>•</span>
                <span>Joined {formatDate(member.joinDate)}</span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-3 pb-4">
            <button 
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border ${
                isFollowing 
                  ? 'border-gray-300 bg-gray-100 text-gray-700' 
                  : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
              }`}
              onClick={() => setIsFollowing(!isFollowing)}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  <span>Follow</span>
                </>
              )}
            </button>
            <button 
              className={`p-2 rounded-lg border ${
                isFavorite 
                  ? 'border-red-500 bg-red-50 text-red-500' 
                  : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
              }`}
              onClick={() => setIsFavorite(!isFavorite)}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
              <Share2 className="w-5 h-5" />
            </button>
            <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        {/* Profile Tabs */}
        <div className="mt-6 border-b border-gray-200">
          <nav className="flex space-x-8">
            {['posts', 'communities', 'events', 'achievements', 'settings'].map((tab) => (
              <button
                key={tab}
                className={`py-3 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </nav>
        </div>
        
        {/* Profile Content */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'posts' && (
              <div className="space-y-6">
                {posts.map((post) => (
                  <div key={post.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    <div className="flex items-start space-x-4">
                      <img 
                        src={member.avatar} 
                        alt={member.name} 
                        className="w-10 h-10 rounded-full"
                      />
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <div>
                            <h4 className="font-medium">{member.name}</h4>
                            <p className="text-gray-500 text-sm">{post.time}</p>
                          </div>
                          <button className="p-1 rounded-full hover:bg-gray-100">
                            <MoreHorizontal className="w-5 h-5 text-gray-500" />
                          </button>
                        </div>
                        
                        <p className="mt-3 text-gray-800">{post.content}</p>
                        
                        <div className="flex items-center space-x-6 mt-4 text-gray-500">
                          <button 
                            className={`flex items-center space-x-1 ${
                              post.isLiked ? 'text-red-500' : 'hover:text-red-500'
                            }`}
                            onClick={() => {}}
                          >
                            <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-current' : ''}`} />
                            <span>{post.likes}</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-blue-500">
                            <MessageCircle className="w-4 h-4" />
                            <span>{post.comments}</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-green-500">
                            <Share2 className="w-4 h-4" />
                            <span>{post.shares}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {activeTab === 'communities' && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold mb-6">Communities</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {['Tech Enthusiasts', 'Web Development', 'AI & ML', 'Blockchain', 'Cloud Computing', 'DevOps'].map((community, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                      <h3 className="font-medium">{community}</h3>
                      <p className="text-gray-500 text-sm mt-1">Member</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'events' && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold mb-6">Events</h2>
                <div className="space-y-4">
                  {['Tech Innovation Summit', 'Web Dev Workshop', 'AI Conference'].map((event, index) => (
                    <div key={index} className="flex items-center justify-between border-b border-gray-100 pb-4 last:border-0 last:pb-0">
                      <div>
                        <h3 className="font-medium">{event}</h3>
                        <p className="text-gray-500 text-sm">December 15, 2023</p>
                      </div>
                      <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">Attending</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'achievements' && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h2 className="text-xl font-semibold mb-6">Achievements</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {member.achievements.map((achievement) => {
                    const IconComponent = achievement.icon;
                    return (
                      <div key={achievement.id} className="border border-gray-200 rounded-lg p-4 flex items-start space-x-3">
                        <div className="p-2 bg-yellow-100 rounded-lg">
                          <IconComponent className="w-5 h-5 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="font-medium">{achievement.name}</h3>
                          <p className="text-gray-600 text-sm mt-1">{achievement.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          
          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Stats */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Profile Stats</h3>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                  {member.role}
                </span>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Posts</span>
                  <span className="font-medium">{member.posts}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Followers</span>
                  <span className="font-medium">{member.followers.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Following</span>
                  <span className="font-medium">{member.following}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Joined</span>
                  <span className="font-medium">{formatDate(member.joinDate)}</span>
                </div>
              </div>
            </div>
            
            {/* About */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-semibold mb-4">About</h3>
              <p className="text-gray-700 text-sm">{member.bio}</p>
            </div>
            
            {/* Contact Info */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="font-semibold mb-4">Contact Info</h3>
              <div className="space-y-3">
                {member.location && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{member.location}</span>
                  </div>
                )}
                {member.email && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{member.email}</span>
                  </div>
                )}
                {member.website && (
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Link className="w-4 h-4" />
                    <a href={member.website} className="text-blue-600 hover:underline">{member.website}</a>
                  </div>
                )}
                <div className="flex items-center space-x-2 text-gray-600">
                  <CalendarIcon className="w-4 h-4" />
                  <span>Joined {formatDate(member.joinDate)}</span>
                </div>
              </div>
            </div>
            
            {/* Admin Actions */}
            {member.role === 'Admin' && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h3 className="font-semibold mb-4">Admin Actions</h3>
                <div className="space-y-2">
                  <button className="w-full flex items-center space-x-2 p-2 text-left hover:bg-gray-50 rounded-lg">
                    <Settings className="w-4 h-4" />
                    <span>Profile Settings</span>
                  </button>
                  <button className="w-full flex items-center space-x-2 p-2 text-left hover:bg-gray-50 rounded-lg">
                    <MessageCircle className="w-4 h-4" />
                    <span>Message</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereMemberProfilePage;