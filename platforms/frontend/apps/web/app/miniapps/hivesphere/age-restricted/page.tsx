'use client';

import React, { useState } from 'react';
import { AlertTriangle, Shield, Users, MessageCircle, ExternalLink, Lock, Calendar, User, Clock, ChevronDown, ChevronUp } from 'lucide-react';

// Mock data for age-restricted content
const mockCommunityData = {
  name: 'r/controversial_topics',
  ageRestriction: 18,
  reason: 'Contains adult discussions and potentially sensitive content',
  rules: [
    'All participants must be 18+',
    'No sharing of personal information',
    'Respectful discussion only',
    'No hate speech or harassment',
    'Moderators have final say in all decisions'
  ],
  moderators: [
    { name: 'u/moderator_1', role: 'Owner', joined: '2023-01-15' },
    { name: 'u/moderator_2', role: 'Moderator', joined: '2023-03-22' },
    { name: 'u/moderator_3', role: 'Moderator', joined: '2023-05-10' }
  ],
  stats: {
    members: 12543,
    online: 842,
    postsToday: 42,
    activeUsers: 2156
  },
  recentPosts: [
    { id: 1, title: 'Weekly Discussion: Current Events', author: 'u/user1', timestamp: '2 hours ago', comments: 24 },
    { id: 2, title: 'Controversial Topic of the Month', author: 'u/user2', timestamp: '5 hours ago', comments: 56 },
    { id: 3, title: 'Community Guidelines Discussion', author: 'u/moderator_1', timestamp: '1 day ago', comments: 18 }
  ]
};

const AgeRestrictedPage = () => {
  const [userAge, setUserAge] = useState<number | null>(null);
  const [showRules, setShowRules] = useState(false);
  const [verificationStep, setVerificationStep] = useState(1);
  const [verificationCode, setVerificationCode] = useState('');
  const [showVerification, setShowVerification] = useState(false);

  const { name, ageRestriction, reason, rules, moderators, stats, recentPosts } = mockCommunityData;

  const handleAgeSubmit = () => {
    if (userAge && userAge >= ageRestriction) {
      setVerificationStep(2);
      setShowVerification(true);
    } else {
      alert(`You must be at least ${ageRestriction} years old to access this content.`);
    }
  };

  const handleVerificationSubmit = () => {
    if (verificationCode === '123456') { // Mock verification
      alert('Verification successful! You now have access to this content.');
    } else {
      alert('Invalid verification code. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        {/* Age Verification Banner */}
        <div className="bg-white rounded-lg border border-gray-300 p-6 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-12 w-12 text-red-500" />
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-gray-900">Age Verification Required</h1>
              <p className="text-gray-600 mt-2">
                This community contains content that may not be suitable for all ages. 
                You must verify your age to continue.
              </p>
              
              <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h3 className="font-medium text-yellow-800 flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Community Information
                </h3>
                <p className="text-yellow-700 mt-1">
                  <span className="font-medium">Community:</span> {name}
                </p>
                <p className="text-yellow-700">
                  <span className="font-medium">Age Requirement:</span> {ageRestriction}+ years old
                </p>
                <p className="text-yellow-700 mt-1">
                  <span className="font-medium">Reason:</span> {reason}
                </p>
              </div>
              
              {!showVerification ? (
                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Enter your age to verify:
                  </label>
                  <div className="flex">
                    <input
                      type="number"
                      value={userAge || ''}
                      onChange={(e) => setUserAge(parseInt(e.target.value) || null)}
                      placeholder="Your age"
                      className="flex-1 border border-gray-300 rounded-l-md px-4 py-2"
                    />
                    <button
                      onClick={handleAgeSubmit}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-r-md"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mt-6">
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Verification Code
                    </label>
                    <div className="flex">
                      <input
                        type="text"
                        value={verificationCode}
                        onChange={(e) => setVerificationCode(e.target.value)}
                        placeholder="Enter code"
                        className="flex-1 border border-gray-300 rounded-l-md px-4 py-2"
                      />
                      <button
                        onClick={handleVerificationSubmit}
                        className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-r-md"
                      >
                        Submit
                      </button>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      A verification code has been sent to your registered email.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Community Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Users className="h-5 w-5 mr-2 text-blue-500" />
              Community Stats
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Members</span>
                <span className="font-medium">{stats.members.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Online Now</span>
                <span className="font-medium">{stats.online.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Posts Today</span>
                <span className="font-medium">{stats.postsToday}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Users</span>
                <span className="font-medium">{stats.activeUsers.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <Lock className="h-5 w-5 mr-2 text-red-500" />
              Community Rules
            </h2>
            <div className="space-y-2">
              <button 
                onClick={() => setShowRules(!showRules)}
                className="flex items-center text-blue-600 hover:text-blue-800 w-full text-left"
              >
                {showRules ? <ChevronUp className="h-4 w-4 mr-1" /> : <ChevronDown className="h-4 w-4 mr-1" />}
                <span>View Rules</span>
              </button>
              
              {showRules && (
                <ul className="mt-2 space-y-2 border-t border-gray-200 pt-2">
                  {rules.map((rule, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-red-500 mr-2">•</span>
                      <span className="text-gray-700">{rule}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Moderators */}
        <div className="bg-white rounded-lg border border-gray-300 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2 text-green-500" />
            Community Moderators
          </h2>
          <div className="space-y-3">
            {moderators.map((mod, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex items-center">
                  <User className="h-5 w-5 text-gray-500 mr-3" />
                  <div>
                    <div className="font-medium text-gray-900">{mod.name}</div>
                    <div className="text-sm text-gray-600">{mod.role}</div>
                  </div>
                </div>
                <div className="text-sm text-gray-500">
                  <Calendar className="h-4 w-4 inline mr-1" />
                  {mod.joined}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Posts */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <MessageCircle className="h-5 w-5 mr-2 text-purple-500" />
            Recent Posts
          </h2>
          <div className="space-y-4">
            {recentPosts.map((post) => (
              <div key={post.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <h3 className="font-medium text-gray-900">{post.title}</h3>
                <div className="flex items-center text-sm text-gray-600 mt-1">
                  <User className="h-4 w-4 mr-1" />
                  {post.author}
                  <Clock className="h-4 w-4 ml-3 mr-1" />
                  {post.timestamp}
                  <MessageCircle className="h-4 w-4 ml-3 mr-1" />
                  {post.comments} comments
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Warning Message */}
        <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-medium text-red-800 flex items-center">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Important Notice
          </h3>
          <p className="text-red-700 mt-1">
            By accessing this content, you confirm that you are of legal age to view this material 
            according to the laws of your jurisdiction. The platform is not responsible for any 
            content that may be inappropriate for your location or age group.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AgeRestrictedPage;