'use client';

import React, { useState } from 'react';
import { Search as SearchIcon, Filter, TrendingUp, BookOpen, Users, Hash, MessageCircle, ThumbsUp, Clock, User, X, Check, ChevronDown, ChevronRight } from 'lucide-react';

const SearchFiltersPage = () => {
  const [activeFilters, setActiveFilters] = useState({
    timeRange: 'all',
    content: 'all',
    type: 'all',
    sort: 'relevance',
    topics: [] as string[],
    authors: [] as string[],
    languages: [] as string[],
  });

  const [showTimeFilter, setShowTimeFilter] = useState(true);
  const [showContentFilter, setShowContentFilter] = useState(true);
  const [showTypeFilter, setShowTypeFilter] = useState(true);
  const [showSortFilter, setShowSortFilter] = useState(true);

  // Mock data for filter options
  const timeRanges = [
    { id: 'all', label: 'All time' },
    { id: 'pastDay', label: 'Past 24 hours' },
    { id: 'pastWeek', label: 'Past week' },
    { id: 'pastMonth', label: 'Past month' },
    { id: 'pastYear', label: 'Past year' },
  ];

  const contentTypes = [
    { id: 'all', label: 'All content' },
    { id: 'withAnswers', label: 'Questions with answers' },
    { id: 'noAnswers', label: 'Questions without answers' },
    { id: 'withUpvotes', label: 'Highly upvoted' },
    { id: 'withComments', label: 'Most commented' },
  ];

  const resultTypes = [
    { id: 'all', label: 'All types' },
    { id: 'question', label: 'Questions' },
    { id: 'answer', label: 'Answers' },
    { id: 'post', label: 'Posts' },
    { id: 'user', label: 'Users' },
    { id: 'topic', label: 'Topics' },
  ];

  const sortOptions = [
    { id: 'relevance', label: 'Most relevant' },
    { id: 'mostRecent', label: 'Most recent' },
    { id: 'mostUpvoted', label: 'Most upvoted' },
    { id: 'mostAnswered', label: 'Most answered' },
    { id: 'mostViewed', label: 'Most viewed' },
  ];

  const mockTopics = [
    'React (Software)', 'Machine Learning', 'JavaScript', 'TypeScript', 
    'Web Development', 'Frontend Development', 'Backend Development', 
    'Artificial Intelligence', 'Python', 'Software Engineering'
  ];

  const toggleFilter = (filterType: string, value: string) => {
    if (filterType === 'topics') {
      if (activeFilters.topics.includes(value)) {
        setActiveFilters(prev => ({
          ...prev,
          topics: prev.topics.filter(topic => topic !== value)
        }));
      } else {
        setActiveFilters(prev => ({
          ...prev,
          topics: [...prev.topics, value]
        }));
      }
    } else if (filterType === 'authors') {
      if (activeFilters.authors.includes(value)) {
        setActiveFilters(prev => ({
          ...prev,
          authors: prev.authors.filter(author => author !== value)
        }));
      } else {
        setActiveFilters(prev => ({
          ...prev,
          authors: [...prev.authors, value]
        }));
      }
    } else if (filterType === 'languages') {
      if (activeFilters.languages.includes(value)) {
        setActiveFilters(prev => ({
          ...prev,
          languages: prev.languages.filter(lang => lang !== value)
        }));
      } else {
        setActiveFilters(prev => ({
          ...prev,
          languages: [...prev.languages, value]
        }));
      }
    } else {
      setActiveFilters(prev => ({
        ...prev,
        [filterType]: value
      }));
    }
  };

  const removeFilter = (filterType: string, value: string) => {
    if (filterType === 'topics') {
      setActiveFilters(prev => ({
        ...prev,
        topics: prev.topics.filter(topic => topic !== value)
      }));
    } else if (filterType === 'authors') {
      setActiveFilters(prev => ({
        ...prev,
        authors: prev.authors.filter(author => author !== value)
      }));
    } else if (filterType === 'languages') {
      setActiveFilters(prev => ({
        ...prev,
        languages: prev.languages.filter(lang => lang !== value)
      }));
    }
  };

  const clearAllFilters = () => {
    setActiveFilters({
      timeRange: 'all',
      content: 'all',
      type: 'all',
      sort: 'relevance',
      topics: [],
      authors: [],
      languages: [],
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Search Filters</h1>
          <p className="text-gray-600 mt-2">Refine your search results with these filters</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm p-6 sticky top-8">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
                <button 
                  onClick={clearAllFilters}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear all
                </button>
              </div>

              {/* Time Range Filter */}
              <div className="mb-6">
                <div 
                  className="flex justify-between items-center cursor-pointer mb-3"
                  onClick={() => setShowTimeFilter(!showTimeFilter)}
                >
                  <h3 className="font-medium text-gray-900">Time Range</h3>
                  {showTimeFilter ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
                {showTimeFilter && (
                  <div className="space-y-2">
                    {timeRanges.map((range) => (
                      <div key={range.id} className="flex items-center">
                        <input
                          type="radio"
                          id={`time-${range.id}`}
                          name="timeRange"
                          checked={activeFilters.timeRange === range.id}
                          onChange={() => toggleFilter('timeRange', range.id)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor={`time-${range.id}`} className="ml-2 text-gray-700">
                          {range.label}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Content Type Filter */}
              <div className="mb-6">
                <div 
                  className="flex justify-between items-center cursor-pointer mb-3"
                  onClick={() => setShowContentFilter(!showContentFilter)}
                >
                  <h3 className="font-medium text-gray-900">Content Type</h3>
                  {showContentFilter ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
                {showContentFilter && (
                  <div className="space-y-2">
                    {contentTypes.map((type) => (
                      <div key={type.id} className="flex items-center">
                        <input
                          type="radio"
                          id={`content-${type.id}`}
                          name="contentType"
                          checked={activeFilters.content === type.id}
                          onChange={() => toggleFilter('content', type.id)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor={`content-${type.id}`} className="ml-2 text-gray-700">
                          {type.label}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Result Type Filter */}
              <div className="mb-6">
                <div 
                  className="flex justify-between items-center cursor-pointer mb-3"
                  onClick={() => setShowTypeFilter(!showTypeFilter)}
                >
                  <h3 className="font-medium text-gray-900">Result Type</h3>
                  {showTypeFilter ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
                {showTypeFilter && (
                  <div className="space-y-2">
                    {resultTypes.map((type) => (
                      <div key={type.id} className="flex items-center">
                        <input
                          type="radio"
                          id={`type-${type.id}`}
                          name="resultType"
                          checked={activeFilters.type === type.id}
                          onChange={() => toggleFilter('type', type.id)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor={`type-${type.id}`} className="ml-2 text-gray-700">
                          {type.label}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sort By Filter */}
              <div className="mb-6">
                <div 
                  className="flex justify-between items-center cursor-pointer mb-3"
                  onClick={() => setShowSortFilter(!showSortFilter)}
                >
                  <h3 className="font-medium text-gray-900">Sort By</h3>
                  {showSortFilter ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
                {showSortFilter && (
                  <div className="space-y-2">
                    {sortOptions.map((option) => (
                      <div key={option.id} className="flex items-center">
                        <input
                          type="radio"
                          id={`sort-${option.id}`}
                          name="sortBy"
                          checked={activeFilters.sort === option.id}
                          onChange={() => toggleFilter('sort', option.id)}
                          className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                        />
                        <label htmlFor={`sort-${option.id}`} className="ml-2 text-gray-700">
                          {option.label}
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Topics Filter */}
              <div className="mb-6">
                <h3 className="font-medium text-gray-900 mb-3">Topics</h3>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {mockTopics.map((topic) => (
                    <div key={topic} className="flex items-center">
                      <input
                        type="checkbox"
                        id={`topic-${topic}`}
                        checked={activeFilters.topics.includes(topic)}
                        onChange={() => toggleFilter('topics', topic)}
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor={`topic-${topic}`} className="ml-2 text-gray-700">
                        {topic}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Active Filters and Results */}
          <div className="lg:col-span-3">
            {/* Active Filters */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Active Filters</h2>
                <span className="text-sm text-gray-500">Click to remove</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {activeFilters.timeRange !== 'all' && (
                  <div 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full cursor-pointer hover:bg-blue-200"
                    onClick={() => toggleFilter('timeRange', 'all')}
                  >
                    {timeRanges.find(t => t.id === activeFilters.timeRange)?.label}
                    <X className="h-4 w-4 ml-1" />
                  </div>
                )}
                
                {activeFilters.content !== 'all' && (
                  <div 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full cursor-pointer hover:bg-blue-200"
                    onClick={() => toggleFilter('content', 'all')}
                  >
                    {contentTypes.find(c => c.id === activeFilters.content)?.label}
                    <X className="h-4 w-4 ml-1" />
                  </div>
                )}
                
                {activeFilters.type !== 'all' && (
                  <div 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full cursor-pointer hover:bg-blue-200"
                    onClick={() => toggleFilter('type', 'all')}
                  >
                    {resultTypes.find(t => t.id === activeFilters.type)?.label}
                    <X className="h-4 w-4 ml-1" />
                  </div>
                )}
                
                {activeFilters.sort !== 'relevance' && (
                  <div 
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full cursor-pointer hover:bg-blue-200"
                    onClick={() => toggleFilter('sort', 'relevance')}
                  >
                    {sortOptions.find(s => s.id === activeFilters.sort)?.label}
                    <X className="h-4 w-4 ml-1" />
                  </div>
                )}
                
                {activeFilters.topics.map((topic) => (
                  <div 
                    key={topic}
                    className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full cursor-pointer hover:bg-blue-200"
                    onClick={() => removeFilter('topics', topic)}
                  >
                    {topic}
                    <X className="h-4 w-4 ml-1" />
                  </div>
                ))}
              </div>
            </div>

            {/* Results Preview */}
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Search Results Preview</h2>
                <span className="text-sm text-gray-500">124 results</span>
              </div>
              
              <div className="space-y-6">
                <div className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <User className="h-5 w-5 text-gray-400" />
                    <span className="font-semibold text-gray-900">React Developer</span>
                    <span className="text-gray-500">·</span>
                    <span className="text-gray-500 text-sm">5 hours ago</span>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">What are the best practices for React performance optimization?</h3>
                  <p className="text-gray-700 mb-4">I've been working with React for a while now and I'm looking for the latest best practices for optimizing performance...</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="h-4 w-4" />
                      <span>12 answers</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <ThumbsUp className="h-4 w-4" />
                      <span>245 upvotes</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span>#React (Software)</span>
                    </span>
                  </div>
                </div>
                
                <div className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                  <div className="flex items-center space-x-2 mb-2">
                    <User className="h-5 w-5 text-gray-400" />
                    <span className="font-semibold text-gray-900">Frontend Expert</span>
                    <span className="text-gray-500">·</span>
                    <span className="text-gray-500 text-sm">2 hours ago</span>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-2">How to optimize React component rendering?</h3>
                  <p className="text-gray-700 mb-4">I'm working on a large React application and experiencing performance issues...</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="h-4 w-4" />
                      <span>8 answers</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <ThumbsUp className="h-4 w-4" />
                      <span>189 upvotes</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <span>#React (Software)</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchFiltersPage;