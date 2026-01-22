'use client';

import React, { useState } from 'react';
import { Users, UserPlus, MessageCircle, TrendingUp, Calendar, Filter, Search, Eye, ThumbsUp, Clock } from 'lucide-react';

// Mock data for community members
const mockCommunityMembers = [
  {
    id: '1',
    name: 'John Doe',
    username: '@johndoe',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=JD',
    subscribers: 12450,
    joinedDate: '2022-03-15',
    lastActive: '2 hours ago',
    isFollowing: true,
  },
  {
    id: '2',
    name: 'Jane Smith',
    username: '@janesmith',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=JS',
    subscribers: 8900,
    joinedDate: '2022-05-22',
    lastActive: '1 day ago',
    isFollowing: false,
  },
  {
    id: '3',
    name: 'React Master',
    username: '@reactmaster',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RM',
    subscribers: 24500,
    joinedDate: '2021-11-10',
    lastActive: '3 hours ago',
    isFollowing: true,
  },
  {
    id: '4',
    name: 'TypeScript Guru',
    username: '@tsguru',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=TG',
    subscribers: 18750,
    joinedDate: '2022-01-05',
    lastActive: '5 days ago',
    isFollowing: false,
  },
  {
    id: '5',
    name: 'CSS Wizard',
    username: '@csswizard',
    avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=CW',
    subscribers: 15200,
    joinedDate: '2022-07-18',
    lastActive: '2 days ago',
    isFollowing: true,
  },
];

// Mock data for community posts
const mockCommunityPosts = [
  {
    id: '1',
    author: 'John Doe',
    authorAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=JD',
    content: 'Just released my new video about Next.js 14 features. Check it out and let me know what you think!',
    timestamp: '2 hours ago',
    likes: 124,
    comments: 28,
    isLiked: false,
  },
  {
    id: '2',
    author: 'React Master',
    authorAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=RM',
    content: 'Working on a new tutorial series about advanced React patterns. What topics would you like to see covered?',
    timestamp: '5 hours ago',
    likes: 89,
    comments: 42,
    isLiked: true,
  },
  {
    id: '3',
    author: 'TypeScript Guru',
    authorAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=TG',
    content: 'Just hit 20K subscribers! Thank you all for the support. Here\'s a special giveaway for my community.',
    timestamp: '1 day ago',
    likes: 245,
    comments: 67,
    isLiked: false,
  },
];

const VisionDeskCommunityPage = () => {
  const [members, setMembers] = useState(mockCommunityMembers);
  const [posts, setPosts] = useState(mockCommunityPosts);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('posts');

  // Filter members based on search
  const filteredMembers = members.filter(member => {
    return member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
           member.username.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleFollow = (id: string) => {
    setMembers(members.map(member => {
      if (member.id === id) {
        return {
          ...member,
          isFollowing: !member.isFollowing
        };
      }
      return member;
    }));
  };

  const handleLikePost = (id: string) => {
    setPosts(posts.map(post => {
      if (post.id === id) {
        return {
          ...post,
          isLiked: !post.isLiked,
          likes: post.isLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Community</h1>
        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
          <div className="relative">
            <input
              type="text"
              placeholder="Search community..."
              className="border border-gray-300 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          
          <button className="flex items-center bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 px-4 py-2 rounded-lg">
            <Filter className="h-5 w-5 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button 
          className={`px-4 py-2 font-medium ${activeTab === 'posts' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('posts')}
        >
          Posts
        </button>
        <button 
          className={`px-4 py-2 font-medium ${activeTab === 'members' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('members')}
        >
          Members
        </button>
        <button 
          className={`px-4 py-2 font-medium ${activeTab === 'events' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('events')}
        >
          Events
        </button>
      </div>

      {activeTab === 'posts' && (
        <div className="space-y-6">
          {/* Create Post */}
          <div className="bg-white rounded-lg border border-gray-300 p-4">
            <div className="flex">
              <img 
                src="https://via.placeholder.com/40x40/3b82f6/ffffff?text=ME" 
                alt="Your avatar" 
                className="w-10 h-10 rounded-full mr-4"
              />
              <div className="flex-1">
                <textarea 
                  placeholder="What's happening in your community?"
                  className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                ></textarea>
                <div className="flex justify-between items-center mt-3">
                  <div className="flex space-x-4 text-gray-500">
                    <button className="flex items-center hover:text-blue-600">
                      <MessageCircle className="h-5 w-5 mr-1" />
                      <span>Text</span>
                    </button>
                    <button className="flex items-center hover:text-blue-600">
                      <Eye className="h-5 w-5 mr-1" />
                      <span>Video</span>
                    </button>
                    <button className="flex items-center hover:text-blue-600">
                      <Calendar className="h-5 w-5 mr-1" />
                      <span>Event</span>
                    </button>
                  </div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Community Posts */}
          {posts.map((post) => (
            <div key={post.id} className="bg-white rounded-lg border border-gray-300 p-4">
              <div className="flex">
                <img 
                  src={post.authorAvatar} 
                  alt={post.author} 
                  className="w-10 h-10 rounded-full mr-4"
                />
                
                <div className="flex-1">
                  <div className="flex justify-between">
                    <div>
                      <span className="font-medium">{post.author}</span>
                      <span className="text-gray-500 ml-2">{post.timestamp}</span>
                    </div>
                    
                    <button className="text-gray-500 hover:text-gray-700">
                      <TrendingUp className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <p className="mt-2 text-gray-700">{post.content}</p>
                  
                  <div className="mt-3 flex space-x-6">
                    <button 
                      className={`flex items-center ${post.isLiked ? 'text-blue-600' : 'text-gray-500 hover:text-blue-600'}`}
                      onClick={() => handleLikePost(post.id)}
                    >
                      <ThumbsUp className="h-5 w-5 mr-1" />
                      <span>{post.likes}</span>
                    </button>
                    <button className="flex items-center text-gray-500 hover:text-gray-700">
                      <MessageCircle className="h-5 w-5 mr-1" />
                      <span>{post.comments}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'members' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredMembers.map((member) => (
            <div key={member.id} className="bg-white rounded-lg border border-gray-300 p-4">
              <div className="flex items-center">
                <img 
                  src={member.avatar} 
                  alt={member.name} 
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div className="flex-1">
                  <h3 className="font-bold">{member.name}</h3>
                  <p className="text-gray-500 text-sm">{member.username}</p>
                </div>
                <button 
                  className={`px-4 py-2 rounded-lg ${member.isFollowing ? 'bg-gray-200 text-gray-700' : 'bg-blue-600 text-white'}`}
                  onClick={() => handleFollow(member.id)}
                >
                  {member.isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
              
              <div className="mt-4 flex justify-between text-sm text-gray-500">
                <div className="flex items-center">
                  <Users className="h-4 w-4 mr-1" />
                  <span>{member.subscribers.toLocaleString()} subscribers</span>
                </div>
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>Active {member.lastActive}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'events' && (
        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Upcoming Events</h2>
            <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
              <Calendar className="h-5 w-5 mr-2" />
              Create Event
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="border border-gray-300 rounded-lg p-4">
              <h3 className="font-bold text-lg">Next.js Community Live Stream</h3>
              <p className="text-gray-600 mt-2">Join us for a live coding session where we'll build a real-world Next.js application with the latest features.</p>
              <div className="mt-3 flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 mr-2" />
                <span>December 15, 2023 at 7:00 PM UTC</span>
              </div>
              <div className="mt-3 flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-2" />
                <span>Duration: 2 hours</span>
              </div>
              <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                Join Event
              </button>
            </div>
            
            <div className="border border-gray-300 rounded-lg p-4">
              <h3 className="font-bold text-lg">React Performance Workshop</h3>
              <p className="text-gray-600 mt-2">Learn advanced techniques to optimize your React applications for better performance and user experience.</p>
              <div className="mt-3 flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 mr-2" />
                <span>December 20, 2023 at 3:00 PM UTC</span>
              </div>
              <div className="mt-3 flex items-center text-sm text-gray-500">
                <Clock className="h-4 w-4 mr-2" />
                <span>Duration: 1.5 hours</span>
              </div>
              <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                Join Event
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {activeTab === 'members' && filteredMembers.length === 0 && (
        <div className="text-center py-12">
          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-1">No members found</h3>
          <p className="text-gray-500 mb-4">
            {searchQuery === '' 
              ? "Your community doesn't have any members yet." 
              : `No members match your search for "${searchQuery}".`}
          </p>
        </div>
      )}
    </div>
  );
};

export default VisionDeskCommunityPage;