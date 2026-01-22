'use client';

import React, { useState } from 'react';
import { Search, Building, Users, Briefcase, MapPin, Calendar, Filter, ChevronDown, ChevronRight, Star, Award, Globe, Mail, Phone, Link as LinkIcon } from 'lucide-react';

// Mock data for companies directory
const mockCompanies = [
  {
    id: 1,
    name: 'Tech Innovations Inc.',
    industry: 'Software Development',
    size: '1001-5000 employees',
    location: 'San Francisco, CA',
    description: 'Leading software development company specializing in enterprise solutions and cloud technologies.',
    founded: '2010',
    website: 'https://techinnovations.com',
    followers: '45,678',
    jobs: 24,
    featured: true,
    rating: 4.5,
    reviews: 124,
    logo: '/placeholder-logo.jpg',
    specialties: ['Cloud Solutions', 'AI/ML', 'Enterprise Software'],
    headquarters: 'San Francisco, CA',
    type: 'Public',
  },
  {
    id: 2,
    name: 'Global Solutions Ltd.',
    industry: 'Consulting',
    size: '501-1000 employees',
    location: 'New York, NY',
    description: 'Global consulting firm providing strategic solutions for enterprise clients.',
    founded: '2005',
    website: 'https://globalsolutions.com',
    followers: '32,456',
    jobs: 18,
    featured: false,
    rating: 4.2,
    reviews: 89,
    logo: '/placeholder-logo.jpg',
    specialties: ['Strategy', 'Operations', 'Digital Transformation'],
    headquarters: 'New York, NY',
    type: 'Private',
  },
  {
    id: 3,
    name: 'Creative Designs Co.',
    industry: 'Design & Creative',
    size: '51-200 employees',
    location: 'Austin, TX',
    description: 'Award-winning design agency specializing in digital experiences and brand identity.',
    founded: '2012',
    website: 'https://creativedesigns.com',
    followers: '18,765',
    jobs: 8,
    featured: true,
    rating: 4.7,
    reviews: 67,
    logo: '/placeholder-logo.jpg',
    specialties: ['UI/UX Design', 'Brand Identity', 'Digital Marketing'],
    headquarters: 'Austin, TX',
    type: 'Private',
  },
  {
    id: 4,
    name: 'Data Insights LLC',
    industry: 'Data Analytics',
    size: '201-500 employees',
    location: 'Seattle, WA',
    description: 'Advanced analytics and business intelligence solutions for enterprise clients.',
    founded: '2015',
    website: 'https://datainsights.com',
    followers: '23,456',
    jobs: 15,
    featured: false,
    rating: 4.3,
    reviews: 54,
    logo: '/placeholder-logo.jpg',
    specialties: ['Data Science', 'Business Intelligence', 'Predictive Analytics'],
    headquarters: 'Seattle, WA',
    type: 'Private',
  },
  {
    id: 5,
    name: 'Finance Pro Group',
    industry: 'Financial Services',
    size: '1001-5000 employees',
    location: 'Chicago, IL',
    description: 'Leading financial services provider offering investment and banking solutions.',
    founded: '1998',
    website: 'https://financepro.com',
    followers: '56,789',
    jobs: 32,
    featured: true,
    rating: 4.0,
    reviews: 145,
    logo: '/placeholder-logo.jpg',
    specialties: ['Investment Banking', 'Wealth Management', 'Risk Analysis'],
    headquarters: 'Chicago, IL',
    type: 'Public',
  },
  {
    id: 6,
    name: 'HealthTech Solutions',
    industry: 'Healthcare Technology',
    size: '501-1000 employees',
    location: 'Boston, MA',
    description: 'Innovative healthcare technology company improving patient outcomes through digital solutions.',
    founded: '2018',
    website: 'https://healthtechsolutions.com',
    followers: '28,901',
    jobs: 12,
    featured: false,
    rating: 4.6,
    reviews: 78,
    logo: '/placeholder-logo.jpg',
    specialties: ['Telemedicine', 'Healthcare Analytics', 'Medical Devices'],
    headquarters: 'Boston, MA',
    type: 'Private',
  },
];

