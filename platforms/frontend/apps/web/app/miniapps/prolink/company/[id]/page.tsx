'use client';

import { useState } from 'react';
import { Briefcase, Users, MapPin, Link as LinkIcon, Calendar, Globe, Phone, Mail, Heart, Share, MoreHorizontal, Plus, Search, Bell, Mail as MailIcon, Building, Award, TrendingUp, Eye, MessageCircle } from 'lucide-react';

const CompanyPage = ({ params }: { params: { id: string } }) => {
  const [activeTab, setActiveTab] = useState<'about' | 'jobs' | 'life' | 'people'>('about');
  const [isFollowing, setIsFollowing] = useState(false);

  // Mock data for company
  const company = {
    id: '1',
    name: 'TechCorp',
    tagline: 'Innovating the future of technology',
    industry: 'Software & IT Services',
    size: '1001-5000 employees',
    location: 'San Francisco, CA',
    website: 'www.techcorp.com',
    founded: '2010',
    description: 'TechCorp is a leading technology company focused on creating innovative solutions for businesses worldwide. We specialize in cloud computing, artificial intelligence, and enterprise software solutions.',
    followers: 24500,
    coverImage: 'https://via.placeholder.com/1200x300/3b82f6/ffffff?text=TechCorp+Cover',
    logo: 'https://via.placeholder.com/100x100/3b82f6/ffffff?text=TC',
  };

  // Mock data for company jobs
  const companyJobs = [
    {
      id: 'j1',
      title: 'Senior Frontend Engineer',
      department: 'Engineering',
      location: 'San Francisco, CA',
      type: 'Full-time',
      posted: '2 days ago',
      applicants: 42,
    },
    {
      id: 'j2',
      title: 'Product Manager',
      department: 'Product',
      location: 'Remote',
      type: 'Full-time',
      posted: '1 week ago',
      applicants: 28,
    },
    {
      id: 'j3',
      title: 'UX Designer',
      department: 'Design',
      location: 'New York, NY',
      type: 'Full-time',
      posted: '3 days ago',
      applicants: 35,
    },
  ];

  // Mock data for company employees
  const companyEmployees = [
    {
      id: 'e1',
      name: 'Alex Johnson',
      position: 'Senior Software Engineer',
      avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    },
    {
      id: 'e2',
      name: 'Sarah Williams',
      position: 'Product Manager',
      avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW',
    },
    {
      id: 'e3',
      name: 'Michael Chen',
      position: 'UX Designer',
      avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC',
    },
    {
      id: 'e4',
      name: 'Emma Thompson',
      position: 'Marketing Director',
      avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=ET',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Cover Image */}
      <div className="relative">
        <div className="h-48 bg-gradient-to-r from-blue-500 to-indigo-600"></div>
        <div className="absolute bottom-0 left-6 transform translate-y-1/2">
          <img 
            src={company.logo} 
            alt={company.name} 
            className="w-24 h-24 rounded-full border-4 border-white"
          />
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pt-16">
        {/* Company Header */}
        <div className="ml-32 pb-6">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{company.name}</h1>
              <p className="text-gray-600">{company.tagline}</p>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                className={`px-6 py-2 rounded-full font-medium ${
                  isFollowing 
                    ? 'bg-gray-200 text-gray-900 hover:bg-gray-300' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-50">
                <Share className="h-5 w-5" />
              </button>
              <button className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-50">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center text-sm text-gray-600 mt-2">
            <span className="flex items-center mr-4">
              <Briefcase className="h-4 w-4 mr-1" />
              {company.industry}
            </span>
            <span className="flex items-center mr-4">
              <Users className="h-4 w-4 mr-1" />
              {company.size}
            </span>
            <span className="flex items-center mr-4">
              <MapPin className="h-4 w-4 mr-1" />
              {company.location}
            </span>
            <span className="flex items-center">
              <Globe className="h-4 w-4 mr-1" />
              {company.website}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('about')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'about'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setActiveTab('jobs')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'jobs'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Jobs
            </button>
            <button
              onClick={() => setActiveTab('life')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'life'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Life at {company.name}
            </button>
            <button
              onClick={() => setActiveTab('people')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'people'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              People
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="mt-6">
          {activeTab === 'about' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">About {company.name}</h2>
                  <p className="text-gray-700">{company.description}</p>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Company Highlights</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start">
                      <Award className="h-5 w-5 text-yellow-500 mt-0.5 mr-3" />
                      <div>
                        <h3 className="font-medium text-gray-900">Industry Leader</h3>
                        <p className="text-sm text-gray-600">Recognized as a leader in cloud computing</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <TrendingUp className="h-5 w-5 text-green-500 mt-0.5 mr-3" />
                      <div>
                        <h3 className="font-medium text-gray-900">Growth</h3>
                        <p className="text-sm text-gray-600">50% growth in the last year</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Users className="h-5 w-5 text-blue-500 mt-0.5 mr-3" />
                      <div>
                        <h3 className="font-medium text-gray-900">Diverse Team</h3>
                        <p className="text-sm text-gray-600">Employees from 40+ countries</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Globe className="h-5 w-5 text-purple-500 mt-0.5 mr-3" />
                      <div>
                        <h3 className="font-medium text-gray-900">Global Presence</h3>
                        <p className="text-sm text-gray-600">Offices in 15+ countries</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-bold text-gray-900 mb-4">Company Info</h2>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-500">Website</p>
                      <p className="text-gray-900">{company.website}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Industry</p>
                      <p className="text-gray-900">{company.industry}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Company Size</p>
                      <p className="text-gray-900">{company.size}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Founded</p>
                      <p className="text-gray-900">{company.founded}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Type</p>
                      <p className="text-gray-900">Public Company</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500">Followers</p>
                      <p className="text-gray-900">{company.followers.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'jobs' && (
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Open Positions at {company.name}</h2>
                <div className="space-y-4">
                  {companyJobs.map((job) => (
                    <div key={job.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900">{job.title}</h3>
                          <p className="text-sm text-gray-600">{job.department} • {job.location}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 font-medium">
                          Apply
                        </button>
                      </div>
                      <div className="flex items-center text-xs text-gray-500 mt-2">
                        <span>{job.type}</span>
                        <span className="mx-2">•</span>
                        <span>Posted {job.posted}</span>
                        <span className="mx-2">•</span>
                        <span>{job.applicants} applicants</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'people' && (
            <div className="bg-white rounded-lg shadow-sm">
              <div className="p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">People at {company.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {companyEmployees.map((employee) => (
                    <div key={employee.id} className="flex items-center p-3 border border-gray-200 rounded-lg">
                      <img 
                        src={employee.avatar} 
                        alt={employee.name} 
                        className="w-12 h-12 rounded-full mr-3"
                      />
                      <div>
                        <h3 className="font-medium text-gray-900">{employee.name}</h3>
                        <p className="text-sm text-gray-600">{employee.position}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyPage;