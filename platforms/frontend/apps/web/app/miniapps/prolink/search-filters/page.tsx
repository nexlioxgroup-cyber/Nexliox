'use client';

import React, { useState } from 'react';
import { Search, Users, Building, Briefcase, Hash, Calendar, MapPin, Filter, X, ChevronDown, ChevronRight } from 'lucide-react';

// Define types for search filters
interface FilterOption {
  id: string;
  name: string;
  count: number;
}

interface FilterCategory {
  [key: string]: FilterOption[] | undefined;
  location?: FilterOption[];
  industry?: FilterOption[];
  currentCompany?: FilterOption[];
  school?: FilterOption[];
  connectionLevel?: FilterOption[];
  followStatus?: FilterOption[];
  companySize?: FilterOption[];
  headquarters?: FilterOption[];
  type?: FilterOption[];
  jobType?: FilterOption[];
  experienceLevel?: FilterOption[];
  salaryRange?: FilterOption[];
  remote?: FilterOption[];
  datePosted?: FilterOption[];
  contentCategory?: FilterOption[];
  author?: FilterOption[];
}

interface Filters {
  people: FilterCategory;
  companies: FilterCategory;
  jobs: FilterCategory;
  articles: FilterCategory;
}

// Mock data for search filters
const mockFilters: Filters = {
  people: {
    location: [
      { id: 'us', name: 'United States', count: 1245 },
      { id: 'uk', name: 'United Kingdom', count: 876 },
      { id: 'ca', name: 'Canada', count: 567 },
      { id: 'au', name: 'Australia', count: 432 },
    ],
    industry: [
      { id: 'tech', name: 'Technology', count: 987 },
      { id: 'finance', name: 'Finance', count: 765 },
      { id: 'health', name: 'Healthcare', count: 654 },
      { id: 'education', name: 'Education', count: 543 },
    ],
    currentCompany: [
      { id: 'google', name: 'Google', count: 123 },
      { id: 'microsoft', name: 'Microsoft', count: 102 },
      { id: 'apple', name: 'Apple', count: 98 },
      { id: 'amazon', name: 'Amazon', count: 87 },
    ],
    school: [
      { id: 'harvard', name: 'Harvard University', count: 78 },
      { id: 'stanford', name: 'Stanford University', count: 65 },
      { id: 'mit', name: 'MIT', count: 54 },
      { id: 'berkeley', name: 'UC Berkeley', count: 43 },
    ],
    connectionLevel: [
      { id: 'first', name: '1st connections', count: 234 },
      { id: 'second', name: '2nd connections', count: 1245 },
      { id: 'third', name: '3rd+ connections', count: 3456 },
    ],
    followStatus: [
      { id: 'followed', name: 'Following', count: 124 },
      { id: 'notFollowed', name: 'Not following', count: 567 },
    ],
  },
  companies: {
    industry: [
      { id: 'tech', name: 'Technology', count: 987 },
      { id: 'finance', name: 'Finance', count: 765 },
      { id: 'health', name: 'Healthcare', count: 654 },
      { id: 'education', name: 'Education', count: 543 },
    ],
    companySize: [
      { id: 'small', name: '1-50 employees', count: 123 },
      { id: 'medium', name: '51-200 employees', count: 234 },
      { id: 'large', name: '201-500 employees', count: 345 },
      { id: 'xlarge', name: '501-1000 employees', count: 456 },
      { id: 'xxlarge', name: '1001+ employees', count: 567 },
    ],
    headquarters: [
      { id: 'us', name: 'United States', count: 1245 },
      { id: 'uk', name: 'United Kingdom', count: 876 },
      { id: 'ca', name: 'Canada', count: 567 },
      { id: 'au', name: 'Australia', count: 432 },
    ],
    type: [
      { id: 'public', name: 'Public', count: 234 },
      { id: 'private', name: 'Private', count: 456 },
      { id: 'nonprofit', name: 'Nonprofit', count: 123 },
      { id: 'partnership', name: 'Partnership', count: 78 },
    ],
  },
  jobs: {
    jobType: [
      { id: 'fulltime', name: 'Full-time', count: 1245 },
      { id: 'parttime', name: 'Part-time', count: 876 },
      { id: 'contract', name: 'Contract', count: 567 },
      { id: 'temporary', name: 'Temporary', count: 432 },
      { id: 'internship', name: 'Internship', count: 321 },
    ],
    experienceLevel: [
      { id: 'entry', name: 'Entry level', count: 987 },
      { id: 'associate', name: 'Associate', count: 765 },
      { id: 'mid', name: 'Mid-Senior level', count: 654 },
      { id: 'director', name: 'Director', count: 543 },
      { id: 'executive', name: 'Executive', count: 432 },
    ],
    salaryRange: [
      { id: '0-50', name: '$0 - $50,000', count: 123 },
      { id: '50-100', name: '$50,001 - $100,000', count: 234 },
      { id: '100-150', name: '$100,001 - $150,000', count: 345 },
      { id: '150-200', name: '$150,001 - $200,000', count: 456 },
      { id: '200+', name: '$200,000+', count: 567 },
    ],
    remote: [
      { id: 'yes', name: 'Remote', count: 789 },
      { id: 'hybrid', name: 'Hybrid', count: 654 },
      { id: 'no', name: 'On-site', count: 432 },
    ],
  },
  articles: {
    datePosted: [
      { id: 'any', name: 'Any time', count: 1245 },
      { id: '24h', name: 'Past 24 hours', count: 87 },
      { id: 'week', name: 'Past week', count: 234 },
      { id: 'month', name: 'Past month', count: 345 },
    ],
    contentCategory: [
      { id: 'tech', name: 'Technology', count: 987 },
      { id: 'business', name: 'Business', count: 765 },
      { id: 'career', name: 'Career', count: 654 },
      { id: 'education', name: 'Education', count: 543 },
    ],
    author: [
      { id: 'followed', name: 'Authors you follow', count: 124 },
      { id: 'connections', name: 'Your connections', count: 234 },
      { id: 'influencers', name: 'LinkedIn Influencers', count: 345 },
    ],
  },
};

export default function ProLinkSearchFiltersPage() {
  const [activeTab, setActiveTab] = useState('people');
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
  const [showFilters, setShowFilters] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const handleFilterToggle = (category: string, filterId: string) => {
    setSelectedFilters(prev => {
      const currentFilters = prev[category] || [];
      const newFilters = currentFilters.includes(filterId)
        ? currentFilters.filter(id => id !== filterId)
        : [...currentFilters, filterId];
      
      return {
        ...prev,
        [category]: newFilters
      };
    });
  };

  const removeFilter = (category: string, filterId: string) => {
    setSelectedFilters(prev => {
      const currentFilters = prev[category] || [];
      const newFilters = currentFilters.filter(id => id !== filterId);
      
      return {
        ...prev,
        [category]: newFilters
      };
    });
  };

  const clearAllFilters = () => {
    setSelectedFilters({});
  };

  const getActiveFiltersCount = () => {
    return Object.values(selectedFilters).reduce((count, filters) => count + filters.length, 0);
  };

  const renderFilters = () => {
    const filters = mockFilters[activeTab as keyof typeof mockFilters];
    
    return Object.entries(filters).map(([category, options]) => (
      <div key={category} className="mb-6">
        <h3 className="font-semibold mb-3 capitalize">{category.replace(/([A-Z])/g, ' $1').trim()}</h3>
        <div className="space-y-2">
          {(options as FilterOption[]).map(option => (
            <label key={option.id} className="flex items-center justify-between p-2 hover:bg-gray-100 rounded cursor-pointer">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedFilters[category]?.includes(option.id) || false}
                  onChange={() => handleFilterToggle(category, option.id)}
                  className="mr-3"
                />
                <span>{option.name}</span>
              </div>
              <span className="text-gray-500 text-sm">({option.count})</span>
            </label>
          ))}
        </div>
      </div>
    ));
  };

  const renderActiveFilters = () => {
    const activeFilters: { category: string; id: string; name: string }[] = [];
    
    Object.entries(selectedFilters).forEach(([category, filters]) => {
      filters.forEach(filterId => {
        const categoryFilters = mockFilters[activeTab as keyof typeof mockFilters][category as keyof FilterCategory];
        if (categoryFilters) {
          const filter = categoryFilters.find((f: FilterOption) => f.id === filterId);
          if (filter) {
            activeFilters.push({ category, id: filterId, name: filter.name });
          }
        }
      });
    });

    return activeFilters.length > 0 ? (
      <div className="flex flex-wrap gap-2 mb-6">
        {activeFilters.map(filter => (
          <div key={`${filter.category}-${filter.id}`} className="flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
            {filter.name}
            <button 
              onClick={() => removeFilter(filter.category, filter.id)}
              className="ml-2 text-blue-800 hover:text-blue-900"
            >
              ×
            </button>
          </div>
        ))}
        <button 
          onClick={clearAllFilters}
          className="flex items-center text-gray-600 hover:text-gray-800 text-sm"
        >
          Clear all
        </button>
      </div>
    ) : null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Search Filters</h1>
          <button 
            onClick={() => setShowFilters(!showFilters)}
            className="lg:hidden flex items-center px-4 py-2 border border-gray-300 rounded-lg"
          >
            <Filter className="w-5 h-5 mr-2" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Filters sidebar */}
          <div className={`${showFilters ? 'lg:block' : 'hidden lg:block'} lg:col-span-4`}>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Filters</h2>
                <button 
                  onClick={clearAllFilters}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Clear all
                </button>
              </div>
              
              {renderActiveFilters()}
              
              <div className="border-t border-gray-200 pt-6">
                {renderFilters()}
              </div>
            </div>
          </div>

          {/* Search results */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Search Results</h2>
                <div className="text-gray-600">
                  {getActiveFiltersCount()} active filter{getActiveFiltersCount() !== 1 ? 's' : ''}
                </div>
              </div>
              
              <div className="mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="border-b border-gray-200 mb-6">
                <div className="flex">
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'people' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('people')}
                  >
                    People
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'companies' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('companies')}
                  >
                    Companies
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'jobs' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('jobs')}
                  >
                    Jobs
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'articles' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('articles')}
                  >
                    Articles
                  </button>
                </div>
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-gray-600">Showing 24 results</p>
                  <div className="flex items-center">
                    <span className="mr-2 text-gray-600">Sort by:</span>
                    <select className="border border-gray-300 rounded-lg px-3 py-1">
                      <option>Most relevant</option>
                      <option>Newest</option>
                      <option>Most popular</option>
                    </select>
                  </div>
                </div>
                
                <div className="space-y-6">
                  {/* Mock search results */}
                  {[1, 2, 3, 4, 5].map((item) => (
                    <div key={item} className="p-4 border border-gray-200 rounded-lg">
                      <h3 className="font-semibold text-lg">Search Result {item}</h3>
                      <p className="text-gray-600 mt-2">This is a sample search result that matches your filters.</p>
                      <div className="flex items-center mt-3 text-gray-600">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span className="mr-4">San Francisco, CA</span>
                        <Calendar className="w-4 h-4 mr-1" />
                        <span>Posted 2 days ago</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-center mt-8">
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">1</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">2</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">3</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">Next</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}