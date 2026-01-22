'use client';

import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Lock, 
  Shield, 
  User, 
  Mail, 
  Clock, 
  Calendar,
  AlertCircle,
  CheckCircle,
  Info,
  ExternalLink,
  RefreshCw,
  Home,
  MessageCircle
} from 'lucide-react';

type Restriction = {
  id: string;
  type: 'limited' | 'suspended' | 'banned';
  reason: string;
  startDate: string;
  endDate: string | null;
  appealStatus: 'pending' | 'approved' | 'denied' | 'none';
  description: string;
};

const RestrictedAccountPage = () => {
  const [restrictionType, setRestrictionType] = useState<'limited' | 'suspended' | 'banned'>('limited');
  const [appealMessage, setAppealMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const restrictions: Restriction[] = [
    {
      id: '1',
      type: 'limited',
      reason: 'Violation of Community Guidelines',
      startDate: '2024-01-15',
      endDate: '2024-02-15',
      appealStatus: 'pending',
      description: 'Your account has limited functionality due to a violation of our community guidelines. You cannot post or comment until the restriction period ends.'
    },
    {
      id: '2',
      type: 'suspended',
      reason: 'Copyright Infringement',
      startDate: '2024-01-10',
      endDate: '2024-04-10',
      appealStatus: 'approved',
      description: 'Your account has been temporarily suspended due to copyright infringement. You cannot access your account until the suspension period ends.'
    }
  ];

  const currentRestriction = restrictions[0]; // Assuming the first one is the current restriction

  const handleSubmitAppeal = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      alert('Your appeal has been submitted successfully. We will review it and notify you of the decision.');
      setAppealMessage('');
    }, 1000);
  };

  const handleRefresh = () => {
    // Simulate refreshing account status
    alert('Account status refreshed. Please check for updates.');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className={`inline-flex p-4 rounded-full mb-4 ${
            currentRestriction.type === 'limited' ? 'bg-yellow-100' : 
            currentRestriction.type === 'suspended' ? 'bg-orange-100' : 'bg-red-100'
          }`}>
            {(() => {
              const iconColor = currentRestriction.type === 'limited' ? 'text-yellow-600' : 
                              currentRestriction.type === 'suspended' ? 'text-orange-600' : 'text-red-600';
              
              return currentRestriction.type === 'limited' ? (
                <AlertTriangle className={`h-12 w-12 ${iconColor}`} />
              ) : currentRestriction.type === 'suspended' ? (
                <Lock className={`h-12 w-12 ${iconColor}`} />
              ) : (
                <Shield className={`h-12 w-12 ${iconColor}`} />
              );
            })()}
          </div>
          <h1 className={`text-3xl font-bold ${
            currentRestriction.type === 'limited' ? 'text-yellow-700' : 
            currentRestriction.type === 'suspended' ? 'text-orange-700' : 'text-red-700'
          }`}>
            {currentRestriction.type === 'limited' ? 'Limited Account Access' : 
             currentRestriction.type === 'suspended' ? 'Account Suspended' : 'Account Banned'}
          </h1>
          <p className="text-gray-600 mt-2">
            {currentRestriction.type === 'limited' ? 'Your account has limited functionality' : 
             currentRestriction.type === 'suspended' ? 'Your account is temporarily suspended' : 'Your account has been permanently banned'}
          </p>
        </div>

        {/* Status Card */}
        <div className={`bg-white rounded-lg shadow-sm border ${
          currentRestriction.type === 'limited' ? 'border-yellow-200' : 
          currentRestriction.type === 'suspended' ? 'border-orange-200' : 'border-red-200'
        } p-6 mb-6`}>
          <div className="flex items-start">
            <div className={`p-3 rounded-full mr-4 ${
              currentRestriction.type === 'limited' ? 'bg-yellow-100' : 
              currentRestriction.type === 'suspended' ? 'bg-orange-100' : 'bg-red-100'
            }`}>
              {(() => {
                const iconColor = currentRestriction.type === 'limited' ? 'text-yellow-600' : 
                                currentRestriction.type === 'suspended' ? 'text-orange-600' : 'text-red-600';
                
                return currentRestriction.type === 'limited' ? (
                  <AlertTriangle className={`h-6 w-6 ${iconColor}`} />
                ) : currentRestriction.type === 'suspended' ? (
                  <Lock className={`h-6 w-6 ${iconColor}`} />
                ) : (
                  <Shield className={`h-6 w-6 ${iconColor}`} />
                );
              })()}
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Account Status</h2>
              <p className="text-gray-700 mb-4">{currentRestriction.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Restriction Type</p>
                  <p className="text-gray-900 capitalize">{currentRestriction.type}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Reason</p>
                  <p className="text-gray-900">{currentRestriction.reason}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Start Date</p>
                  <p className="text-gray-900">{currentRestriction.startDate}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">End Date</p>
                  <p className="text-gray-900">
                    {currentRestriction.endDate || 'Permanent'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Appeal Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Appeal Your Restriction</h2>
          
          {currentRestriction.appealStatus === 'none' ? (
            <form onSubmit={handleSubmitAppeal}>
              <div className="mb-4">
                <label htmlFor="appealMessage" className="block text-sm font-medium text-gray-700 mb-2">
                  Appeal Message
                </label>
                <textarea
                  id="appealMessage"
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Explain why you believe this restriction is incorrect..."
                  value={appealMessage}
                  onChange={(e) => setAppealMessage(e.target.value)}
                  required
                />
              </div>
              
              <div className="flex items-center mb-4">
                <input
                  type="checkbox"
                  id="acknowledgment"
                  className="h-4 w-4 text-pink-600 rounded focus:ring-pink-500"
                  required
                />
                <label htmlFor="acknowledgment" className="ml-2 block text-sm text-gray-700">
                  I acknowledge that I have read and understand the community guidelines
                </label>
              </div>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </span>
                ) : (
                  'Submit Appeal'
                )}
              </button>
            </form>
          ) : currentRestriction.appealStatus === 'pending' ? (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
                <div>
                  <h3 className="font-medium text-yellow-800">Appeal Pending</h3>
                  <p className="text-yellow-700 mt-1">
                    Your appeal has been submitted and is currently under review. You will receive an email notification with the decision.
                  </p>
                  <p className="text-yellow-700 mt-1">
                    Appeal submitted on: {currentRestriction.startDate}
                  </p>
                </div>
              </div>
            </div>
          ) : currentRestriction.appealStatus === 'approved' ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 mr-2" />
                <div>
                  <h3 className="font-medium text-green-800">Appeal Approved</h3>
                  <p className="text-green-700 mt-1">
                    Your appeal has been approved. Your account restrictions have been lifted.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 mr-2" />
                <div>
                  <h3 className="font-medium text-red-800">Appeal Denied</h3>
                  <p className="text-red-700 mt-1">
                    Your appeal has been denied. The restriction remains in effect.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Help Resources */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Help Resources</h2>
          
          <div className="space-y-4">
            <div className="flex items-start">
              <Info className="h-5 w-5 text-pink-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">Community Guidelines</h3>
                <p className="text-gray-600">
                  Review our community guidelines to understand what behavior is and isn't allowed on Pixora.
                </p>
                <button className="mt-2 text-pink-600 hover:text-pink-800 flex items-center text-sm">
                  Read Guidelines <ExternalLink className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>
            
            <div className="flex items-start">
              <Info className="h-5 w-5 text-pink-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">Appeal Process</h3>
                <p className="text-gray-600">
                  Learn how our appeal process works and what information to include in your appeal.
                </p>
                <button className="mt-2 text-pink-600 hover:text-pink-800 flex items-center text-sm">
                  Learn More <ExternalLink className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>
            
            <div className="flex items-start">
              <Info className="h-5 w-5 text-pink-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <h3 className="font-medium text-gray-900">Contact Support</h3>
                <p className="text-gray-600">
                  If you need additional help, contact our support team for assistance.
                </p>
                <button className="mt-2 text-pink-600 hover:text-pink-800 flex items-center text-sm">
                  Contact Support <ExternalLink className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Account Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleRefresh}
            className="flex-1 flex items-center justify-center px-4 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <RefreshCw className="h-5 w-5 mr-2" />
            Refresh Account Status
          </button>
          
          <button className="flex-1 flex items-center justify-center px-4 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors">
            <MessageCircle className="h-5 w-5 mr-2" />
            Contact Support
          </button>
        </div>

        {/* Restriction Details */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Restriction Details</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900">Limited Account Access</h3>
              <p className="text-gray-600 mt-1">
                When your account is limited, you may experience restrictions such as:
              </p>
              <ul className="list-disc list-inside text-gray-600 mt-2 space-y-1">
                <li>Unable to post new content</li>
                <li>Cannot comment on other users' posts</li>
                <li>Profile visibility may be reduced</li>
                <li>Cannot send direct messages</li>
                <li>Limited access to certain features</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900">How to Resolve</h3>
              <p className="text-gray-600 mt-1">
                To resolve this restriction, you can either wait until the restriction period ends or submit an appeal if you believe the restriction was made in error.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestrictedAccountPage;