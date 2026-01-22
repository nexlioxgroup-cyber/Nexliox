'use client';

import React, { useState } from 'react';
import { Hash, Users, BookOpen, Search, ChevronRight, ChevronDown, TrendingUp, Award, Plus, MoreHorizontal } from 'lucide-react';

// Mock data for topic hierarchy
const mockTopicHierarchy = {
  id: '1',
  name: 'Technology',
  description: 'All things related to technology',
  children: [
    {
      id: '2',
      name: 'Software Development',
      description: 'Development of software applications',
      children: [
        {
          id: '3',
          name: 'Web Development',
          description: 'Development of web applications',
          children: [
            {
              id: '4',
              name: 'Frontend Development',
              description: 'Client-side development',
              children: [
                {
                  id: '5',
                  name: 'React (Software)',
                  description: 'JavaScript library for building user interfaces',
                  children: [],
                  followers: 124500,
                  questions: 24500,
                  isFollowing: true,
                },
                {
                  id: '6',
                  name: 'Vue.js',
                  description: 'JavaScript framework for building user interfaces',
                  children: [],
                  followers: 45000,
                  questions: 12000,
                  isFollowing: false,
                },
              ],
              followers: 345000,
              questions: 89000,
              isFollowing: true,
            },
            {
              id: '7',
              name: 'Backend Development',
              description: 'Server-side development',
              children: [],
              followers: 289000,
              questions: 76000,
              isFollowing: false,
            },
          ],
          followers: 634000,
          questions: 165000,
          isFollowing: true,
        },
        {
          id: '8',
          name: 'Mobile Development',
          description: 'Development of mobile applications',
          children: [
            {
              id: '9',
              name: 'React Native',
              description: 'Framework for building native apps using React',
              children: [],
              followers: 89000,
              questions: 23000,
              isFollowing: false,
            },
          ],
          followers: 234000,
          questions: 67000,
          isFollowing: false,
        },
      ],
      followers: 868000,
      questions: 232000,
      isFollowing: true,
    },
    {
      id: '10',
      name: 'Artificial Intelligence',
      description: 'Development and application of AI technologies',
      children: [
        {
          id: '11',
          name: 'Machine Learning',
          description: 'Algorithms that learn from data',
          children: [],
          followers: 189000,
          questions: 45000,
          isFollowing: true,
        },
      ],
      followers: 256000,
      questions: 58000,
      isFollowing: true,
    },
  ],
  followers: 1234000,
  questions: 488000,
  isFollowing: true,
};

const TopicHierarchyPage = () => {
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set(['1', '2', '3', '4'])); // Pre-expanded for demo
  const [searchQuery, setSearchQuery] = useState('');

  const toggleTopic = (topicId: string) => {
    setExpandedTopics(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };

  const renderTopic = (topic: any, level: number = 0) => {
    const isExpanded = expandedTopics.has(topic.id);
    const hasChildren = topic.children && topic.children.length > 0;

    return (
      <div key={topic.id} className="mb-2">
        <div 
          className={`flex items-center p-3 rounded-lg hover:bg-gray-50 ${level > 0 ? 'ml-' + (level * 4) : ''}`}
        >
          {hasChildren ? (
            <button 
              onClick={() => toggleTopic(topic.id)}
              className="mr-2 p-1 rounded hover:bg-gray-200"
            >
              {isExpanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
          ) : (
            <div className="w-6 mr-2" />
          )}
          
          <div className="flex-1">
            <div className="flex items-center">
              <Hash className="h-5 w-5 text-gray-400 mr-2" />
              <h3 className="font-medium text-gray-900">{topic.name}</h3>
              {topic.isFollowing && (
                <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                  Following
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500 ml-7">{topic.description}</p>
            <div className="flex items-center text-xs text-gray-500 ml-7 mt-1 space-x-4">
              <span className="flex items-center">
                <Users className="h-3 w-3 mr-1" />
                {topic.followers?.toLocaleString()}
              </span>
              <span className="flex items-center">
                <BookOpen className="h-3 w-3 mr-1" />
                {topic.questions?.toLocaleString()}
              </span>
            </div>
          </div>
          
          <button className="p-2 text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
        
        {hasChildren && isExpanded && (
          <div className="ml-4 border-l border-gray-200 pl-4">
            {topic.children.map((child: any) => renderTopic(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Topic Hierarchy</h1>
          <p className="text-gray-600 mt-2">Explore topics organized in a hierarchical structure</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search topics..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <button className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
              <Plus className="h-4 w-4 mr-1" />
              Create Topic
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Popular Topics</h2>
            <div className="flex flex-wrap gap-2">
              {['Technology', 'Science', 'Mathematics', 'Programming', 'Web Development', 'Machine Learning'].map((topic, index) => (
                <button
                  key={index}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 text-sm font-medium"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">All Topics</h2>
              <div className="flex space-x-2">
                <button className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg font-medium">
                  Alphabetical
                </button>
                <button className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded-lg font-medium">
                  Popularity
                </button>
                <button className="px-3 py-1 text-sm border border-gray-300 text-gray-700 rounded-lg font-medium">
                  My Topics
                </button>
              </div>
            </div>
            
            <div className="space-y-2">
              {renderTopic(mockTopicHierarchy)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Topic Management</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-medium text-gray-900">Trending Topics</h3>
              </div>
              <p className="text-sm text-gray-600">See which topics are currently popular</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Award className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-medium text-gray-900">Top Writers</h3>
              </div>
              <p className="text-sm text-gray-600">Find top writers in each topic</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <BookOpen className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-medium text-gray-900">Topic Guidelines</h3>
              </div>
              <p className="text-sm text-gray-600">Learn how to properly follow topics</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicHierarchyPage;