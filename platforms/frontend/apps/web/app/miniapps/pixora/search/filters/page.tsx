'use client';

import { useState } from 'react';
import { Search, User, Hash, Play, Users, Plus, Home, Compass, Instagram, Settings, X, MapPin, Clock, Calendar, Filter, SlidersHorizontal } from 'lucide-react';

interface FilterOption {
  id: string;
  name: string;
  value: string;
  selected: boolean;
}

const timeFilters: FilterOption[] = [
  { id: '1', name: 'Any time', value: 'any', selected: true },
  { id: '2', name: 'Past 24 hours', value: 'day', selected: false },
  { id: '3', name: 'Past week', value: 'week', selected: false },
  { id: '4', name: 'Past month', value: 'month', selected: false },
  { id: '5', name: 'Past year', value: 'year', selected: false },
];

const locationFilters: FilterOption[] = [
  { id: '1', name: 'Near me', value: 'near', selected: false },
  { id: '2', name: 'United States', value: 'us', selected: true },
  { id: '3', name: 'Europe', value: 'europe', selected: false },
  { id: '4', name: 'Asia', value: 'asia', selected: false },
  { id: '5', name: 'Custom location', value: 'custom', selected: false },
];

const contentFilters: FilterOption[] = [
  { id: '1', name: 'Photos', value: 'photos', selected: true },
  { id: '2', name: 'Videos', value: 'videos', selected: false },
  { id: '3', name: 'Reels', value: 'reels', selected: false },
  { id: '4', name: 'Stories', value: 'stories', selected: false },
  { id: '5', name: 'Posts with tags', value: 'tagged', selected: false },
];

export default function PixoraSearchFiltersPage() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('travel');
  const [activeFilterTab, setActiveFilterTab] = useState<'time' | 'location' | 'content'>('time');
  const [timeOptions, setTimeOptions] = useState<FilterOption[]>(timeFilters);
  const [locationOptions, setLocationOptions] = useState<FilterOption[]>(locationFilters);
  const [contentOptions, setContentOptions] = useState<FilterOption[]>(contentFilters);

  const handleTimeFilterChange = (id: string) => {
    const updatedOptions = timeOptions.map(option => ({
      ...option,
      selected: option.id === id
    }));
    setTimeOptions(updatedOptions);
  };

  const handleLocationFilterChange = (id: string) => {
    const updatedOptions = locationOptions.map(option => ({
      ...option,
      selected: option.id === id
    }));
    setLocationOptions(updatedOptions);
  };

  const handleContentFilterChange = (id: string) => {
    const updatedOptions = contentOptions.map(option => ({
      ...option,
      selected: option.id === id
    }));
    setContentOptions(updatedOptions);
  };

  const handleApplyFilters = () => {
    console.log('Applying filters:', {
      time: timeOptions.find(opt => opt.selected)?.value,
      location: locationOptions.find(opt => opt.selected)?.value,
      content: contentOptions.find(opt => opt.selected)?.value
    });
    // In a real app, this would apply the filters to the search results
  };

  const handleClearFilters = () => {
    // Reset all filters to default
    setTimeOptions(timeFilters);
    setLocationOptions(locationFilters);
    setContentOptions(contentFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center">
          <div className="flex items-center flex-1">
            <button className="p-2 rounded-full hover:bg-gray-100 mr-2">
              <X className="h-6 w-6" />
            </button>
            
            <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 flex-1">
              <Search className="h-5 w-5 text-gray-500 mr-2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search"
                className="bg-transparent w-full outline-none"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Filter Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex">
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                activeFilterTab === 'time' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveFilterTab('time')}
            >
              <Clock className="h-5 w-5 mr-2" />
              Time
            </button>
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                activeFilterTab === 'location' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveFilterTab('location')}
            >
              <MapPin className="h-5 w-5 mr-2" />
              Location
            </button>
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                activeFilterTab === 'content' ? 'text-black border-b-2 border-black' : 'text-gray-500'
              }`}
              onClick={() => setActiveFilterTab('content')}
            >
              <Filter className="h-5 w-5 mr-2" />
              Content
            </button>
          </div>
        </div>

        {/* Filter Content */}
        <div className="bg-white">
          {activeFilterTab === 'time' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">When</h2>
              <div className="space-y-2">
                {timeOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer ${
                      option.selected ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleTimeFilterChange(option.id)}
                  >
                    <span>{option.name}</span>
                    {option.selected && <SlidersHorizontal className="h-5 w-5 text-blue-500" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeFilterTab === 'location' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">Where</h2>
              <div className="space-y-2">
                {locationOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer ${
                      option.selected ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleLocationFilterChange(option.id)}
                  >
                    <span>{option.name}</span>
                    {option.selected && <SlidersHorizontal className="h-5 w-5 text-blue-500" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeFilterTab === 'content' && (
            <div className="p-4">
              <h2 className="font-semibold mb-4">Content Type</h2>
              <div className="space-y-2">
                {contentOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`flex items-center justify-between p-3 rounded-lg cursor-pointer ${
                      option.selected ? 'bg-blue-50 border border-blue-200' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => handleContentFilterChange(option.id)}
                  >
                    <span>{option.name}</span>
                    {option.selected && <SlidersHorizontal className="h-5 w-5 text-blue-500" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Apply/Clear Buttons */}
          <div className="p-4 border-t border-gray-200 flex space-x-3">
            <button 
              className="flex-1 py-3 rounded-lg font-semibold border border-gray-300"
              onClick={handleClearFilters}
            >
              Clear
            </button>
            <button 
              className="flex-1 py-3 rounded-lg font-semibold bg-blue-500 text-white"
              onClick={handleApplyFilters}
            >
              Apply
            </button>
          </div>
        </div>

        {/* Recent Searches */}
        <div className="bg-white mt-4">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold">Recent searches</h2>
          </div>
          <div className="p-4">
            <div className="space-y-3">
              {['travel', 'food', 'photography', 'nature', 'art'].map((term, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="h-5 w-5 text-gray-500 mr-3" />
                    <span>{term}</span>
                  </div>
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <X className="h-5 w-5 text-gray-500" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}