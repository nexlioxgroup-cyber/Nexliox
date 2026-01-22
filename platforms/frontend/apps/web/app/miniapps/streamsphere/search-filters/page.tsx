'use client';

import React, { useState } from 'react';
import { Search, Play, ThumbsUp, MessageCircle, Share, MoreHorizontal, Clock, Users, Music, Gamepad2, Lightbulb, Film, Heart, Filter, X } from 'lucide-react';

// Mock data for search filters
const filterOptions = {
  uploadDate: [
    { id: 'any', label: 'Any time', selected: true },
    { id: 'today', label: 'Today', selected: false },
    { id: 'week', label: 'This week', selected: false },
    { id: 'month', label: 'This month', selected: false },
    { id: 'year', label: 'This year', selected: false },
  ],
  duration: [
    { id: 'any', label: 'Any duration', selected: true },
    { id: 'short', label: 'Short (under 4 minutes)', selected: false },
    { id: 'medium', label: 'Medium (4-20 minutes)', selected: false },
    { id: 'long', label: 'Long (over 20 minutes)', selected: false },
  ],
  type: [
    { id: 'all', label: 'All types', selected: true },
    { id: 'video', label: 'Videos', selected: false },
    { id: 'live', label: 'Live streams', selected: false },
    { id: 'shorts', label: 'Shorts', selected: false },
  ],
  features: [
    { id: 'hd', label: 'HD videos', selected: false },
    { id: 'subtitles', label: 'Subtitles/CC', selected: false },
    { id: 'creative_commons', label: 'Creative Commons', selected: false },
    { id: '360', label: '360° videos', selected: false },
    { id: 'vr180', label: 'VR180', selected: false },
    { id: '3d', label: '3D', selected: false },
    { id: 'hdr', label: 'HDR', selected: false },
  ],
  sortBy: [
    { id: 'relevance', label: 'Most relevant', selected: true },
    { id: 'upload_date', label: 'Upload date', selected: false },
    { id: 'view_count', label: 'View count', selected: false },
    { id: 'rating', label: 'Rating', selected: false },
  ],
  location: [
    { id: 'any', label: 'Any location', selected: true },
    { id: 'us', label: 'United States', selected: false },
    { id: 'uk', label: 'United Kingdom', selected: false },
    { id: 'ca', label: 'Canada', selected: false },
    { id: 'au', label: 'Australia', selected: false },
  ],
};

const StreamSphereSearchFiltersPage = () => {
  const [filters, setFilters] = useState(filterOptions);
  const [searchQuery, setSearchQuery] = useState('Next.js tutorial');
  const [showFilters, setShowFilters] = useState(true);

  const toggleFilter = (category: keyof typeof filterOptions, id: string) => {
    setFilters(prev => {
      const newFilters = { ...prev };
      const categoryFilters = [...newFilters[category]];
      
      // For single selection filters (like sort by, upload date, duration, type)
      if (['uploadDate', 'duration', 'type', 'sortBy', 'location'].includes(category)) {
        newFilters[category] = categoryFilters.map(filter => ({
          ...filter,
          selected: filter.id === id
        }));
      } 
      // For multi-selection filters (like features)
      else {
        newFilters[category] = categoryFilters.map(filter => 
          filter.id === id ? { ...filter, selected: !filter.selected } : filter
        );
      }
      
      return newFilters;
    });
  };

  const clearAllFilters = () => {
    setFilters({
      uploadDate: filterOptions.uploadDate.map(f => ({ ...f, selected: f.id === 'any' })),
      duration: filterOptions.duration.map(f => ({ ...f, selected: f.id === 'any' })),
      type: filterOptions.type.map(f => ({ ...f, selected: f.id === 'all' })),
      features: filterOptions.features.map(f => ({ ...f, selected: false })),
      sortBy: filterOptions.sortBy.map(f => ({ ...f, selected: f.id === 'relevance' })),
      location: filterOptions.location.map(f => ({ ...f, selected: f.id === 'any' })),
    });
  };

  const applyFilters = () => {
    // In a real app, this would apply the filters to the search results
    console.log('Filters applied:', filters);
    setShowFilters(false);
  };

  const selectedFiltersCount = Object.values(filters).reduce((count, category) => {
    return count + category.filter(f => f.selected).length;
  }, 0);

  return (
    <div className="p-4 max-w-7xl mx-auto">
      {/* Search Header */}
      <div className="mb-6">
        <form className="flex">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos..."
              className="w-full bg-gray-800 text-white rounded-l-full py-3 px-6 pl-12 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          </div>
          <button 
            type="submit"
            className="bg-red-600 hover:bg-red-700 text-white px-6 rounded-r-full font-medium"
          >
            Search
          </button>
        </form>
      </div>

      {/* Results Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">
          Search Filters
        </h1>
        <div className="flex items-center space-x-4">
          <button 
            onClick={clearAllFilters}
            className="text-red-500 hover:text-red-400"
          >
            Clear all
          </button>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-full"
          >
            <Filter className="h-5 w-5 mr-2" />
            Filters ({selectedFiltersCount})
          </button>
        </div>
      </div>

      {/* Filter Options */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Upload Date Filter */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Upload Date
          </h3>
          <div className="space-y-2">
            {filters.uploadDate.map((option) => (
              <button
                key={option.id}
                onClick={() => toggleFilter('uploadDate', option.id)}
                className={`w-full text-left px-3 py-2 rounded ${
                  option.selected
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-gray-700 text-gray-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Duration Filter */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Play className="h-5 w-5 mr-2" />
            Duration
          </h3>
          <div className="space-y-2">
            {filters.duration.map((option) => (
              <button
                key={option.id}
                onClick={() => toggleFilter('duration', option.id)}
                className={`w-full text-left px-3 py-2 rounded ${
                  option.selected
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-gray-700 text-gray-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Type Filter */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Type
          </h3>
          <div className="space-y-2">
            {filters.type.map((option) => (
              <button
                key={option.id}
                onClick={() => toggleFilter('type', option.id)}
                className={`w-full text-left px-3 py-2 rounded ${
                  option.selected
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-gray-700 text-gray-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort By Filter */}
        <div className="bg-gray-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
            <Lightbulb className="h-5 w-5 mr-2" />
            Sort By
          </h3>
          <div className="space-y-2">
            {filters.sortBy.map((option) => (
              <button
                key={option.id}
                onClick={() => toggleFilter('sortBy', option.id)}
                className={`w-full text-left px-3 py-2 rounded ${
                  option.selected
                    ? 'bg-red-600 text-white'
                    : 'hover:bg-gray-700 text-gray-300'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Features Filter */}
      <div className="mt-6 bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Heart className="h-5 w-5 mr-2" />
          Features
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {filters.features.map((option) => (
            <button
              key={option.id}
              onClick={() => toggleFilter('features', option.id)}
              className={`flex items-center px-3 py-2 rounded ${
                option.selected
                  ? 'bg-red-600 text-white'
                  : 'hover:bg-gray-700 text-gray-300'
              }`}
            >
              {option.selected ? <X className="h-4 w-4 mr-2" /> : <Heart className="h-4 w-4 mr-2" />}
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Location Filter */}
      <div className="mt-6 bg-gray-800 rounded-lg p-4">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
          <Users className="h-5 w-5 mr-2" />
          Location
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {filters.location.map((option) => (
            <button
              key={option.id}
              onClick={() => toggleFilter('location', option.id)}
              className={`px-3 py-2 rounded ${
                option.selected
                  ? 'bg-red-600 text-white'
                  : 'hover:bg-gray-700 text-gray-300'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Apply Filters Button */}
      <div className="mt-8 flex justify-center">
        <button 
          onClick={applyFilters}
          className="bg-red-600 hover:bg-red-700 text-white px-8 py-3 rounded-full font-medium transition-colors"
        >
          Apply Filters
        </button>
      </div>
    </div>
  );
};

export default StreamSphereSearchFiltersPage;