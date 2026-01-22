'use client';

import React, { useState } from 'react';
import { Search, MapPin, Briefcase, Clock, Star, Filter, Bookmark, Send, Building, Users, Calendar, TrendingUp, Award, BarChart3 } from 'lucide-react';

// Mock data for job discovery
const mockJobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'Tech Innovations Inc.',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$120,000 - $150,000',
    posted: '2 days ago',
    description: 'We are looking for an experienced frontend developer to join our team building cutting-edge web applications using React and TypeScript.',
    skills: ['React', 'TypeScript', 'JavaScript', 'CSS'],
    isBookmarked: false,
    isRemote: false,
    experience: 'Senior',
    industry: 'Technology',
    rating: 4.5,
    companyEmployees: '1,001-5,000',
    benefits: ['Health Insurance', '401k', 'Remote Work'],
  },
  {
    id: 2,
    title: 'Product Manager',
    company: 'Global Solutions Ltd.',
    location: 'New York, NY',
    type: 'Full-time',
    salary: '$130,000 - $160,000',
    posted: '1 day ago',
    description: 'Lead product development initiatives and work with cross-functional teams to deliver innovative solutions.',
    skills: ['Product Strategy', 'Agile', 'Analytics', 'Leadership'],
    isBookmarked: true,
    isRemote: true,
    experience: 'Mid-Senior',
    industry: 'Consulting',
    rating: 4.2,
    companyEmployees: '501-1,000',
    benefits: ['Health Insurance', 'Flexible Hours', 'Professional Development'],
  },
  {
    id: 3,
    title: 'UX/UI Designer',
    company: 'Creative Designs Co.',
    location: 'Austin, TX',
    type: 'Contract',
    salary: '$80,000 - $100,000',
    posted: '3 days ago',
    description: 'Design beautiful and intuitive user experiences for web and mobile applications.',
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
    isBookmarked: false,
    isRemote: false,
    experience: 'Mid',
    industry: 'Design',
    rating: 4.7,
    companyEmployees: '51-200',
    benefits: ['Creative Freedom', 'Flexible Hours', 'Health Insurance'],
  },
  {
    id: 4,
    title: 'Data Scientist',
    company: 'Data Insights LLC',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$110,000 - $140,000',
    posted: '5 days ago',
    description: 'Analyze complex datasets to extract meaningful insights and drive business decisions.',
    skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
    isBookmarked: false,
    isRemote: true,
    experience: 'Senior',
    industry: 'Data & Analytics',
    rating: 4.3,
    companyEmployees: '201-500',
    benefits: ['Health Insurance', 'Stock Options', 'Remote Work'],
  },
  {
    id: 5,
    title: 'DevOps Engineer',
    company: 'Cloud Systems Inc.',
    location: 'Remote',
    type: 'Full-time',
    salary: '$125,000 - $155,000',
    posted: '1 week ago',
    description: 'Manage and optimize our cloud infrastructure and CI/CD pipelines.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
    isBookmarked: false,
    isRemote: true,
    experience: 'Senior',
    industry: 'Technology',
    rating: 4.0,
    companyEmployees: '1,001-5,000',
    benefits: ['Remote Work', 'Health Insurance', 'Learning Budget'],
  },
  {
    id: 6,
    title: 'Marketing Specialist',
    company: 'Growth Partners',
    location: 'Chicago, IL',
    type: 'Part-time',
    salary: '$50,000 - $65,000',
    posted: '4 days ago',
    description: 'Develop and execute marketing campaigns to drive brand awareness and customer acquisition.',
    skills: ['Digital Marketing', 'SEO', 'Content Creation', 'Analytics'],
    isBookmarked: false,
    isRemote: false,
    experience: 'Mid',
    industry: 'Marketing',
    rating: 4.1,
    companyEmployees: '51-200',
    benefits: ['Flexible Hours', 'Performance Bonus'],
  },
];

