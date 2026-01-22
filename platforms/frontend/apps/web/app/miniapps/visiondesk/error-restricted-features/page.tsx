'use client';

import React, { useState } from 'react';
import { AlertTriangle, Lock, Shield, XCircle, Info, ExternalLink, RefreshCw, Home, Mail, Phone, HelpCircle } from 'lucide-react';

const ErrorRestrictedFeatures = () => {
  const [activeTab, setActiveTab] = useState('errors');
  const [errorType, setErrorType] = useState('all');

  // Mock data for errors
  const errors = [
    {
      id: 1,
      title: 'Access Denied',
      message: 'You don\'t have permission to access this feature',
      code: '403',
      timestamp: '2023-12-15 14:30:22',
      severity: 'high',
      resolved: false
    },
    {
      id: 2,
      title: 'Feature Not Available',
      message: 'This feature is not available in your region',
      code: 'N/A',
      timestamp: '2023-12-14 10:15:45',
      severity: 'medium',
      resolved: false
    },
    {
      id: 3,
      title: 'Rate Limit Exceeded',
      message: 'You have exceeded the rate limit for this API',
      code: '429',
      timestamp: '2023-12-13 16:45:10',
      severity: 'low',
      resolved: true
    }
  ];

  // Mock data for restricted features
  const restrictedFeatures = [
    {
      id: 1,
      name: 'Live Streaming',
      reason: 'Channel has not met eligibility requirements',
      requirements: ['100+ subscribers', '10+ public videos', 'No Community Guidelines strikes'],
      status: 'restricted',
      availableIn: '2 weeks'
    },
    {
      id: 2,
      name: 'Monetization',
      reason: 'Account not verified for monetization',
      requirements: ['1,000+ subscribers', '4,000+ watch hours in last 12 months', 'Valid tax info provided'],
      status: 'restricted',
      availableIn: 'Pending review'
    },
    {
      id: 3,
      name: 'Community Posts',
      reason: 'Feature disabled due to policy violations',
      requirements: ['No Community Guidelines strikes', 'Channel age > 30 days'],
      status: 'suspended',
      availableIn: 'After appeal'
    },
    {
      id: 4,
      name: 'Premium Content',
      reason: 'Feature not available in your country',
      requirements: ['Channel in supported region', 'Eligible for Super features'],
      status: 'unavailable',
      availableIn: 'Not available'
    }
  ];

  const filteredErrors = errorType === 'all' 
    ? errors 
    : errors.filter(error => 
        (errorType === 'resolved' && error.resolved) || 
        (errorType === 'unresolved' && !error.resolved)
      );

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'restricted': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      case 'unavailable': return 'bg-gray-100 text-gray-800';
      default: return 'bg-green-100 text-green-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <AlertTriangle className="mr-3 text-red-600" size={32} />
            Error & Restricted Features
          </h1>
          <p className="text-gray-600 mt-2">View errors and understand feature restrictions</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'errors'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('errors')}
          >
            Errors
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'restricted'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('restricted')}
          >
            Restricted Features
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'help'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('help')}
          >
            Help & Support
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'errors' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Error Log</h2>
                <div className="flex space-x-3">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={errorType}
                    onChange={(e) => setErrorType(e.target.value)}
                  >
                    <option value="all">All Errors</option>
                    <option value="unresolved">Unresolved</option>
                    <option value="resolved">Resolved</option>
                  </select>
                  <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    <RefreshCw className="mr-2" size={18} />
                    Refresh
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {filteredErrors.map((error) => (
                  <div 
                    key={error.id} 
                    className={`border rounded-lg p-4 ${
                      error.resolved ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex items-start">
                        <div className={`p-2 rounded-lg mr-3 ${
                          error.severity === 'high' ? 'bg-red-100 text-red-600' :
                          error.severity === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>
                          {error.resolved ? (
                            <XCircle size={20} />
                          ) : (
                            <AlertTriangle size={20} />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="text-lg font-medium text-gray-900">{error.title}</h3>
                            <span className={`ml-3 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getSeverityColor(error.severity)}`}>
                              {error.severity}
                            </span>
                            {error.resolved && (
                              <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Resolved
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-gray-600">{error.message}</p>
                          <div className="mt-2 flex items-center text-sm text-gray-500">
                            <span>Code: {error.code}</span>
                            <span className="mx-2">•</span>
                            <span>{error.timestamp}</span>
                          </div>
                        </div>
                      </div>
                      {!error.resolved && (
                        <button className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {filteredErrors.length === 0 && (
                <div className="text-center py-12">
                  <AlertTriangle className="mx-auto text-gray-400" size={48} />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No errors found</h3>
                  <p className="mt-2 text-gray-500">There are no errors matching your current filter</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'restricted' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Restricted Features</h2>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <RefreshCw className="mr-2" size={18} />
                  Check Eligibility
                </button>
              </div>

              <div className="space-y-6">
                {restrictedFeatures.map((feature) => (
                  <div key={feature.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex justify-between items-start">
                      <div className="flex items-start">
                        <div className="p-2 bg-yellow-100 rounded-lg mr-4">
                          <Lock className="text-yellow-600" size={24} />
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="text-lg font-medium text-gray-900">{feature.name}</h3>
                            <span className={`ml-3 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(feature.status)}`}>
                              {feature.status.charAt(0).toUpperCase() + feature.status.slice(1)}
                            </span>
                          </div>
                          <p className="mt-1 text-gray-600">{feature.reason}</p>
                          
                          <div className="mt-4">
                            <h4 className="text-sm font-medium text-gray-900">Requirements to unlock:</h4>
                            <ul className="mt-2 space-y-1">
                              {feature.requirements.map((req, idx) => (
                                <li key={idx} className="flex items-start">
                                  <div className="flex-shrink-0 mt-1">
                                    <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                                  </div>
                                  <p className="ml-2 text-sm text-gray-600">{req}</p>
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div className="mt-4 text-sm text-gray-500">
                            Estimated availability: <span className="font-medium">{feature.availableIn}</span>
                          </div>
                        </div>
                      </div>
                      <button className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                        Learn More
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Eligibility Checker */}
              <div className="mt-8 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Feature Eligibility Checker</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-900">Monetization</h4>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Subscribers</span>
                        <span className="text-sm font-medium">850/1,000</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                      </div>
                    </div>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Watch Hours</span>
                        <span className="text-sm font-medium">3,200/4,000</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '80%' }}></div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-900">Live Streaming</h4>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Subscribers</span>
                        <span className="text-sm font-medium">850/100</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '100%' }}></div>
                      </div>
                    </div>
                    <div className="mt-2 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Public Videos</span>
                        <span className="text-sm font-medium">12/10</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{ width: '100%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'help' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Help & Support</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Common Issues</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start">
                      <Info className="text-blue-500 mt-1 mr-3" size={18} />
                      <div>
                        <h4 className="font-medium text-gray-900">Account Verification</h4>
                        <p className="text-sm text-gray-600 mt-1">Steps to verify your account and unlock features</p>
                        <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm flex items-center">
                          Learn more
                          <ExternalLink size={14} className="ml-1" />
                        </button>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <Info className="text-blue-500 mt-1 mr-3" size={18} />
                      <div>
                        <h4 className="font-medium text-gray-900">Region Restrictions</h4>
                        <p className="text-sm text-gray-600 mt-1">Why certain features aren't available in your region</p>
                        <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm flex items-center">
                          Learn more
                          <ExternalLink size={14} className="ml-1" />
                        </button>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <Info className="text-blue-500 mt-1 mr-3" size={18} />
                      <div>
                        <h4 className="font-medium text-gray-900">Eligibility Requirements</h4>
                        <p className="text-sm text-gray-600 mt-1">How to meet requirements for restricted features</p>
                        <button className="mt-2 text-blue-600 hover:text-blue-800 text-sm flex items-center">
                          Learn more
                          <ExternalLink size={14} className="ml-1" />
                        </button>
                      </div>
                    </li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Contact Support</h3>
                  <div className="space-y-4">
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Mail className="text-gray-500 mr-3" size={20} />
                      <div>
                        <h4 className="font-medium text-gray-900">Email Support</h4>
                        <p className="text-sm text-gray-600">support@visiondesk.com</p>
                      </div>
                    </div>
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Phone className="text-gray-500 mr-3" size={20} />
                      <div>
                        <h4 className="font-medium text-gray-900">Help Center</h4>
                        <p className="text-sm text-gray-600">Access our comprehensive help center</p>
                        <button className="mt-1 text-blue-600 hover:text-blue-800 text-sm flex items-center">
                          Visit Help Center
                          <ExternalLink size={14} className="ml-1" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <div className="flex">
                      <HelpCircle className="text-blue-500 mr-2 mt-0.5" size={20} />
                      <div>
                        <h4 className="font-medium text-gray-900">Need Immediate Help?</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          If you're experiencing critical issues that prevent you from accessing your account or important features, contact our support team directly.
                        </p>
                        <button className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                          Contact Support
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Troubleshooting Guide */}
              <div className="mt-6 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Troubleshooting Guide</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">1. Check Your Account Status</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Verify that your account is in good standing and meets all requirements for the features you're trying to access.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">2. Review Regional Restrictions</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Some features may not be available in all regions due to local laws or platform policies.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">3. Verify Your Information</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Ensure all required information (tax, payment, personal details) is up to date and verified.
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">4. Clear Browser Cache</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Sometimes browser cache can cause issues with feature availability. Try clearing your cache or using an incognito window.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorRestrictedFeatures;