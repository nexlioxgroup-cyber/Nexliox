'use client';

import React, { useState } from 'react';
import { Search, Filter, Clock, ThumbsUp, MessageCircle, Eye, TrendingUp, Award, Hash, Users, Calendar, Star } from 'lucide-react';

const SearchFiltersPage = () => {
  const [filters, setFilters] = useState({
    timeRange: 'all',
    sortBy: 'relevance',
    contentTypes: ['question', 'answer', 'post'],
    topics: [],
    authors: [],
    minUpvotes: 0,
    hasAnswers: null as boolean | null,
    isFollowing: null as boolean | null,
  });

  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);

  // Mock available topics and authors
  const availableTopics = [
    'React (Software)', 'Machine Learning', 'JavaScript', 'TypeScript', 
    'Python', 'Web Development', 'Frontend Development', 'Backend Development',
    'Artificial Intelligence', 'Data Science', 'Mobile Development', 'DevOps'
  ];

  const availableAuthors = [
    'React Developer', 'AI Enthusiast', 'Design Guru', 'Senior Developer',
    'Frontend Expert', 'Backend Engineer', 'Full Stack Developer'
  ];

  const handleContentTypeToggle = (type: string) => {
    if (filters.contentTypes.includes(type)) {
      setFilters({
        ...filters,
        contentTypes: filters.contentTypes.filter(t => t !== type)
      });
    } else {
      setFilters({
        ...filters,
        contentTypes: [...filters.contentTypes, type]
      });
    }
  };

  const toggleTopic = (topic: string) => {
    if (selectedTopics.includes(topic)) {
      setSelectedTopics(selectedTopics.filter(t => t !== topic));
    } else {
      setSelectedTopics([...selectedTopics, topic]);
    }
  };

  const toggleAuthor = (author: string) => {
    if (selectedAuthors.includes(author)) {
      setSelectedAuthors(selectedAuthors.filter(a => a !== author));
    } else {
      setSelectedAuthors([...selectedAuthors, author]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Search Filters</h1>
        <p className="text-gray-600">Refine your search results</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Filter Categories */}
        <div className="lg:col-span-1 space-y-6">
          {/* Time Range */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Time Range
            </h2>
            <div className="space-y-2">
              {[
                { value: 'all', label: 'All Time' },
                { value: 'hour', label: 'Past Hour' },
                { value: 'day', label: 'Past 24 Hours' },
                { value: 'week', label: 'Past Week' },
                { value: 'month', label: 'Past Month' },
                { value: 'year', label: 'Past Year' },
              ].map(option => (
                <div key={option.value} className="flex items-center">
                  <input
                    type="radio"
                    id={option.value}
                    name="timeRange"
                    checked={filters.timeRange === option.value}
                    onChange={() => setFilters({ ...filters, timeRange: option.value })}
                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <label htmlFor={option.value} className="ml-2 block text-sm text-gray-700">
                    {option.label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Sort By */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Sort By
            </h2>
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="relevance">Most Relevant</option>
              <option value="upvotes">Most Upvotes</option>
              <option value="answers">Most Answers</option>
              <option value="views">Most Views</option>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>

          {/* Content Types */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Content Types
            </h2>
            <div className="space-y-2">
              {[
                { value: 'question', label: 'Questions', icon: MessageCircle },
                { value: 'answer', label: 'Answers', icon: Award },
                { value: 'post', label: 'Posts', icon: Star },
              ].map(type => {
                const IconComponent = type.icon;
                return (
                  <div key={type.value} className="flex items-center">
                    <input
                      type="checkbox"
                      id={type.value}
                      checked={filters.contentTypes.includes(type.value)}
                      onChange={() => handleContentTypeToggle(type.value)}
                      className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <label htmlFor={type.value} className="ml-2 block text-sm text-gray-700 flex items-center">
                      <IconComponent className="h-4 w-4 mr-2" />
                      {type.label}
                    </label>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Minimum Upvotes */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <ThumbsUp className="h-5 w-5 mr-2" />
              Minimum Upvotes
            </h2>
            <div className="space-y-2">
              {[0, 5, 10, 25, 50, 100].map(value => (
                <div key={value} className="flex items-center">
                  <input
                    type="radio"
                    id={`upvotes-${value}`}
                    name="minUpvotes"
                    checked={filters.minUpvotes === value}
                    onChange={() => setFilters({ ...filters, minUpvotes: value })}
                    className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                  />
                  <label htmlFor={`upvotes-${value}`} className="ml-2 block text-sm text-gray-700">
                    {value}+ upvotes
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel - Topics and Authors */}
        <div className="lg:col-span-2 space-y-6">
          {/* Topics Filter */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Hash className="h-5 w-5 mr-2" />
              Topics
            </h2>
            
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Selected Topics:</h3>
              <div className="flex flex-wrap gap-2">
                {selectedTopics.map(topic => (
                  <span 
                    key={topic} 
                    className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
                  >
                    {topic}
                    <button 
                      onClick={() => toggleTopic(topic)}
                      className="ml-2 text-blue-800 hover:text-blue-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Available Topics:</h3>
              <div className="flex flex-wrap gap-2">
                {availableTopics.map(topic => (
                  <button
                    key={topic}
                    onClick={() => toggleTopic(topic)}
                    className={`px-3 py-1 rounded-full text-sm ${
                      selectedTopics.includes(topic)
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Authors Filter */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Authors
            </h2>
            
            <div className="mb-4">
              <h3 className="font-medium text-gray-900 mb-2">Selected Authors:</h3>
              <div className="flex flex-wrap gap-2">
                {selectedAuthors.map(author => (
                  <span 
                    key={author} 
                    className="inline-flex items-center px-3 py-1 rounded-full bg-green-100 text-green-800 text-sm"
                  >
                    {author}
                    <button 
                      onClick={() => toggleAuthor(author)}
                      className="ml-2 text-green-800 hover:text-green-900"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Available Authors:</h3>
              <div className="flex flex-wrap gap-2">
                {availableAuthors.map(author => (
                  <button
                    key={author}
                    onClick={() => toggleAuthor(author)}
                    className={`px-3 py-1 rounded-full text-sm ${
                      selectedAuthors.includes(author)
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {author}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Filters */}
          <div className="bg-white border border-gray-300 rounded-lg p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Additional Filters
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="hasAnswers"
                  checked={filters.hasAnswers === true}
                  onChange={() => setFilters({ 
                    ...filters, 
                    hasAnswers: filters.hasAnswers === true ? null : true as boolean | null
                  })}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="hasAnswers" className="ml-2 block text-sm text-gray-700">
                  Has answers
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="noAnswers"
                  checked={filters.hasAnswers === false}
                  onChange={() => setFilters({ 
                    ...filters, 
                    hasAnswers: filters.hasAnswers === false ? null : false as boolean | null
                  })}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="noAnswers" className="ml-2 block text-sm text-gray-700">
                  No answers
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="following"
                  checked={filters.isFollowing === true}
                  onChange={() => setFilters({ 
                    ...filters, 
                    isFollowing: filters.isFollowing === true ? null : true as boolean | null
                  })}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="following" className="ml-2 block text-sm text-gray-700">
                  From people I follow
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="topWriters"
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label htmlFor="topWriters" className="ml-2 block text-sm text-gray-700">
                  From Top Writers
                </label>
              </div>
            </div>
          </div>

          {/* Apply Filters Button */}
          <div className="flex justify-end">
            <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-full font-medium">
              Apply Filters
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchFiltersPage;