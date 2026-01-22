'use client';

import React from 'react';
import { User, Users, MessageCircle, ThumbsUp, TrendingUp, Award, Plus, Search, MoreHorizontal } from 'lucide-react';

// Mock data for followed users and topics
const mockFollowedUsers = [
  {
    id: '1',
    name: 'React Developer',
    username: 'reactdev',
    bio: 'Senior Frontend Engineer | React Specialist',
    avatar: 'https://via.placeholder.com/40x40/6366f1/ffffff?text=RD',
    followers: 1245,
    answers: 320,
    isFollowing: true,
  },
  {
    id: '2',
    name: 'AI Enthusiast',
    username: 'aiexpert',
    bio: 'Machine Learning Engineer | AI Researcher',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=AE',
    followers: 2450,
    answers: 180,
    isFollowing: true,
  },
  {
    id: '3',
    name: 'UI/UX Designer',
    username: 'designdev',
    bio: 'Creating beautiful and functional user experiences',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=UD',
    followers: 980,
    answers: 120,
    isFollowing: true,
  },
];

const mockFollowedTopics = [
  {
    id: '1',
    name: 'React (Software)',
    followers: 124500,
    questions: 24500,
    icon: '⚛️',
    isFollowing: true,
  },
  {
    id: '2',
    name: 'Machine Learning',
    followers: 89000,
    questions: 18900,
    icon: '🤖',
    isFollowing: true,
  },
  {
    id: '3',
    name: 'JavaScript',
    followers: 76000,
    questions: 15600,
    icon: '🟨',
    isFollowing: true,
  },
];

const mockFeed = [
  {
    id: '1',
    author: 'React Developer',
    question: 'What are the best practices for React performance optimization?',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
    upvotes: 245,
    answers: 12,
    timestamp: '5 hours ago',
    isFollowing: true,
  },
  {
    id: '2',
    author: 'AI Enthusiast',
    question: 'How does machine learning differ from traditional programming?',
    content: 'I\'m new to machine learning and I\'m trying to understand the fundamental differences between ML and traditional programming approaches...',
    upvotes: 189,
    answers: 8,
    timestamp: '2 hours ago',
    isFollowing: true,
  },
];

const FollowingPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Following</h1>
          <p className="text-gray-600 mt-2">Stay updated with the latest from people and topics you follow</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Feed</h2>
                <div className="flex space-x-2">
                  <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                    All Posts
                  </button>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium">
                    Questions
                  </button>
                  <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium">
                    Answers
                  </button>
                </div>
              </div>

              <div className="space-y-6">
                {mockFeed.map((item) => (
                  <div key={item.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                    <div className="flex items-start space-x-3">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="font-semibold text-gray-900">{item.author}</span>
                          <span className="text-gray-500">·</span>
                          <span className="text-gray-500 text-sm">{item.timestamp}</span>
                        </div>
                        <h3 className="font-semibold text-lg text-gray-900 mb-2">{item.question}</h3>
                        <p className="text-gray-700 mb-4">{item.content}</p>
                        <div className="flex items-center space-x-6 text-gray-500">
                          <button className="flex items-center space-x-1 hover:text-blue-600">
                            <ThumbsUp className="h-5 w-5" />
                            <span>{item.upvotes}</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-blue-600">
                            <MessageCircle className="h-5 w-5" />
                            <span>{item.answers} answers</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-blue-600">
                            <span>Share</span>
                          </button>
                          <button className="flex items-center space-x-1 hover:text-blue-600">
                            <span>Save</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* People You Follow */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-900">People You Follow</h3>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  See all
                </button>
              </div>
              <div className="space-y-4">
                {mockFollowedUsers.map((user) => (
                  <div key={user.id} className="flex items-center space-x-3">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-10 h-10 rounded-full"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{user.name}</p>
                      <p className="text-sm text-gray-500 truncate">{user.username}</p>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Following
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Topics You Follow */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-900">Topics You Follow</h3>
                <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                  See all
                </button>
              </div>
              <div className="space-y-4">
                {mockFollowedTopics.map((topic) => (
                  <div key={topic.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="text-2xl">{topic.icon}</span>
                      <div>
                        <p className="font-medium text-gray-900">{topic.name}</p>
                        <p className="text-sm text-gray-500">{topic.followers.toLocaleString()} followers</p>
                      </div>
                    </div>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Following
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FollowingPage;