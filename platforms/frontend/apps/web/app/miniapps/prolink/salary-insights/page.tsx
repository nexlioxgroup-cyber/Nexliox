'use client';

import React, { useState } from 'react';
import { Search, BarChart3, TrendingUp, TrendingDown, Users, Building, MapPin, Briefcase, Calendar, Filter, ChevronDown, ChevronRight } from 'lucide-react';

// Mock data for salary insights
const mockSalaryData = [
  {
    id: 1,
    jobTitle: 'Senior Software Engineer',
    company: 'Tech Innovations Inc.',
    location: 'San Francisco, CA',
    industry: 'Technology',
    experience: 'Senior',
    salary: 145000,
    change: '+5%',
    salaryRange: '$120,000 - $170,000',
    postedDate: '2024-12-15',
    benefits: ['Health Insurance', '401k', 'Stock Options', 'Remote Work'],
    skills: ['React', 'TypeScript', 'Node.js'],
  },
  {
    id: 2,
    jobTitle: 'Product Manager',
    company: 'Global Solutions Ltd.',
    location: 'New York, NY',
    industry: 'Consulting',
    experience: 'Mid-Senior',
    salary: 135000,
    change: '+8%',
    salaryRange: '$110,000 - $160,000',
    postedDate: '2024-12-14',
    benefits: ['Health Insurance', 'Flexible Hours', 'Professional Development'],
    skills: ['Product Strategy', 'Agile', 'Analytics'],
  },
  {
    id: 3,
    jobTitle: 'UX Designer',
    company: 'Creative Designs Co.',
    location: 'Austin, TX',
    industry: 'Design',
    experience: 'Mid',
    salary: 115000,
    change: '+3%',
    salaryRange: '$90,000 - $140,000',
    postedDate: '2024-12-13',
    benefits: ['Creative Freedom', 'Flexible Hours', 'Health Insurance'],
    skills: ['Figma', 'UI Design', 'UX Research'],
  },
  {
    id: 4,
    jobTitle: 'Data Scientist',
    company: 'Data Insights LLC',
    location: 'Seattle, WA',
    industry: 'Data & Analytics',
    experience: 'Senior',
    salary: 140000,
    change: '+7%',
    salaryRange: '$115,000 - $165,000',
    postedDate: '2024-12-12',
    benefits: ['Health Insurance', 'Stock Options', 'Remote Work'],
    skills: ['Python', 'Machine Learning', 'SQL'],
  },
  {
    id: 5,
    jobTitle: 'DevOps Engineer',
    company: 'Cloud Systems Inc.',
    location: 'Remote',
    industry: 'Technology',
    experience: 'Senior',
    salary: 150000,
    change: '+10%',
    salaryRange: '$125,000 - $175,000',
    postedDate: '2024-12-11',
    benefits: ['Remote Work', 'Health Insurance', 'Learning Budget'],
    skills: ['AWS', 'Docker', 'Kubernetes'],
  },
  {
    id: 6,
    jobTitle: 'Marketing Manager',
    company: 'Growth Partners',
    location: 'Chicago, IL',
    industry: 'Marketing',
    experience: 'Mid',
    salary: 95000,
    change: '+2%',
    salaryRange: '$80,000 - $110,000',
    postedDate: '2024-12-10',
    benefits: ['Flexible Hours', 'Performance Bonus'],
    skills: ['Digital Marketing', 'SEO', 'Content Creation'],
  },
];

const mockIndustryAverages = [
  { industry: 'Technology', avgSalary: 135000, change: '+6%' },
  { industry: 'Finance', avgSalary: 125000, change: '+4%' },
  { industry: 'Healthcare', avgSalary: 110000, change: '+3%' },
  { industry: 'Consulting', avgSalary: 130000, change: '+5%' },
  { industry: 'Marketing', avgSalary: 95000, change: '+2%' },
  { industry: 'Design', avgSalary: 105000, change: '+3%' },
];

const mockLocationAverages = [
  { location: 'San Francisco, CA', avgSalary: 145000, change: '+5%' },
  { location: 'New York, NY', avgSalary: 135000, change: '+4%' },
  { location: 'Seattle, WA', avgSalary: 140000, change: '+6%' },
  { location: 'Austin, TX', avgSalary: 120000, change: '+3%' },
  { location: 'Chicago, IL', avgSalary: 115000, change: '+2%' },
  { location: 'Remote', avgSalary: 125000, change: '+7%' },
];

export default function ProLinkSalaryInsightsPage() {
  const [salaryData] = useState(mockSalaryData);
  const [industryAverages] = useState(mockIndustryAverages);
  const [locationAverages] = useState(mockLocationAverages);
  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('salary');
  const [activeTab, setActiveTab] = useState('jobs');

  const industries = Array.from(new Set(mockSalaryData.map(data => data.industry)));
  const locations = Array.from(new Set(mockSalaryData.map(data => data.location)));
  const experiences = Array.from(new Set(mockSalaryData.map(data => data.experience)));

  const filteredData = salaryData.filter(data => {
    const matchesSearch = data.jobTitle.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          data.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          data.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesIndustry = industryFilter === 'All' || data.industry === industryFilter;
    const matchesLocation = locationFilter === 'All' || data.location === locationFilter;
    const matchesExperience = experienceFilter === 'All' || data.experience === experienceFilter;
    
    return matchesSearch && matchesIndustry && matchesLocation && matchesExperience;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    switch (sortBy) {
      case 'salary':
        return b.salary - a.salary;
      case 'title':
        return a.jobTitle.localeCompare(b.jobTitle);
      case 'company':
        return a.company.localeCompare(b.company);
      case 'location':
        return a.location.localeCompare(b.location);
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Salary Insights</h1>
          <p className="text-gray-600 mt-2">Discover salary trends and benchmarks for your role and industry</p>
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
                    <option value="All">All Industries</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Location</h3>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={locationFilter}
                    onChange={(e) => setLocationFilter(e.target.value)}
                  >
                    <option value="All">All Locations</option>
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Experience Level</h3>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={experienceFilter}
                    onChange={(e) => setExperienceFilter(e.target.value)}
                  >
                    <option value="All">All Levels</option>
                    {experiences.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <h3 className="font-medium mb-3">Job Type</h3>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Full-time</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Part-time</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Contract</span>
                    </label>
                    <label className="flex items-center">
                      <input type="checkbox" className="mr-2" />
                      <span>Remote</span>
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
                    placeholder="Search job titles, companies, or skills..."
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
                      <option value="salary">Highest Salary</option>
                      <option value="title">Job Title</option>
                      <option value="company">Company</option>
                      <option value="location">Location</option>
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
                    Job Salaries
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'trends' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('trends')}
                  >
                    Trends
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'compare' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('compare')}
                  >
                    Compare
                  </button>
                </div>
              </div>
              
              <div className="text-gray-600 mb-6">
                Showing {sortedData.length} salary records
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Job & Company
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Industry
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Experience
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Salary
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Change
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedData.map(data => (
                      <tr key={data.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{data.jobTitle}</div>
                              <div className="text-sm text-gray-500">{data.company}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 text-gray-400 mr-1" />
                            <div className="text-sm text-gray-900">{data.location}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {data.industry}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {data.experience}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">${data.salary.toLocaleString()}</div>
                          <div className="text-sm text-gray-500">{data.salaryRange}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`flex items-center text-sm ${
                            data.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {data.change.startsWith('+') ? (
                              <TrendingUp className="w-4 h-4 mr-1" />
                            ) : (
                              <TrendingDown className="w-4 h-4 mr-1" />
                            )}
                            {data.change}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                  <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                  Industry Averages
                </h2>
                <div className="space-y-4">
                  {industryAverages.map((industry, index) => (
                    <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 last:border-b-0">
                      <div>
                        <div className="font-medium">{industry.industry}</div>
                        <div className="text-sm text-gray-600">Avg. Salary</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${industry.avgSalary.toLocaleString()}</div>
                        <div className={`text-sm ${
                          industry.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {industry.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2 text-blue-600" />
                  Location Averages
                </h2>
                <div className="space-y-4">
                  {locationAverages.map((location, index) => (
                    <div key={index} className="flex justify-between items-center pb-3 border-b border-gray-100 last:border-b-0">
                      <div>
                        <div className="font-medium">{location.location}</div>
                        <div className="text-sm text-gray-600">Avg. Salary</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold">${location.avgSalary.toLocaleString()}</div>
                        <div className={`text-sm ${
                          location.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {location.change}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6 mt-6">
              <h2 className="text-xl font-semibold mb-4">Salary Calculator</h2>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Industry</label>
                  <select className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <select className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {locations.map(location => (
                      <option key={location} value={location}>{location}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience</label>
                  <select className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    {experiences.map(level => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Calculate
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}