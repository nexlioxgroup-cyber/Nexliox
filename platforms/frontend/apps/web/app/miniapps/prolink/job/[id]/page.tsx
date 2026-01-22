'use client';

import { useState } from 'react';
import { Briefcase, Building, MapPin, Clock, Users, Heart, Share, MoreHorizontal, Mail, Phone, Link as LinkIcon, Calendar, DollarSign, Tag, Globe } from 'lucide-react';

const JobDetailPage = ({ params }: { params: { id: string } }) => {
  const [isSaved, setIsSaved] = useState(false);
  const [isApplied, setIsApplied] = useState(false);

  // Mock data for job
  const job = {
    id: 'j1',
    title: 'Senior Frontend Engineer',
    company: 'TechCorp',
    location: 'San Francisco, CA',
    type: 'Full-time',
    experience: 'Mid-level',
    salary: '$120,000 - $160,000',
    posted: '2 days ago',
    applicants: 42,
    description: 'We are looking for a Senior Frontend Engineer to join our dynamic team. You will be responsible for developing user-facing web applications using modern JavaScript frameworks.',
    requirements: [
      '5+ years of experience with React, Vue, or Angular',
      'Strong knowledge of JavaScript, HTML, CSS',
      'Experience with RESTful APIs',
      'Familiarity with modern build tools (Webpack, Rollup, etc.)',
      'Experience with version control systems (Git)'
    ],
    responsibilities: [
      'Develop and maintain user-facing features',
      'Collaborate with cross-functional teams',
      'Implement responsive design and mobile applications',
      'Optimize applications for maximum speed and scalability',
      'Write high-quality, maintainable code'
    ],
    benefits: [
      'Competitive salary',
      'Health, dental, and vision insurance',
      '401(k) with company matching',
      'Flexible working hours',
      'Remote work options',
      'Professional development opportunities'
    ],
    companyInfo: {
      name: 'TechCorp',
      industry: 'Software & IT Services',
      size: '1001-5000 employees',
      location: 'San Francisco, CA',
      description: 'TechCorp is a leading technology company focused on creating innovative solutions for businesses worldwide. We specialize in cloud computing, artificial intelligence, and enterprise software solutions.'
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                  <p className="text-lg text-gray-600 mt-1">{job.company}</p>
                  <div className="flex items-center text-gray-600 mt-2">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{job.location}</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSaved(!isSaved)}
                  className={`p-2 rounded-full ${
                    isSaved ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isSaved ? 'fill-current' : ''}`} />
                </button>
              </div>
              
              <div className="flex flex-wrap items-center gap-4 mt-4 text-sm">
                <div className="flex items-center text-gray-600">
                  <Briefcase className="h-4 w-4 mr-1" />
                  <span>{job.type}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Users className="h-4 w-4 mr-1" />
                  <span>{job.applicants} applicants</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <Clock className="h-4 w-4 mr-1" />
                  <span>Posted {job.posted}</span>
                </div>
                <div className="flex items-center text-gray-600">
                  <DollarSign className="h-4 w-4 mr-1" />
                  <span>{job.salary}</span>
                </div>
              </div>
              
              <div className="mt-6">
                <button 
                  onClick={() => setIsApplied(!isApplied)}
                  className={`w-full py-3 rounded-lg font-medium ${
                    isApplied 
                      ? 'bg-green-100 text-green-800 border border-green-300' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isApplied ? 'Application Submitted' : 'Apply Now'}
                </button>
                <button className="w-full mt-2 py-3 rounded-lg font-medium bg-gray-100 text-gray-800 hover:bg-gray-200">
                  Easy Apply
                </button>
              </div>
            </div>

            {/* Job Description */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Job Description</h2>
              <p className="text-gray-700">{job.description}</p>
            </div>

            {/* Responsibilities */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Responsibilities</h2>
              <ul className="space-y-2">
                {job.responsibilities.map((responsibility, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-green-500 mr-2">•</span>
                    <span className="text-gray-700">{responsibility}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Requirements */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Requirements</h2>
              <ul className="space-y-2">
                {job.requirements.map((requirement, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    <span className="text-gray-700">{requirement}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefits */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Benefits</h2>
              <ul className="space-y-2">
                {job.benefits.map((benefit, index) => (
                  <li key={index} className="flex items-start">
                    <span className="text-purple-500 mr-2">•</span>
                    <span className="text-gray-700">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Company Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">About {job.companyInfo.name}</h2>
              <div className="flex items-center mb-4">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                <div className="ml-4">
                  <h3 className="font-bold text-gray-900">{job.companyInfo.name}</h3>
                  <p className="text-sm text-gray-600">{job.companyInfo.industry}</p>
                </div>
              </div>
              <p className="text-gray-700 text-sm">{job.companyInfo.description}</p>
              <div className="mt-4 space-y-2">
                <div className="flex items-center text-sm text-gray-600">
                  <Users className="h-4 w-4 mr-2" />
                  <span>{job.companyInfo.size}</span>
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="h-4 w-4 mr-2" />
                  <span>{job.companyInfo.location}</span>
                </div>
              </div>
            </div>

            {/* Job Actions */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Job Actions</h2>
              <div className="space-y-3">
                <button 
                  onClick={() => setIsSaved(!isSaved)}
                  className="w-full flex items-center justify-center py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200"
                >
                  <Heart className={`h-4 w-4 mr-2 ${isSaved ? 'fill-current text-blue-600' : ''}`} />
                  {isSaved ? 'Saved' : 'Save Job'}
                </button>
                <button className="w-full flex items-center justify-center py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200">
                  <Share className="h-4 w-4 mr-2" />
                  Share
                </button>
                <button className="w-full flex items-center justify-center py-2 bg-gray-100 text-gray-800 rounded hover:bg-gray-200">
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Recruiter
                </button>
              </div>
            </div>

            {/* Similar Jobs */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Similar Jobs</h2>
              <div className="space-y-4">
                <div className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                  <h3 className="font-medium text-gray-900">Frontend Developer</h3>
                  <p className="text-sm text-gray-600">InnovateX • Remote</p>
                  <p className="text-xs text-gray-500 mt-1">Posted 1 day ago</p>
                </div>
                <div className="border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                  <h3 className="font-medium text-gray-900">React Engineer</h3>
                  <p className="text-sm text-gray-600">CreativeStudio • New York, NY</p>
                  <p className="text-xs text-gray-500 mt-1">Posted 3 days ago</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Senior UI Developer</h3>
                  <p className="text-sm text-gray-600">GrowthInc • San Francisco, CA</p>
                  <p className="text-xs text-gray-500 mt-1">Posted 5 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobDetailPage;