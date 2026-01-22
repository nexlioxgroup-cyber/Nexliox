'use client';

import React, { useState } from 'react';
import { Search, Users, Building, Briefcase, Hash, MessageCircle, MoreHorizontal, Filter, Calendar, MapPin, User, ChevronDown, ChevronRight } from 'lucide-react';

// Mock data for search results
const mockSearchResults = {
  people: [
    {
      id: 1,
      name: 'Alex Johnson',
      title: 'Senior Software Engineer at TechCorp',
      location: 'San Francisco, CA',
      distance: '2nd',
      avatar: '/placeholder-avatar.jpg',
      isFollowed: false,
      connections: 56,
    },
    {
      id: 2,
      name: 'Sarah Williams',
      title: 'Product Manager at InnovateX',
      location: 'New York, NY',
      distance: '3rd',
      avatar: '/placeholder-avatar.jpg',
      isFollowed: true,
      connections: 124,
    },
    {
      id: 3,
      name: 'Michael Chen',
      title: 'Data Scientist at DataInsights',
      location: 'Seattle, WA',
      distance: '2nd',
      avatar: '/placeholder-avatar.jpg',
      isFollowed: false,
      connections: 89,
    },
    {
      id: 4,
      name: 'Emma Rodriguez',
      title: 'UX Designer at CreativeSolutions',
      location: 'Austin, TX',
      distance: '1st',
      avatar: '/placeholder-avatar.jpg',
      isFollowed: false,
      connections: 32,
    },
  ],
  companies: [
    {
      id: 1,
      name: 'TechCorp',
      industry: 'Software Development',
      size: '1001-5000 employees',
      location: 'San Francisco, CA',
      followers: '45,678',
      description: 'Leading software development company specializing in enterprise solutions.',
      isFollowed: true,
    },
    {
      id: 2,
      name: 'InnovateX',
      industry: 'Technology & Services',
      size: '501-1000 employees',
      location: 'New York, NY',
      followers: '23,456',
      description: 'Innovation-focused company delivering cutting-edge technology solutions.',
      isFollowed: false,
    },
    {
      id: 3,
      name: 'DataInsights',
      industry: 'Data Analytics',
      size: '201-500 employees',
      location: 'Seattle, WA',
      followers: '12,345',
      description: 'Advanced analytics and business intelligence solutions.',
      isFollowed: false,
    },
  ],
  jobs: [
    {
      id: 1,
      title: 'Senior Frontend Developer',
      company: 'TechCorp',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$120,000 - $150,000',
      posted: '2 days ago',
      description: 'We are looking for an experienced frontend developer to join our team building cutting-edge web applications using React and TypeScript.',
      isBookmarked: false,
    },
    {
      id: 2,
      title: 'Product Manager',
      company: 'InnovateX',
      location: 'New York, NY',
      type: 'Full-time',
      salary: '$130,000 - $160,000',
      posted: '1 day ago',
      description: 'Lead product development initiatives and work with cross-functional teams to deliver innovative solutions.',
      isBookmarked: true,
    },
    {
      id: 3,
      title: 'Data Scientist',
      company: 'DataInsights',
      location: 'Seattle, WA',
      type: 'Full-time',
      salary: '$110,000 - $140,000',
      posted: '5 days ago',
      description: 'Analyze complex datasets to extract meaningful insights and drive business decisions.',
      isBookmarked: false,
    },
  ],
  articles: [
    {
      id: 1,
      title: 'The Future of AI in Business Operations',
      author: 'Alex Johnson',
      date: 'December 15, 2024',
      readTime: '8 min read',
      description: 'Artificial Intelligence is transforming how businesses operate across industries. From automating routine tasks to providing deep insights through data analysis...',
      likes: 124,
      comments: 24,
      shares: 18,
    },
    {
      id: 2,
      title: 'Remote Work: Best Practices for 2024',
      author: 'Sarah Williams',
      date: 'December 12, 2024',
      readTime: '6 min read',
      description: 'As remote work becomes the new norm, companies are adapting their strategies to ensure productivity and employee satisfaction...',
      likes: 89,
      comments: 15,
      shares: 12,
    },
    {
      id: 3,
      title: 'Modern React Patterns and Best Practices',
      author: 'Michael Chen',
      date: 'December 10, 2024',
      readTime: '10 min read',
      description: 'Exploring the latest patterns and best practices in React development, including custom hooks, context API, and performance optimization...',
      likes: 210,
      comments: 32,
      shares: 25,
    },
  ],
};

export default function ProLinkSearchResultsPage() {
  const [searchQuery, setSearchQuery] = useState('Alex Johnson');
  const [activeTab, setActiveTab] = useState('people');
  const [showFilters, setShowFilters] = useState(false);
  const [followStatus, setFollowStatus] = useState('all');
  const [connectionLevel, setConnectionLevel] = useState('all');
  const [jobType, setJobType] = useState('all');

  const handleFollow = (id: number, type: string) => {
    if (type === 'people') {
      // Update the people array
      const updatedPeople = mockSearchResults.people.map(person => 
        person.id === id ? { ...person, isFollowed: !person.isFollowed } : person
      );
      // In a real app, we would update state here
    } else if (type === 'companies') {
      // Update the companies array
      const updatedCompanies = mockSearchResults.companies.map(company => 
        company.id === id ? { ...company, isFollowed: !company.isFollowed } : company
      );
      // In a real app, we would update state here
    }
  };

  const handleBookmark = (id: number) => {
    // Update the jobs array
    const updatedJobs = mockSearchResults.jobs.map(job => 
      job.id === id ? { ...job, isBookmarked: !job.isBookmarked } : job
    );
    // In a real app, we would update state here
  };

  const renderResults = () => {
    switch (activeTab) {
      case 'people':
        return (
          <div className="space-y-6">
            {mockSearchResults.people.map(person => (
              <div key={person.id} className="flex items-center justify-between p-4 border-b border-gray-200">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-semibold text-lg">{person.name}</h3>
                    <p className="text-gray-600">{person.title}</p>
                    <div className="flex items-center mt-1 text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="mr-3">{person.location}</span>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {person.distance} connection
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{person.connections} connections</p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => handleFollow(person.id, 'people')}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      person.isFollowed 
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {person.isFollowed ? 'Following' : 'Connect'}
                  </button>
                  <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      case 'companies':
        return (
          <div className="space-y-6">
            {mockSearchResults.companies.map(company => (
              <div key={company.id} className="flex items-start justify-between p-4 border-b border-gray-200">
                <div className="flex items-start">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-semibold text-lg">{company.name}</h3>
                    <p className="text-gray-600">{company.industry}</p>
                    <div className="flex items-center mt-1 text-gray-600">
                      <span className="mr-3">{company.size}</span>
                      <span className="mr-3">•</span>
                      <MapPin className="w-4 h-4 mr-1" />
                      <span>{company.location}</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{company.followers} followers</p>
                    <p className="text-gray-700 mt-2">{company.description}</p>
                  </div>
                </div>
                <div className="flex space-x-3">
                  <button 
                    onClick={() => handleFollow(company.id, 'companies')}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      company.isFollowed 
                        ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {company.isFollowed ? 'Following' : 'Follow'}
                  </button>
                  <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      case 'jobs':
        return (
          <div className="space-y-6">
            {mockSearchResults.jobs.map(job => (
              <div key={job.id} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex justify-between">
                  <div>
                    <h3 className="font-semibold text-lg">{job.title}</h3>
                    <p className="text-gray-700">{job.company}</p>
                    <div className="flex items-center mt-2 text-gray-600">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span className="mr-4">{job.location}</span>
                      <span className="mr-4">{job.type}</span>
                      <span>{job.salary}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleBookmark(job.id)}
                    className={`p-2 rounded-full ${
                      job.isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:bg-gray-100'
                    }`}
                  >
                    <MessageCircle className={`w-6 h-6 ${job.isBookmarked ? 'fill-current' : ''}`} />
                  </button>
                </div>
                
                <p className="mt-3 text-gray-700">{job.description}</p>
                
                <div className="flex justify-between items-center mt-4">
                  <div className="flex items-center text-gray-600">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>Posted {job.posted}</span>
                  </div>
                  <div className="flex space-x-3">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                      Save
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      case 'articles':
        return (
          <div className="space-y-6">
            {mockSearchResults.articles.map(article => (
              <div key={article.id} className="p-4 border-b border-gray-200">
                <h3 className="font-semibold text-lg hover:text-blue-600 cursor-pointer">{article.title}</h3>
                <div className="flex items-center mt-2 text-gray-600">
                  <User className="w-4 h-4 mr-1" />
                  <span className="mr-4">{article.author}</span>
                  <Calendar className="w-4 h-4 mr-1" />
                  <span className="mr-4">{article.date}</span>
                  <span>{article.readTime}</span>
                </div>
                <p className="mt-3 text-gray-700">{article.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <div className="flex space-x-4 text-gray-600">
                    <span>{article.likes} likes</span>
                    <span>{article.comments} comments</span>
                    <span>{article.shares} shares</span>
                  </div>
                  <button className="text-blue-600 hover:text-blue-800 font-medium">
                    Read more
                  </button>
                </div>
              </div>
            ))}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search people, companies, jobs, articles..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Filters sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-semibold">Filters</h2>
                <button 
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden"
                >
                  {showFilters ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
              </div>
              
              <div className={`space-y-6 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {activeTab === 'people' && (
                  <>
                    <div>
                      <h3 className="font-medium mb-3">Follow Status</h3>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="followStatus"
                            value="all"
                            checked={followStatus === 'all'}
                            onChange={(e) => setFollowStatus(e.target.value)}
                            className="mr-2"
                          />
                          <span>All</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="followStatus"
                            value="followed"
                            checked={followStatus === 'followed'}
                            onChange={(e) => setFollowStatus(e.target.value)}
                            className="mr-2"
                          />
                          <span>Following</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="followStatus"
                            value="notFollowed"
                            checked={followStatus === 'notFollowed'}
                            onChange={(e) => setFollowStatus(e.target.value)}
                            className="mr-2"
                          />
                          <span>Not Following</span>
                        </label>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="font-medium mb-3">Connection Level</h3>
                      <div className="space-y-2">
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="connectionLevel"
                            value="all"
                            checked={connectionLevel === 'all'}
                            onChange={(e) => setConnectionLevel(e.target.value)}
                            className="mr-2"
                          />
                          <span>All Connections</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="connectionLevel"
                            value="first"
                            checked={connectionLevel === 'first'}
                            onChange={(e) => setConnectionLevel(e.target.value)}
                            className="mr-2"
                          />
                          <span>1st Connections</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="connectionLevel"
                            value="second"
                            checked={connectionLevel === 'second'}
                            onChange={(e) => setConnectionLevel(e.target.value)}
                            className="mr-2"
                          />
                          <span>2nd Connections</span>
                        </label>
                        <label className="flex items-center">
                          <input
                            type="radio"
                            name="connectionLevel"
                            value="third"
                            checked={connectionLevel === 'third'}
                            onChange={(e) => setConnectionLevel(e.target.value)}
                            className="mr-2"
                          />
                          <span>3rd+ Connections</span>
                        </label>
                      </div>
                    </div>
                  </>
                )}
                
                {activeTab === 'jobs' && (
                  <div>
                    <h3 className="font-medium mb-3">Job Type</h3>
                    <div className="space-y-2">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value="all"
                          checked={jobType === 'all'}
                          onChange={(e) => setJobType(e.target.value)}
                          className="mr-2"
                        />
                        <span>All Jobs</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value="fulltime"
                          checked={jobType === 'fulltime'}
                          onChange={(e) => setJobType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Full-time</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value="parttime"
                          checked={jobType === 'parttime'}
                          onChange={(e) => setJobType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Part-time</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value="contract"
                          checked={jobType === 'contract'}
                          onChange={(e) => setJobType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Contract</span>
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value="internship"
                          checked={jobType === 'internship'}
                          onChange={(e) => setJobType(e.target.value)}
                          className="mr-2"
                        />
                        <span>Internship</span>
                      </label>
                    </div>
                  </div>
                )}
                
                <div>
                  <h3 className="font-medium mb-3">Location</h3>
                  <input
                    type="text"
                    placeholder="Add location"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Date Posted</h3>
                  <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Any time</option>
                    <option>Posted within 24 hours</option>
                    <option>Posted within a week</option>
                    <option>Posted within a month</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Search results */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <div className="flex">
                  <button 
                    className={`px-6 py-4 font-medium flex items-center ${
                      activeTab === 'people' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('people')}
                  >
                    <Users className="w-5 h-5 mr-2" />
                    People
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium flex items-center ${
                      activeTab === 'companies' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('companies')}
                  >
                    <Building className="w-5 h-5 mr-2" />
                    Companies
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium flex items-center ${
                      activeTab === 'jobs' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('jobs')}
                  >
                    <Briefcase className="w-5 h-5 mr-2" />
                    Jobs
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium flex items-center ${
                      activeTab === 'articles' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('articles')}
                  >
                    <Hash className="w-5 h-5 mr-2" />
                    Articles
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <p className="text-gray-600">
                    About {mockSearchResults[activeTab as keyof typeof mockSearchResults].length} results
                  </p>
                  <button className="flex items-center text-gray-600 hover:text-gray-900">
                    <Filter className="w-5 h-5 mr-1" />
                    <span>Sort by</span>
                  </button>
                </div>

                {renderResults()}
              </div>
            </div>

            {/* Pagination */}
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
  );
}