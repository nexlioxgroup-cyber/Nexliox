'use client';

import React, { useState } from 'react';
import { Search as SearchIcon, TrendingUp, BookOpen, Users, Hash, MessageCircle, ThumbsUp, Clock, User } from 'lucide-react';

// Mock data for search results
const mockSearchResults = [
  {
    id: '1',
    type: 'question',
    title: 'What are the best practices for React performance optimization?',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
    author: 'React Developer',
    topic: 'React (Software)',
    answers: 12,
    upvotes: 245,
    views: 12400,
    timestamp: '5 hours ago',
  },
  {
    id: '2',
    type: 'question',
    title: 'How does machine learning differ from traditional programming?',
    content: 'I\'m new to machine learning and I\'m trying to understand the fundamental differences between ML and traditional programming approaches...',
    author: 'AI Enthusiast',
    topic: 'Machine Learning',
    answers: 8,
    upvotes: 189,
    views: 8700,
    timestamp: '2 hours ago',
  },
  {
    id: '3',
    type: 'answer',
    title: 'Response to "What are the best practices for React performance optimization?"',
    content: 'The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately...',
    author: 'Senior React Developer',
    topic: 'React (Software)',
    upvotes: 189,
    timestamp: '4 hours ago',
  },
  {
    id: '4',
    type: 'user',
    name: 'React Developer',
    bio: 'Senior Frontend Engineer | React Specialist | Open Source Contributor',
    followers: 1245,
    answers: 320,
    topWriter: true,
  },
  {
    id: '5',
    type: 'topic',
    name: 'React (Software)',
    description: 'A JavaScript library for building user interfaces',
    followers: 124500,
    questions: 45000,
  },
];

const SearchPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(mockSearchResults);
  const [activeTab, setActiveTab] = useState('all');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would perform the search
    console.log('Searching for:', searchQuery);
  };

  const filteredResults = searchResults.filter(result => {
    if (activeTab === 'all') return true;
    return result.type === activeTab;
  });

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <form onSubmit={handleSearch} className="relative">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions, topics, and people..."
              className="w-full bg-gray-100 text-gray-900 rounded-full py-3 px-4 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            />
            <SearchIcon className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </form>
      </div>

      {/* Search Tabs */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {[
          { id: 'all', label: 'All', icon: SearchIcon },
          { id: 'question', label: 'Questions', icon: MessageCircle },
          { id: 'answer', label: 'Answers', icon: BookOpen },
          { id: 'user', label: 'People', icon: Users },
          { id: 'topic', label: 'Topics', icon: Hash },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center px-4 py-2 rounded-full whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <tab.icon className="h-4 w-4 mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search Results */}
      <div className="space-y-6">
        {filteredResults.map(result => (
          <div key={result.id} className="bg-white border border-gray-300 rounded-lg p-4">
            {result.type === 'question' && (
              <div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                    {result.topic}
                  </span>
                  <span className="mx-1">•</span>
                  <span>Asked by</span>
                  <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                    {result.author}
                  </span>
                  <span className="mx-1">{result.timestamp}</span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{result.title}</h3>
                
                <p className="text-gray-700 mb-3 line-clamp-2">{result.content}</p>
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <ThumbsUp className="h-5 w-5" />
                    <span>{result.upvotes} upvotes</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <MessageCircle className="h-5 w-5" />
                    <span>{result.answers} answers</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <Clock className="h-5 w-5" />
                    <span>{result.views} views</span>
                  </button>
                </div>
              </div>
            )}
            
            {result.type === 'answer' && (
              <div>
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                    {result.topic}
                  </span>
                  <span className="mx-1">•</span>
                  <span>Answer by</span>
                  <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                    {result.author}
                  </span>
                  <span className="mx-1">{result.timestamp}</span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{result.title}</h3>
                
                <p className="text-gray-700 mb-3 line-clamp-2">{result.content}</p>
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <ThumbsUp className="h-5 w-5" />
                    <span>{result.upvotes} upvotes</span>
                  </button>
                </div>
              </div>
            )}
            
            {result.type === 'user' && (
              <div className="flex items-center">
                <img 
                  src="https://via.placeholder.com/50x50/6366f1/ffffff?text=UD" 
                  alt="User Avatar" 
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <h3 className="text-lg font-bold text-gray-900">{result.name}</h3>
                    {result.topWriter && (
                      <span className="ml-2 flex items-center text-green-600 text-sm">
                        <TrendingUp className="h-4 w-4 mr-1" />
                        Top Writer
                      </span>
                    )}
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{result.bio}</p>
                  <div className="flex items-center text-sm text-gray-500 space-x-4">
                    <span>{result.followers} followers</span>
                    <span>{result.answers} answers</span>
                  </div>
                </div>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                  Follow
                </button>
              </div>
            )}
            
            {result.type === 'topic' && (
              <div>
                <div className="flex items-center">
                  <Hash className="h-6 w-6 text-blue-600 mr-3" />
                  <h3 className="text-lg font-bold text-gray-900">{result.name}</h3>
                </div>
                <p className="text-gray-600 mt-2">{result.description}</p>
                <div className="flex items-center text-sm text-gray-500 mt-3 space-x-4">
                  <span>{result.followers} followers</span>
                  <span>{result.questions} questions</span>
                </div>
                <button className="mt-3 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                  Follow Topic
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Results
        </button>
      </div>
    </div>
  );
};

export default SearchPage;