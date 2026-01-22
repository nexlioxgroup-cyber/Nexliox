'use client';

import React, { useState } from 'react';
import { Check, X, AlertTriangle, Clock, Shield, Users, TrendingUp, TrendingDown, BarChart3, Settings, DollarSign, Play, Eye, MessageCircle, Heart, Star, Calendar, Target, Award, User } from 'lucide-react';

interface Feature {
  id: string;
  name: string;
  description: string;
  category: string;
  eligibility: 'eligible' | 'not-eligible' | 'pending-review' | 'requires-action';
  requirements: string[];
  currentStatus: string;
  progress: number;
  icon: React.ReactNode;
  details: string;
}

interface EligibilityRequirement {
  id: string;
  name: string;
  current: number;
  required: number;
  unit: string;
  met: boolean;
}

const initialFeatures: Feature[] = [
  {
    id: 'f1',
    name: 'Monetization',
    description: 'Earn money from your content through ads and subscriptions',
    category: 'monetization',
    eligibility: 'eligible',
    requirements: ['1,000+ subscribers', '4,000+ watch hours in last 12 months', 'Follow community guidelines'],
    currentStatus: 'Eligible',
    progress: 100,
    icon: <DollarSign className="h-5 w-5" />,
    details: 'You meet all requirements for monetization'
  },
  {
    id: 'f2',
    name: 'Live Streaming',
    description: 'Broadcast live content to your audience',
    category: 'content',
    eligibility: 'eligible',
    requirements: ['100+ subscribers', 'Follow community guidelines'],
    currentStatus: 'Eligible',
    progress: 100,
    icon: <Play className="h-5 w-5" />,
    details: 'You meet all requirements for live streaming'
  },
  {
    id: 'f3',
    name: 'Premium Subscriptions',
    description: 'Offer paid subscriptions to your channel',
    category: 'monetization',
    eligibility: 'not-eligible',
    requirements: ['10,000+ subscribers', '10+ public videos in last 90 days', 'Follow community guidelines'],
    currentStatus: 'Not Eligible',
    progress: 45,
    icon: <Star className="h-5 w-5" />,
    details: 'You need 5,000 more subscribers to be eligible'
  },
  {
    id: 'f4',
    name: 'Community Posts',
    description: 'Share updates, polls, and images with your community',
    category: 'community',
    eligibility: 'eligible',
    requirements: ['100+ subscribers'],
    currentStatus: 'Eligible',
    progress: 100,
    icon: <MessageCircle className="h-5 w-5" />,
    details: 'You meet all requirements for community posts'
  },
  {
    id: 'f5',
    name: 'Channel Memberships',
    description: 'Offer channel memberships with exclusive perks',
    category: 'monetization',
    eligibility: 'not-eligible',
    requirements: ['10,000+ subscribers', '10+ public videos in last 90 days'],
    currentStatus: 'Not Eligible',
    progress: 30,
    icon: <User className="h-5 w-5" />,
    details: 'You need 5,000 more subscribers to be eligible'
  },
  {
    id: 'f6',
    name: 'Super Chat',
    description: 'Receive paid messages during live streams',
    category: 'monetization',
    eligibility: 'pending-review',
    requirements: ['Monetization enabled', '10+ public videos in last 90 days'],
    currentStatus: 'Pending Review',
    progress: 80,
    icon: <MessageCircle className="h-5 w-5" />,
    details: 'Your application is under review'
  },
  {
    id: 'f7',
    name: 'Super Stickers',
    description: 'Receive paid stickers during live streams',
    category: 'monetization',
    eligibility: 'requires-action',
    requirements: ['Super Chat enabled', 'Follow content policies'],
    currentStatus: 'Requires Action',
    progress: 60,
    icon: <Heart className="h-5 w-5" />,
    details: 'You need to enable Super Chat first'
  },
  {
    id: 'f8',
    name: 'Analytics Premium',
    description: 'Access to advanced analytics and insights',
    category: 'analytics',
    eligibility: 'eligible',
    requirements: ['Monetization enabled', '100+ subscribers'],
    currentStatus: 'Eligible',
    progress: 100,
    icon: <BarChart3 className="h-5 w-5" />,
    details: 'You meet all requirements for premium analytics'
  }
];

const initialRequirements: EligibilityRequirement[] = [
  {
    id: 'er1',
    name: 'Subscribers',
    current: 125000,
    required: 10000,
    unit: 'subscribers',
    met: true
  },
  {
    id: 'er2',
    name: 'Watch Hours (Last 12 months)',
    current: 15000,
    required: 4000,
    unit: 'hours',
    met: true
  },
  {
    id: 'er3',
    name: 'Public Videos (Last 90 days)',
    current: 15,
    required: 10,
    unit: 'videos',
    met: true
  },
  {
    id: 'er4',
    name: 'Community Guidelines',
    current: 1,
    required: 1,
    unit: 'status',
    met: true
  },
  {
    id: 'er5',
    name: 'Content Policies',
    current: 1,
    required: 1,
    unit: 'status',
    met: true
  }
];

const FeatureEligibilityPage = () => {
  const [features, setFeatures] = useState<Feature[]>(initialFeatures);
  const [requirements, setRequirements] = useState<EligibilityRequirement[]>(initialRequirements);
  const [activeTab, setActiveTab] = useState<'all' | 'monetization' | 'content' | 'community' | 'analytics'>('all');
  const [showDetails, setShowDetails] = useState<string | null>(null);

  const filteredFeatures = features.filter(feature => 
    activeTab === 'all' || feature.category === activeTab
  );

  const eligibleFeatures = features.filter(f => f.eligibility === 'eligible');
  const notEligibleFeatures = features.filter(f => f.eligibility === 'not-eligible');
  const pendingFeatures = features.filter(f => f.eligibility === 'pending-review');
  const requiresActionFeatures = features.filter(f => f.eligibility === 'requires-action');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'eligible': return 'bg-green-100 text-green-800';
      case 'not-eligible': return 'bg-red-100 text-red-800';
      case 'pending-review': return 'bg-yellow-100 text-yellow-800';
      case 'requires-action': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'eligible': return <Check className="h-4 w-4 text-green-600" />;
      case 'not-eligible': return <X className="h-4 w-4 text-red-600" />;
      case 'pending-review': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'requires-action': return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      default: return <X className="h-4 w-4 text-gray-600" />;
    }
  };

  const categoryOptions = [
    { id: 'all', name: 'All Features', count: features.length },
    { id: 'monetization', name: 'Monetization', count: features.filter(f => f.category === 'monetization').length },
    { id: 'content', name: 'Content', count: features.filter(f => f.category === 'content').length },
    { id: 'community', name: 'Community', count: features.filter(f => f.category === 'community').length },
    { id: 'analytics', name: 'Analytics', count: features.filter(f => f.category === 'analytics').length }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Feature Eligibility</h1>
              <p className="text-gray-600 mt-2">Check your eligibility for various channel features</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="h-4 w-4 mr-2" />
              Account Settings
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Eligible</p>
                <p className="text-2xl font-bold text-gray-900">{eligibleFeatures.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <X className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Not Eligible</p>
                <p className="text-2xl font-bold text-gray-900">{notEligibleFeatures.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Review</p>
                <p className="text-2xl font-bold text-gray-900">{pendingFeatures.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Requires Action</p>
                <p className="text-2xl font-bold text-gray-900">{requiresActionFeatures.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Requirements Summary */}
        <div className="bg-white rounded-lg shadow mb-8 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Eligibility Requirements</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requirements.map((req) => (
              <div key={req.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-medium text-gray-900">{req.name}</h3>
                  {req.met ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Met</span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Not Met</span>
                  )}
                </div>
                
                <div className="flex items-center">
                  <span className="text-2xl font-bold text-gray-900">{req.current.toLocaleString()}</span>
                  <span className="mx-2 text-gray-500">/</span>
                  <span className="text-gray-600">{req.required.toLocaleString()} {req.unit}</span>
                </div>
                
                <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${
                      req.met ? 'bg-green-600' : 'bg-red-600'
                    }`} 
                    style={{ width: `${Math.min(100, (req.current / req.required) * 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex flex-wrap -mb-px">
              {categoryOptions.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setActiveTab(category.id as any)}
                  className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                    activeTab === category.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    {category.id !== 'all' && (
                      <span className="mr-2">
                        {category.id === 'monetization' && <DollarSign className="h-4 w-4" />}
                        {category.id === 'content' && <Play className="h-4 w-4" />}
                        {category.id === 'community' && <MessageCircle className="h-4 w-4" />}
                        {category.id === 'analytics' && <BarChart3 className="h-4 w-4" />}
                      </span>
                    )}
                    {category.name} ({category.count})
                  </div>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Features List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Feature
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Progress
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredFeatures.map((feature) => (
                  <React.Fragment key={feature.id}>
                    <tr>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="p-2 bg-blue-100 rounded-lg mr-3">
                            {feature.icon}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{feature.name}</div>
                            <div className="text-sm text-gray-500">{feature.description}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <span className="mr-2">
                            {getStatusIcon(feature.eligibility)}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(feature.eligibility)}`}>
                            {feature.currentStatus}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-24 mr-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className={`h-2 rounded-full ${
                                  feature.progress === 100 ? 'bg-green-600' : 
                                  feature.progress > 50 ? 'bg-yellow-500' : 'bg-red-500'
                                }`} 
                                style={{ width: `${feature.progress}%` }}
                              ></div>
                            </div>
                          </div>
                          <span className="text-sm text-gray-600">{feature.progress}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button 
                          onClick={() => setShowDetails(showDetails === feature.id ? null : feature.id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          {showDetails === feature.id ? 'Hide Details' : 'View Details'}
                        </button>
                      </td>
                    </tr>
                    {showDetails === feature.id && (
                      <tr>
                        <td colSpan={4} className="px-6 py-4 bg-gray-50">
                          <div className="p-4 border rounded-lg">
                            <h4 className="font-medium text-gray-900 mb-2">Requirements:</h4>
                            <ul className="list-disc pl-5 space-y-1 mb-4">
                              {feature.requirements.map((req, idx) => (
                                <li key={idx} className="text-gray-600">{req}</li>
                              ))}
                            </ul>
                            <p className="text-gray-600">{feature.details}</p>
                            
                            <div className="mt-4 flex space-x-3">
                              {feature.eligibility === 'not-eligible' && (
                                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                  Improve Eligibility
                                </button>
                              )}
                              {feature.eligibility === 'pending-review' && (
                                <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                                  Check Status
                                </button>
                              )}
                              {feature.eligibility === 'requires-action' && (
                                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                  Take Action
                                </button>
                              )}
                              {feature.eligibility === 'eligible' && (
                                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                  Access Feature
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Empty State */}
          {filteredFeatures.length === 0 && (
            <div className="p-12 text-center">
              <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No features found</h3>
              <p className="mt-1 text-sm text-gray-500">
                There are currently no features in this category.
              </p>
            </div>
          )}
        </div>
        
        {/* Eligibility Tips */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Tips to Improve Eligibility</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border rounded-lg p-4">
              <div className="flex items-start">
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Increase Subscribers</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Engage with your audience, post consistently, and promote your channel to gain more subscribers.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-start">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <Eye className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Boost Watch Time</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Create engaging content that keeps viewers watching longer. Use compelling thumbnails and titles.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-start">
                <div className="p-2 bg-yellow-100 rounded-lg mr-3">
                  <Target className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Follow Guidelines</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Ensure all your content complies with community guidelines and content policies.
                  </p>
                </div>
              </div>
            </div>
            
            <div className="border rounded-lg p-4">
              <div className="flex items-start">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <Award className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">Consistent Uploads</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Upload regularly to maintain audience engagement and meet content requirements.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureEligibilityPage;