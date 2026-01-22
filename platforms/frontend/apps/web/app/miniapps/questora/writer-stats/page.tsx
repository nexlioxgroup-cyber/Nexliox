'use client';

import React, { useState } from 'react';
import { User, Users, MessageCircle, ThumbsUp, Award, Settings, Eye, TrendingUp, BookOpen, Hash, Calendar, BarChart3, DollarSign, Clock, Share, Bookmark } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  id: '1',
  name: 'React Developer',
  username: 'reactdev',
  bio: 'Senior Frontend Engineer | React Specialist | Open Source Contributor | Building the web of tomorrow',
  location: 'San Francisco, CA',
  website: 'https://reactdev.dev',
  joinDate: 'Joined March 2020',
  followers: 1245,
  following: 890,
  answers: 320,
  questions: 45,
  upvotes: 12400,
  topWriter: true,
  badges: ['Top Writer 2023', 'Helpful', 'Verified'],
  topics: ['React (Software)', 'JavaScript', 'Frontend Development', 'TypeScript'],
};

// Mock data for stats
const statsData = {
  totalViews: 124500,
  totalUpvotes: 12400,
  totalAnswers: 320,
  totalQuestions: 45,
  totalPosts: 365,
  totalFollowers: 1245,
  bestAnswerUpvotes: 1245,
  bestAnswer: {
    id: '1',
    title: 'What are the best practices for React performance optimization?',
    upvotes: 1245,
    views: 12400,
    date: '2 months ago',
    question: 'React Performance'
  }
};

// Mock data for monthly stats
const monthlyStats = [
  { month: 'Jan', views: 12000, upvotes: 1200, answers: 25 },
  { month: 'Feb', views: 14500, upvotes: 1350, answers: 30 },
  { month: 'Mar', views: 16800, upvotes: 1420, answers: 28 },
  { month: 'Apr', views: 18900, upvotes: 1680, answers: 32 },
  { month: 'May', views: 21000, upvotes: 1890, answers: 35 },
  { month: 'Jun', views: 24500, upvotes: 2100, answers: 40 },
  { month: 'Jul', views: 26700, upvotes: 2340, answers: 38 },
  { month: 'Aug', views: 28900, upvotes: 2560, answers: 42 },
  { month: 'Sep', views: 31200, upvotes: 2780, answers: 45 },
  { month: 'Oct', views: 33400, upvotes: 2980, answers: 48 },
  { month: 'Nov', views: 36700, upvotes: 3200, answers: 52 },
  { month: 'Dec', views: 39800, upvotes: 3500, answers: 55 },
];

// Mock data for top answers
const topAnswers = [
  {
    id: '1',
    title: 'What are the best practices for React performance optimization?',
    upvotes: 1245,
    views: 12400,
    date: '2 months ago',
    question: 'React Performance'
  },
  {
    id: '2',
    title: 'How to implement server-side rendering in Next.js?',
    upvotes: 980,
    views: 9800,
    date: '3 months ago',
    question: 'Next.js SSR'
  },
  {
    id: '3',
    title: 'Understanding React Hooks: useState vs useReducer',
    upvotes: 876,
    views: 8760,
    date: '4 months ago',
    question: 'React Hooks'
  },
  {
    id: '4',
    title: 'Best practices for state management in React applications',
    upvotes: 765,
    views: 7650,
    date: '5 months ago',
    question: 'State Management'
  },
  {
    id: '5',
    title: 'How to optimize bundle size in React applications',
    upvotes: 654,
    views: 6540,
    date: '6 months ago',
    question: 'Bundle Optimization'
  }
];

const WriterStatsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('year');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <h1 className="text-2xl font-bold text-gray-900">{userProfile.name}</h1>
                  {userProfile.topWriter && (
                    <Award className="h-5 w-5 text-yellow-500" />
                  )}
                </div>
                <p className="text-gray-600 mb-2">@{userProfile.username}</p>
                <p className="text-gray-700 max-w-2xl">{userProfile.bio}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500 mt-2">
                  <span className="flex items-center">
                    <Calendar className="h-4 w-4 mr-1" />
                    {userProfile.joinDate}
                  </span>
                  <span className="flex items-center">
                    <Hash className="h-4 w-4 mr-1" />
                    {userProfile.location}
                  </span>
                  <a href={userProfile.website} className="text-blue-600 hover:underline">
                    {userProfile.website}
                  </a>
                </div>
              </div>
            </div>
            <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 flex items-center">
              <Settings className="h-4 w-4 mr-1" />
              Settings
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
                <Eye className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Views</p>
                <p className="text-2xl font-bold">{statsData.totalViews.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-100 text-green-600 mr-4">
                <ThumbsUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Upvotes</p>
                <p className="text-2xl font-bold">{statsData.totalUpvotes.toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600 mr-4">
                <MessageCircle className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Total Answers</p>
                <p className="text-2xl font-bold">{statsData.totalAnswers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600 mr-4">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="text-gray-500">Followers</p>
                <p className="text-2xl font-bold">{statsData.totalFollowers.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('overview')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('answers')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'answers'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Answers
              </button>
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
                onClick={() => setActiveTab('posts')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'posts'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Posts
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">Writer Overview</h2>
                  <div className="flex space-x-2">
                    <select
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="week">Last 7 days</option>
                      <option value="month">Last 30 days</option>
                      <option value="year">Last 12 months</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Performance</h3>
                    <div className="h-64 bg-white rounded-lg flex items-center justify-center">
                      <p className="text-gray-500">Chart showing monthly stats</p>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Top Performing Answer</h3>
                    <div className="border border-gray-200 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900">{statsData.bestAnswer.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">Question: {statsData.bestAnswer.question}</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center space-x-4">
                          <span className="flex items-center text-sm">
                            <ThumbsUp className="h-4 w-4 mr-1" />
                            {statsData.bestAnswer.upvotes} upvotes
                          </span>
                          <span className="flex items-center text-sm">
                            <Eye className="h-4 w-4 mr-1" />
                            {statsData.bestAnswer.views} views
                          </span>
                        </div>
                        <span className="text-sm text-gray-500">{statsData.bestAnswer.date}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Top Topics</h3>
                  <div className="flex flex-wrap gap-2">
                    {userProfile.topics.map((topic, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                        {topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'answers' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Top Answers</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Answer</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Question</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Upvotes</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {topAnswers.map((answer) => (
                        <tr key={answer.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {answer.title}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {answer.question}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {answer.upvotes.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {answer.views.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {answer.date}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'questions' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Questions Asked</h2>
                <p className="text-gray-600">This section would display the questions you've asked.</p>
              </div>
            )}

            {activeTab === 'posts' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Posts</h2>
                <p className="text-gray-600">This section would display your posts.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WriterStatsPage;