export default function ProLinkCompaniesDirectoryPage() {
  const [companies] = useState(mockCompanies);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('followers');
  const [activeTab, setActiveTab] = useState('all');

  const industries = Array.from(new Set(mockCompanies.map(company => company.industry)));
  const sizes = Array.from(new Set(mockCompanies.map(company => company.size)));
  const locations = Array.from(new Set(mockCompanies.map(company => company.location)));

  const filteredCompanies = companies.filter(company => {
    const matchesSearch = company.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          company.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          company.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesIndustry = industryFilter === 'all' || company.industry === industryFilter;
    const matchesSize = sizeFilter === 'all' || company.size === sizeFilter;
    const matchesLocation = !locationFilter || company.location.toLowerCase().includes(locationFilter.toLowerCase());
    
    return matchesSearch && matchesIndustry && matchesSize && matchesLocation;
  });

  const sortedCompanies = [...filteredCompanies].sort((a, b) => {
    switch (sortBy) {
      case 'followers':
        return parseInt(b.followers.replace(/,/g, '')) - parseInt(a.followers.replace(/,/g, ''));
      case 'name':
        return a.name.localeCompare(b.name);
      case 'rating':
        return b.rating - a.rating;
      case 'jobs':
        return b.jobs - a.jobs;
      default:
        return 0;
    }
  });

  const renderCompanyCard = (company: typeof mockCompanies[0]) => (
    <div key={company.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start">
        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
        <div className="ml-4 flex-1">
          <div className="flex justify-between">
            <div>
              <h3 className="font-semibold text-lg">{company.name}</h3>
              <p className="text-gray-600">{company.industry}</p>
            </div>
            {company.featured && (
              <div className="flex items-center bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                <Star className="w-4 h-4 mr-1" />
                Featured
              </div>
            )}
          </div>
          
          <div className="flex items-center mt-2 text-gray-600">
            <MapPin className="w-4 h-4 mr-1" />
            <span className="mr-4">{company.location}</span>
            <span>{company.size}</span>
          </div>
          
          <p className="text-gray-700 mt-3">{company.description}</p>
          
          <div className="flex items-center mt-4">
            <div className="flex items-center mr-6">
              <Star className="w-4 h-4 text-yellow-500 mr-1" />
              <span className="font-medium">{company.rating}</span>
              <span className="text-gray-600 ml-1">({company.reviews} reviews)</span>
            </div>
            <div className="flex items-center mr-6">
              <Users className="w-4 h-4 mr-1" />
              <span>{company.followers} followers</span>
            </div>
            <div className="flex items-center">
              <Briefcase className="w-4 h-4 mr-1" />
              <span>{company.jobs} jobs</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-4">
            {company.specialties.slice(0, 3).map((specialty, index) => (
              <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                {specialty}
              </span>
            ))}
          </div>
          
          <div className="flex justify-between items-center mt-6">
            <div className="flex space-x-3">
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Follow
              </button>
              <button className="text-blue-600 hover:text-blue-800 font-medium">
                Message
              </button>
            </div>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              View Company
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Companies Directory</h1>
          <p className="text-gray-600 mt-2">Discover and connect with companies across industries</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Filters sidebar */}
          <div className={`${showFilters ? 'lg:block' : 'hidden lg:block'} lg:col-span-3`}>
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Filters</h2>
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  {showFilters ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium mb-3">Industry</h3>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={industryFilter}
                    onChange={(e) => setIndustryFilter(e.target.value)}
                  >
                    <option value="all">All Industries</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Company Size</h3>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={sizeFilter}
                    onChange={(e) => setSizeFilter(e.target.value)}
                  >
                    <option value="all">All Sizes</option>
                    {sizes.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Location</h3>
                  <input
                    type="text"
                    placeholder="Search location"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  />
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Company Type</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Public</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Private</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Nonprofit</span>
                    </label>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Rating</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-gray-300" />
                        <span className="ml-2">4+ Stars</span>
                      </div>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-yellow-500" />
                        <Star className="w-4 h-4 text-gray-300" />
                        <Star className="w-4 h-4 text-gray-300" />
                        <span className="ml-2">3+ Stars</span>
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
                <div className="relative mb-4 md:mb-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search companies, industries, or locations..."
                    className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center space-x-4">
                  <button 
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden flex items-center px-4 py-2 border border-gray-300 rounded-lg"
                  >
                    <Filter className="w-5 h-5 mr-2" />
                    Filters
                  </button>
                  
                  <div className="flex items-center">
                    <span className="mr-2 text-gray-600">Sort by:</span>
                    <select 
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="followers">Most Followers</option>
                      <option value="name">Name A-Z</option>
                      <option value="rating">Highest Rated</option>
                      <option value="jobs">Most Jobs</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="border-b border-gray-200 mb-6">
                <div className="flex">
                  <button 
                    className={`px-4 py-3 font-medium ${
                      activeTab === 'all' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('all')}
                  >
                    All Companies
                  </button>
                  <button 
                    className={`px-4 py-3 font-medium ${
                      activeTab === 'featured' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('featured')}
                  >
                    Featured
                  </button>
                  <button 
                    className={`px-4 py-3 font-medium ${
                      activeTab === 'recent' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('recent')}
                  >
                    Recently Added
                  </button>
                </div>
              </div>
              
              <div className="text-gray-600 mb-6">
                Showing {sortedCompanies.length} companies
              </div>
              
              <div className="space-y-6">
                {sortedCompanies.map(renderCompanyCard)}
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
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Trending Companies</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockCompanies.slice(0, 3).map(company => (
                  <div key={company.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md">
                    <div className="flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                      <div className="ml-4">
                        <h3 className="font-semibold">{company.name}</h3>
                        <p className="text-gray-600 text-sm">{company.industry}</p>
                      </div>
                    </div>
                    <div className="flex items-center mt-4 text-gray-600">
                      <Star className="w-4 h-4 text-yellow-500 mr-1" />
                      <span className="mr-4">{company.rating}</span>
                      <Users className="w-4 h-4 mr-1" />
                      <span>{company.followers} followers</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}