const mockTrendingJobs = [
  { title: 'Senior Software Engineer', count: 245 },
  { title: 'Product Manager', count: 187 },
  { title: 'Data Scientist', count: 156 },
  { title: 'UX Designer', count: 134 },
  { title: 'DevOps Engineer', count: 123 },
];

const mockSalaryInsights = [
  { title: 'Senior Frontend Developer', salary: '$140,000', change: '+5%' },
  { title: 'Product Manager', salary: '$150,000', change: '+8%' },
  { title: 'UX Designer', salary: '$120,000', change: '+3%' },
  { title: 'Data Scientist', salary: '$135,000', change: '+7%' },
];

export default function ProLinkJobsDiscoveryPage() {
  const [jobs, setJobs] = useState(mockJobs);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [salaryFilter, setSalaryFilter] = useState('All');
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [remoteFilter, setRemoteFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [activeTab, setActiveTab] = useState('jobs');

  const toggleBookmark = (jobId: number) => {
    setJobs(jobs.map(job => 
      job.id === jobId ? { ...job, isBookmarked: !job.isBookmarked } : job
    ));
  };

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          job.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesLocation = locationFilter ? job.location.toLowerCase().includes(locationFilter.toLowerCase()) : true;
    const matchesType = jobTypeFilter !== 'All' ? job.type === jobTypeFilter : true;
    const matchesExperience = experienceFilter !== 'All' ? job.experience === experienceFilter : true;
    const matchesIndustry = industryFilter !== 'All' ? job.industry === industryFilter : true;
    const matchesRemote = remoteFilter !== 'All' 
      ? remoteFilter === 'Yes' 
        ? job.isRemote 
        : !job.isRemote 
      : true;
    
    return matchesSearch && matchesLocation && matchesType && matchesExperience && matchesIndustry && matchesRemote;
  });

  const sortedJobs = [...filteredJobs].sort((a, b) => {
    switch (sortBy) {
      case 'relevance':
        return 0; // Keep original order
      case 'newest':
        // In a real app, we would sort by posted date
        return 0;
      case 'salary':
        // Extract the higher salary value for comparison
        const aSalary = parseInt(a.salary.replace(/\D/g, '').slice(0, 6));
        const bSalary = parseInt(b.salary.replace(/\D/g, '').slice(0, 6));
        return bSalary - aSalary;
      case 'rating':
        return b.rating - a.rating;
      default:
        return 0;
    }
  });

  const jobTypes = Array.from(new Set(mockJobs.map(job => job.type)));
  const experiences = Array.from(new Set(mockJobs.map(job => job.experience)));
  const industries = Array.from(new Set(mockJobs.map(job => job.industry)));

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Jobs Discovery</h1>
          <p className="text-gray-600 mt-2">Find your next career opportunity</p>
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
                  <h3 className="font-medium mb-3">Job Type</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="jobType"
                        value="All"
                        checked={jobTypeFilter === 'All'}
                        onChange={() => setJobTypeFilter('All')}
                        className="mr-2"
                      />
                      <span>All Jobs</span>
                    </label>
                    {jobTypes.map(type => (
                      <label key={type} className="flex items-center">
                        <input
                          type="radio"
                          name="jobType"
                          value={type}
                          checked={jobTypeFilter === type}
                          onChange={() => setJobTypeFilter(type)}
                          className="mr-2"
                        />
                        <span>{type}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Experience Level</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="experience"
                        value="All"
                        checked={experienceFilter === 'All'}
                        onChange={() => setExperienceFilter('All')}
                        className="mr-2"
                      />
                      <span>All Levels</span>
                    </label>
                    {experiences.map(level => (
                      <label key={level} className="flex items-center">
                        <input
                          type="radio"
                          name="experience"
                          value={level}
                          checked={experienceFilter === level}
                          onChange={() => setExperienceFilter(level)}
                          className="mr-2"
                        />
                        <span>{level}</span>
                      </label>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Industry</h3>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={industryFilter}
                    onChange={(e) => setIndustryFilter(e.target.value)}
                  >
                    <option value="All">All Industries</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Remote</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="remote"
                        value="All"
                        checked={remoteFilter === 'All'}
                        onChange={() => setRemoteFilter('All')}
                        className="mr-2"
                      />
                      <span>All</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="remote"
                        value="Yes"
                        checked={remoteFilter === 'Yes'}
                        onChange={() => setRemoteFilter('Yes')}
                        className="mr-2"
                      />
                      <span>Remote Only</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        name="remote"
                        value="No"
                        checked={remoteFilter === 'No'}
                        onChange={() => setRemoteFilter('No')}
                        className="mr-2"
                      />
                      <span>On-site Only</span>
                    </label>
                  </div>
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
                  <h3 className="font-medium mb-3">Date Posted</h3>
                  <select className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    <option>Any time</option>
                    <option>Posted within 24 hours</option>
                    <option>Posted within a week</option>
                    <option>Posted within a month</option>
                  </select>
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
                    placeholder="Search jobs, companies, or keywords..."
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
                      <option value="relevance">Most Relevant</option>
                      <option value="newest">Newest</option>
                      <option value="salary">Highest Salary</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="border-b border-gray-200 mb-6">
                <div className="flex">
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'jobs' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('jobs')}
                  >
                    Recommended Jobs
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'saved' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('saved')}
                  >
                    Saved Jobs
                  </button>
                </div>
              </div>
              
              <div className="text-gray-600 mb-6">
                Showing {sortedJobs.length} jobs
              </div>
              
              <div className="space-y-6">
                {sortedJobs.map(job => (
                  <div key={job.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                    <div className="flex justify-between">
                      <div>
                        <h3 className="text-lg font-semibold">{job.title}</h3>
                        <div className="flex items-center mt-1">
                          <Building className="w-4 h-4 text-gray-500 mr-1" />
                          <span className="text-gray-700 mr-4">{job.company}</span>
                          <div className="flex items-center">
                            <Star className="w-4 h-4 text-yellow-500 mr-1" />
                            <span className="text-gray-700">{job.rating}</span>
                          </div>
                        </div>
                        <div className="flex items-center mt-2 text-gray-600">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span className="mr-4">{job.location}</span>
                          <Briefcase className="w-4 h-4 mr-1" />
                          <span className="mr-4">{job.type}</span>
                          <span className="font-semibold">{job.salary}</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => toggleBookmark(job.id)}
                        className={`p-2 rounded-full ${
                          job.isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:bg-gray-100'
                        }`}
                      >
                        <Bookmark 
                          className={`w-6 h-6 ${job.isBookmarked ? 'fill-current' : ''}`} 
                        />
                      </button>
                    </div>

                    <p className="mt-4 text-gray-700">{job.description}</p>

                    <div className="mt-4">
                      <h4 className="font-medium text-gray-900">Required skills:</h4>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {job.skills.map((skill, index) => (
                          <span 
                            key={index} 
                            className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between items-center mt-6">
                      <div className="flex space-x-3">
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
                          Apply now
                        </button>
                        <button className="px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-100">
                          <Send className="w-4 h-4 inline mr-1" />
                          Easy Apply
                        </button>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-1" />
                        <span>Posted {job.posted}</span>
                      </div>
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
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                  Trending Jobs
                </h2>
                <div className="space-y-3">
                  {mockTrendingJobs.map((job, index) => (
                    <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 last:border-b-0">
                      <span className="font-medium">{job.title}</span>
                      <span className="text-gray-600">{job.count} jobs</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                  Salary Insights
                </h2>
                <div className="space-y-3">
                  {mockSalaryInsights.map((job, index) => (
                    <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 last:border-b-0">
                      <div>
                        <span className="font-medium">{job.title}</span>
                        <div className="text-sm text-gray-600">{job.change}</div>
                      </div>
                      <span className="font-semibold">{job.salary}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Add missing imports
import { ChevronDown, ChevronRight } from 'lucide-react';