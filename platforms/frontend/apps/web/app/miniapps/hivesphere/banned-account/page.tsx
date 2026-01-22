'use client';

import React, { useState } from 'react';
import { AlertTriangle, Shield, User, Calendar, Clock, ExternalLink, Mail, RotateCcw, Info } from 'lucide-react';

// Mock data for banned account
const mockBannedAccountData = {
  accountStatus: 'banned', // 'banned' or 'suspended'
  username: 'u/offending_user',
  banReason: 'Repeated harassment and hate speech',
  banType: 'Permanent Ban', // 'Temporary Suspension' or 'Permanent Ban'
  banStartDate: '2024-01-05',
  banEndDate: null, // null for permanent bans
  appealStatus: 'pending', // 'none', 'pending', 'approved', 'rejected'
  appealDeadline: '2024-01-12',
  violations: [
    {
      id: 1,
      date: '2024-01-01',
      type: 'Harassment',
      content: 'Harassed multiple users in r/technology',
      action: 'Warning'
    },
    {
      id: 2,
      date: '2024-01-03',
      type: 'Hate Speech',
      content: 'Posted hate speech in r/politics',
      action: 'Temporary Suspension (24h)'
    },
    {
      id: 3,
      date: '2024-01-05',
      type: 'Harassment',
      content: 'Continued harassment after warning',
      action: 'Permanent Ban'
    }
  ],
  appealOptions: [
    'I understand my mistake and will follow the rules',
    'I believe this is a misunderstanding',
    'The evidence was taken out of context',
    'Other (please explain)'
  ]
};

const BannedAccountPage = () => {
  const [appealText, setAppealText] = useState('');
  const [selectedAppealOption, setSelectedAppealOption] = useState('');
  const [appealSubmitted, setAppealSubmitted] = useState(false);
  const [showAppealForm, setShowAppealForm] = useState(false);

  const { 
    accountStatus, 
    username, 
    banReason, 
    banType, 
    banStartDate, 
    banEndDate, 
    appealStatus, 
    appealDeadline, 
    violations,
    appealOptions
  } = mockBannedAccountData;

  const handleAppealSubmit = () => {
    if (appealText.trim() || selectedAppealOption) {
      setAppealSubmitted(true);
      // In a real app, this would submit to the backend
      setTimeout(() => {
        setAppealSubmitted(false);
        setShowAppealForm(false);
        // Update appeal status
      }, 3000);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Main Banner */}
        <div className="bg-white rounded-lg border border-red-300 p-6 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <AlertTriangle className="h-12 w-12 text-red-500" />
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-gray-900">
                {accountStatus === 'banned' ? 'Account Banned' : 'Account Suspended'}
              </h1>
              <p className="text-gray-600 mt-2">
                Your account <span className="font-medium">{username}</span> has been{' '}
                {accountStatus === 'banned' ? 'permanently banned' : 'temporarily suspended'}.
              </p>
              
              <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                <h3 className="font-medium text-red-800 flex items-center">
                  <Shield className="h-5 w-5 mr-2" />
                  Reason for {accountStatus === 'banned' ? 'Ban' : 'Suspension'}
                </h3>
                <p className="text-red-700 mt-1">{banReason}</p>
                <p className="text-red-700 mt-1">
                  <span className="font-medium">Ban Type:</span> {banType}
                </p>
                <p className="text-red-700">
                  <span className="font-medium">Date:</span> {formatDate(banStartDate)}
                  {banEndDate && (
                    <span> - {formatDate(banEndDate)}</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Violations History */}
        <div className="bg-white rounded-lg border border-gray-300 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Info className="h-5 w-5 mr-2 text-blue-500" />
            Violation History
          </h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Content</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {violations.map((violation) => (
                  <tr key={violation.id}>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {formatDate(violation.date)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                      {violation.type}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500 max-w-xs truncate">
                      {violation.content}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                      {violation.action}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Appeal Section */}
        <div className="bg-white rounded-lg border border-gray-300 p-6 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Mail className="h-5 w-5 mr-2 text-green-500" />
            Appeal Process
          </h2>
          
          {appealStatus === 'none' && (
            <div>
              <p className="text-gray-600 mb-4">
                You can submit an appeal to have your ban/suspension reviewed. 
                Please select a reason for your appeal and explain your situation.
              </p>
              <button
                onClick={() => setShowAppealForm(!showAppealForm)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
              >
                {showAppealForm ? 'Cancel Appeal' : 'Submit Appeal'}
              </button>
            </div>
          )}
          
          {appealStatus === 'pending' && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-800 flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Appeal Pending
              </h3>
              <p className="text-yellow-700 mt-1">
                Your appeal has been submitted and is under review. Please check back by{' '}
                <span className="font-medium">{formatDate(appealDeadline)}</span>.
              </p>
              <p className="text-yellow-700 mt-1">
                You will receive an email notification when a decision is made.
              </p>
            </div>
          )}
          
          {appealStatus === 'approved' && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-medium text-green-800 flex items-center">
                <RotateCcw className="h-5 w-5 mr-2" />
                Appeal Approved
              </h3>
              <p className="text-green-700 mt-1">
                Your appeal has been approved. Your account restrictions have been lifted.
              </p>
              <p className="text-green-700 mt-1">
                Please ensure you follow the community guidelines to avoid future issues.
              </p>
            </div>
          )}
          
          {appealStatus === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-medium text-red-800 flex items-center">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Appeal Rejected
              </h3>
              <p className="text-red-700 mt-1">
                Your appeal has been reviewed and rejected. The ban/suspension remains in effect.
              </p>
              <p className="text-red-700 mt-1">
                You may not submit another appeal for 30 days.
              </p>
            </div>
          )}
          
          {showAppealForm && appealStatus === 'none' && (
            <div className="mt-4 border-t border-gray-200 pt-4">
              <h3 className="font-medium text-gray-900 mb-3">Appeal Form</h3>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Appeal
                </label>
                <select
                  value={selectedAppealOption}
                  onChange={(e) => setSelectedAppealOption(e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  <option value="">Select a reason</option>
                  {appealOptions.map((option, index) => (
                    <option key={index} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Information
                </label>
                <textarea
                  value={appealText}
                  onChange={(e) => setAppealText(e.target.value)}
                  placeholder="Explain your situation in detail..."
                  rows={4}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={handleAppealSubmit}
                  disabled={!appealText.trim() && !selectedAppealOption}
                  className={`px-4 py-2 rounded-md ${
                    !appealText.trim() && !selectedAppealOption
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-500 hover:bg-blue-600 text-white'
                  }`}
                >
                  Submit Appeal
                </button>
                
                <button
                  onClick={() => setShowAppealForm(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
          
          {appealSubmitted && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-700">
                Appeal submitted successfully! A moderator will review your case.
              </p>
            </div>
          )}
        </div>

        {/* Support Info */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Need Help?</h2>
          <div className="space-y-3">
            <p className="text-gray-600">
              If you believe this ban/suspension was issued in error, you can contact our support team.
            </p>
            <div className="flex items-center text-blue-600">
              <Mail className="h-5 w-5 mr-2" />
              <span>support@hivesphere.example.com</span>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              Please note that bans for severe violations (harassment, hate speech, etc.) are typically permanent 
              and appeals are rarely granted.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BannedAccountPage;