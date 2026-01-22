'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Hash, Users, BookOpen, Search, Plus, Star, Check } from 'lucide-react';

// Mock data for the topic
const mockTopic = {
  id: '1',
  name: 'React (Software)',
  description: 'React is an open-source JavaScript library for building user interfaces or UI components. It is maintained by Facebook and a community of individual developers and companies.',
  followers: 124500,
  questions: 24500,
  topWriters: 124,
  icon: '⚛️',
  isFollowing: true,
  isModerator: false,
  badges: ['Verified Topic'],
};

// Mock data for top questions in the topic
const mockQuestions = [
  {
    id: '1',
    question: 'What are the best practices for React performance optimization?',
    author: 'React Developer',
    answers: 12,
    upvotes: 245,
    views: 12400,
    timestamp: '5 hours ago',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
  },
  {
    id: '2',
    question: 'How to optimize React component rendering?',
    author: 'Frontend Expert',
    answers: 8,
    upvotes: 189,
    views: 8700,
    timestamp: '2 hours ago',
    content: 'I\'m working on a large React application and experiencing performance issues...',
  },
  {
    id: '3',
    question: 'React.memo vs useMemo vs useCallback - when to use each?',
    author: 'React Specialist',
    answers: 15,
    upvotes: 156,
    views: 9200,
    timestamp: '1 day ago',
    content: 'I\'m confused about when to use React.memo, useMemo, and useCallback...',
  },
];

// Mock data for top writers in the topic
const mockTopWriters = [
  {
    id: '1',
    name: 'React Core Team Member',
    bio: 'Member of the React Core Team at Meta',
    followers: 12450,
    answers: 320,
    upvotes: 12400,
    isFollowing: true,
    isVerified: true,
    badges: ['Top Writer', 'Verified'],
  },
  {
    id: '2',
    name: 'Senior React Developer',
    bio: 'Senior Frontend Engineer with 8+ years of experience',
    followers: 8900,
    answers: 180,
    upvotes: 8900,
    isFollowing: true,
    isVerified: false,
    badges: ['Top Writer'],
  },
  {
    id: '3',
    name: 'React Enthusiast',
    bio: 'Passionate about React and modern web development',
    followers: 2450,
    answers: 120,
    upvotes: 4500,
    isFollowing: false,
    isVerified: false,
    badges: ['Top Writer'],
  },
];

const TopicPage = () => {
  const [isFollowing, setIsFollowing] = useState(mockTopic.isFollowing);
  const [activeTab, setActiveTab] = useState('questions');

  const handleFollowToggle = () => {
    setIsFollowing(!isFollowing);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Topic Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="text-4xl">{mockTopic.icon}</div>
              <div>
                <div className="flex items-center space-x-2 mb-2">
                  <h1 className="text-3xl font-bold text-gray-900">{mockTopic.name}</h1>
                  {mockTopic.badges.map((badge, index) => (
                    <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                      {badge}
                    </span>
                  ))}
                </div>
                <p className="text-gray-700 mb-4 max-w-2xl">{mockTopic.description}</p>
                <div className="flex items-center space-x-6 text-sm text-gray-500">
                  <span className="flex items-center space-x-1">
                    <Users className="h-4 w-4" />
                    <span>{mockTopic.followers.toLocaleString()} followers</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{mockTopic.questions.toLocaleString()} questions</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Star className="h-4 w-4" />
                    <span>{mockTopic.topWriters} top writers</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <button
                onClick={handleFollowToggle}
                className={`px-6 py-2 rounded-lg font-medium ${
                  isFollowing
                    ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="mt-2 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
                Share
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('questions')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'questions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Questions
              </button>
              <button
                onClick={() => setActiveTab('top-writers')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'top-writers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Top Writers
              </button>
              <button
                onClick={() => setActiveTab('followers')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'followers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Followers
              </button>
              <button
                onClick={() => setActiveTab('about')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'about'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                About
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'questions' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Questions in {mockTopic.name}</h2>
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                      Newest
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium">
                      Top
                    </button>
                    <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium">
                      Unanswered
                    </button>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {mockQuestions.map((question) => (
                    <div key={question.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <User className="h-5 w-5 text-gray-400" />
                        <span className="font-semibold text-gray-900">{question.author}</span>
                        <span className="text-gray-500">·</span>
                        <span className="text-gray-500 text-sm">{question.timestamp}</span>
                      </div>
                      <h3 className="font-semibold text-lg text-gray-900 mb-2">{question.question}</h3>
                      <p className="text-gray-700 mb-4">{question.content}</p>
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <MessageCircle className="h-4 w-4" />
                          <span>{question.answers} answers</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <ThumbsUp className="h-4 w-4" />
                          <span>{question.upvotes} upvotes</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{question.views} views</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <span>#{mockTopic.name}</span>
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'top-writers' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Top Writers in {mockTopic.name}</h2>
                <div className="space-y-6">
                  {mockTopWriters.map((writer) => (
                    <div key={writer.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold text-gray-900">{writer.name}</h3>
                            {writer.isVerified && <Check className="h-4 w-4 text-blue-600" />}
                            {writer.badges.map((badge, index) => (
                              <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                {badge}
                              </span>
                            ))}
                          </div>
                          <p className="text-gray-600 text-sm mb-1">{writer.bio}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>{writer.followers.toLocaleString()} followers</span>
                            <span>{writer.answers} answers</span>
                            <span>{writer.upvotes.toLocaleString()} upvotes</span>
                          </div>
                        </div>
                      </div>
                      <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50">
                        Follow
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'followers' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Followers of {mockTopic.name}</h2>
                <p className="text-gray-600">This section would display followers of the topic.</p>
              </div>
            )}

            {activeTab === 'about' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">About {mockTopic.name}</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 mb-4">
                    {mockTopic.description}
                  </p>
                  <p className="text-gray-700 mb-4">
                    React is primarily focused on the view layer of the application and can be combined with other libraries 
                    or frameworks to build complete single-page applications. It uses a component-based architecture that 
                    allows developers to create reusable UI components.
                  </p>
                  <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-3">Key Features</h3>
                  <ul className="list-disc pl-5 space-y-2 text-gray-700">
                    <li>Component-based architecture</li>
                    <li>Virtual DOM for efficient rendering</li>
                    <li>JSX syntax for writing UI components</li>
                    <li>One-way data binding</li>
                    <li>Rich ecosystem and community support</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicPage;