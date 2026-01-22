'use client';

import React, { useState } from 'react';
import { Search, MapPin, Briefcase, Clock, Star, Filter, Bookmark, Send, Users, Building } from 'lucide-react';

// Mock data for jobs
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
  },
  {
    id: 3,
    title: 'UX/UI Designer',
    company: 'Creative Designs Co.',
    location: 'Remote',
    type: 'Contract',
    salary: '$80,000 - $100,000',
    posted: '3 days ago',
    description: 'Design beautiful and intuitive user experiences for web and mobile applications.',
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
    isBookmarked: false,
  },
  {
    id: 4,
    title: 'Data Scientist',
    company: 'Data Insights LLC',
    location: 'Austin, TX',
    type: 'Full-time',
    salary: '$110,000 - $140,000',
    posted: '5 days ago',
    description: 'Analyze complex datasets to extract meaningful insights and drive business decisions.',
    skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
    isBookmarked: false,
  },
  {
    id: 5,
    title: 'DevOps Engineer',
    company: 'Cloud Systems Inc.',
    location: 'Seattle, WA',
    type: 'Full-time',
    salary: '$125,000 - $155,000',
    posted: '1 week ago',
    description: 'Manage and optimize our cloud infrastructure and CI/CD pipelines.',
    skills: ['AWS', 'Docker', 'Kubernetes', 'CI/CD'],
    isBookmarked: false,
  },
];

const mockCompanies = [
  { id: 1, name: 'Tech Innovations Inc.', jobs: 12 },
  { id: 2, name: 'Global Solutions Ltd.', jobs: 8 },
  { id: 3, name: 'Creative Designs Co.', jobs: 5 },
  { id: 4, name: 'Data Insights LLC', jobs: 7 },
];

export default function ProLinkJobsPage() {
  const [jobs, setJobs] = useState(mockJobs);
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('All');
  const [salaryFilter, setSalaryFilter] = useState('All');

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
    
    return matchesSearch && matchesLocation && matchesType;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Find your next opportunity</h1>
          <p className="text-gray-600 mt-2">Discover jobs tailored to your skills and interests</p>
        </div>

        {/* Search and filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search jobs, companies, or keywords"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Location"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={locationFilter}
                  onChange={(e) => setLocationFilter(e.target.value)}
                />
              </div>
            </div>
            <div>
              <button className="w-full flex items-center justify-between px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                <span>Filters</span>
                <Filter className="w-5 h-5 text-gray-400" />
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-4">
            <button 
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                jobTypeFilter === 'All' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setJobTypeFilter('All')}
            >
              All Jobs
            </button>
            <button 
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                jobTypeFilter === 'Full-time' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setJobTypeFilter('Full-time')}
            >
              Full-time
            </button>
            <button 
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                jobTypeFilter === 'Part-time' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setJobTypeFilter('Part-time')}
            >
              Part-time
            </button>
            <button 
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                jobTypeFilter === 'Contract' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setJobTypeFilter('Contract')}
            >
              Contract
            </button>
            <button 
              className={`px-4 py-2 rounded-full text-sm font-medium ${
                jobTypeFilter === 'Remote' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              onClick={() => setJobTypeFilter('Remote')}
            >
              Remote
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main job listings */}
          <div className="lg:col-span-8 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Recommended Jobs</h2>
              <p className="text-gray-600">{filteredJobs.length} jobs found</p>
            </div>

            {filteredJobs.map(job => (
              <div key={job.id} className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{job.title}</h3>
                    <div className="flex items-center mt-1">
                      <Building className="w-4 h-4 text-gray-500 mr-1" />
                      <span className="text-gray-700">{job.company}</span>
                    </div>
                    <div className="flex items-center mt-1">
                      <MapPin className="w-4 h-4 text-gray-500 mr-1" />
                      <span className="text-gray-700">{job.location}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleBookmark(job.id)}
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <Bookmark 
                      className={`w-5 h-5 ${job.isBookmarked ? 'fill-blue-600 text-blue-600' : 'text-gray-400'}`} 
                    />
                  </button>
                </div>

                <div className="flex items-center mt-4 text-gray-600">
                  <Briefcase className="w-4 h-4 mr-1" />
                  <span className="mr-4">{job.type}</span>
                  <Clock className="w-4 h-4 mr-1" />
                  <span className="mr-4">{job.posted}</span>
                  <span className="font-semibold">{job.salary}</span>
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
                    <Star className="w-4 h-4 mr-1" />
                    <span>4.2 • 128 applications</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right sidebar - Popular companies and insights */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-lg mb-4">Popular Companies</h3>
              <div className="space-y-4">
                {mockCompanies.map(company => (
                  <div key={company.id} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-3" />
                      <div>
                        <p className="font-medium">{company.name}</p>
                        <p className="text-gray-600 text-sm">{company.jobs} jobs</p>
                      </div>
                    </div>
                    <button className="text-blue-600 text-sm font-medium">Follow</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-lg mb-4">Salary Insights</h3>
              <div className="space-y-4">
                <div>
                  <p className="font-medium">Senior Frontend Developer</p>
                  <div className="flex items-center mt-1">
                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                    </div>
                    <span className="text-sm font-medium">$140k</span>
                  </div>
                </div>
                <div>
                  <p className="font-medium">Product Manager</p>
                  <div className="flex items-center mt-1">
                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '80%' }}></div>
                    </div>
                    <span className="text-sm font-medium">$150k</span>
                  </div>
                </div>
                <div>
                  <p className="font-medium">UX/UI Designer</p>
                  <div className="flex items-center mt-1">
                    <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                      <div className="bg-blue-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                    </div>
                    <span className="text-sm font-medium">$120k</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="font-semibold text-lg mb-4">Job Search Tips</h3>
              <ul className="space-y-2 text-gray-700">
                <li className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2 mt-0.5">1</div>
                  <span>Customize your resume for each application</span>
                </li>
                <li className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2 mt-0.5">2</div>
                  <span>Research the company culture and values</span>
                </li>
                <li className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-5 h-5 flex items-center justify-center text-xs mr-2 mt-0.5">3</div>
                  <span>Prepare answers for common interview questions</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}