'use client';

import React, { useState } from 'react';
import { AlertTriangle, Shield, Eye, EyeOff, MessageCircle, ThumbsUp, Share, Bookmark, MoreHorizontal, User, Clock, TrendingUp, Award, ChevronDown, ChevronRight, Flag, Ban } from 'lucide-react';

const RestrictedContentPage = () => {
  const [showContent, setShowContent] = useState(false);
  const [activeTab, setActiveTab] = useState('reason');

  // Mock restricted content data
  const restrictedContent = {
    id: '1',
    title: 'Controversial Topic Discussion',
    author: 'User123',
    content: 'This content has been restricted due to community guidelines violations. It may contain information that some users find objectionable or misleading.',
    reason: 'Contains misleading information',
    timestamp: '2 days ago',
    upvotes: -24,
    answers: 5,
    views: 1200,
    category: 'Politics',
    isCollapsed: true,
  };

  const appealOptions = [
    'Content was taken out of context',
    'Information is accurate',
    'Appeal misclassification',
    'Other reason'
  ];

  const [selectedAppeal, setSelectedAppeal] = useState('');
  const [appealReason, setAppealReason] = useState('');
  const [appealSubmitted, setAppealSubmitted] = useState(false);

  const handleAppealSubmit = () => {
    if (selectedAppeal) {
      console.log('Appeal submitted:', { reason: selectedAppeal, details: appealReason });
      setAppealSubmitted(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Restricted Content Card */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <h1 className="text-xl font-bold text-gray-900">Restricted Content</h1>
            </div>
            <button className="text-gray-400 hover:text-gray-600">
              <MoreHorizontal className="h-5 w-5" />
            </button>
          </div>

          <div className="border-l-4 border-yellow-400 pl-4 py-2 mb-4">
            <p className="text-gray-700">
              This content has been restricted based on community guidelines. 
              It may contain information that some users find objectionable or misleading.
            </p>
          </div>

          <div className="flex items-center space-x-2 mb-4">
            <User className="h-5 w-5 text-gray-400" />
            <span className="font-semibold text-gray-900">{restrictedContent.author}</span>
            <span className="text-gray-500">·</span>
            <span className="text-gray-500 text-sm">{restrictedContent.timestamp}</span>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4">{restrictedContent.title}</h2>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
            <div className="flex items-start">
              <Shield className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
              <div>
                <h3 className="font-medium text-yellow-900">Content Restriction Notice</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  This content has been restricted because it <strong>{restrictedContent.reason}</strong>. 
                  It is visible to you but may be hidden from other users.
                </p>
              </div>
            </div>
          </div>

          <div className="mb-4">
            <button
              onClick={() => setShowContent(!showContent)}
              className="flex items-center text-blue-600 hover:text-blue-800 font-medium"
            >
              {showContent ? (
                <>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Hide restricted content
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-1" />
                  Show restricted content
                </>
              )}
            </button>
          </div>

          {showContent && (
            <div className="prose max-w-none mb-6 p-4 bg-gray-50 rounded-lg">
              <p className="text-gray-700">{restrictedContent.content}</p>
            </div>
          )}

          <div className="flex items-center space-x-6 text-gray-500">
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <ThumbsUp className="h-5 w-5" />
              <span>{restrictedContent.upvotes}</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <MessageCircle className="h-5 w-5" />
              <span>{restrictedContent.answers} answers</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <Share className="h-5 w-5" />
              <span>Share</span>
            </button>
            <button className="flex items-center space-x-1 hover:text-blue-600">
              <Bookmark className="h-5 w-5" />
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* Tabs for additional information */}
        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('reason')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'reason'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Restriction Reason
              </button>
              <button
                onClick={() => setActiveTab('appeal')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'appeal'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Appeal Decision
              </button>
              <button
                onClick={() => setActiveTab('guidelines')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'guidelines'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Community Guidelines
              </button>
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'reason' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Why This Content Was Restricted</h2>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">Content Violation</h3>
                    <p className="text-gray-700 mt-1">
                      This content was found to violate our community guidelines regarding {restrictedContent.reason.toLowerCase()}.
                      Our moderators reviewed this content and determined that it should be restricted.
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">Impact</h3>
                    <p className="text-gray-700 mt-1">
                      Restricted content is visible to you but may be hidden from other users. 
                      It may also receive reduced visibility in feeds and search results.
                    </p>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">What You Can Do</h3>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700 mt-1">
                      <li>Review our community guidelines to understand what content is allowed</li>
                      <li>Appeal this decision if you believe it was made in error</li>
                      <li>Edit your content to address the concerns and resubmit</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appeal' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Appeal This Decision</h2>
                
                {appealSubmitted ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                    <div className="flex justify-center mb-4">
                      <div className="bg-green-100 p-3 rounded-full">
                        <MessageCircle className="h-6 w-6 text-green-600" />
                      </div>
                    </div>
                    <h3 className="text-lg font-medium text-green-900 mb-1">Appeal Submitted</h3>
                    <p className="text-green-700">
                      Your appeal has been submitted successfully. Our moderation team will review your case 
                      and respond within 3-5 business days.
                    </p>
                    <button
                      onClick={() => {
                        setAppealSubmitted(false);
                        setSelectedAppeal('');
                        setAppealReason('');
                      }}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Submit Another Appeal
                    </button>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Why are you appealing this decision?
                      </label>
                      <div className="space-y-2">
                        {appealOptions.map((option, index) => (
                          <div key={index} className="flex items-center">
                            <input
                              type="radio"
                              id={`appeal-${index}`}
                              name="appeal-reason"
                              checked={selectedAppeal === option}
                              onChange={() => setSelectedAppeal(option)}
                              className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                            />
                            <label htmlFor={`appeal-${index}`} className="ml-2 text-gray-700">
                              {option}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="appeal-details" className="block text-sm font-medium text-gray-700 mb-2">
                        Additional Details (Optional)
                      </label>
                      <textarea
                        id="appeal-details"
                        rows={4}
                        value={appealReason}
                        onChange={(e) => setAppealReason(e.target.value)}
                        placeholder="Provide any additional information that might help our moderators understand your case..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex items-center">
                      <input
                        id="appeal-agreement"
                        type="checkbox"
                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="appeal-agreement" className="ml-2 text-sm text-gray-700">
                        I understand that submitting a frivolous appeal may result in additional restrictions
                      </label>
                    </div>

                    <button
                      onClick={handleAppealSubmit}
                      disabled={!selectedAppeal}
                      className={`px-6 py-3 rounded-lg font-medium ${
                        selectedAppeal
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Submit Appeal
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'guidelines' && (
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Community Guidelines</h2>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">Prohibited Content</h3>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700 mt-2">
                      <li>False or misleading information</li>
                      <li>Hate speech or harassment</li>
                      <li>Explicit sexual content</li>
                      <li>Violent or threatening content</li>
                      <li>Spam or promotional content</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">Restricted Content</h3>
                    <ul className="list-disc pl-5 space-y-1 text-gray-700 mt-2">
                      <li>Controversial political topics</li>
                      <li>Religious debates</li>
                      <li>Medical advice without credentials</li>
                      <li>Financial advice without credentials</li>
                    </ul>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-medium text-gray-900">Content Moderation Process</h3>
                    <p className="text-gray-700 mt-2">
                      Our moderation team reviews reported content and makes decisions based on our community guidelines. 
                      Appeals are reviewed by a separate team to ensure fairness.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-3">
              <Flag className="h-5 w-5 text-yellow-600 mr-2" />
              <h3 className="font-medium text-gray-900">Report Content</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              If you believe this content violates additional guidelines, you can report it.
            </p>
            <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Report
            </button>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-3">
              <Ban className="h-5 w-5 text-red-600 mr-2" />
              <h3 className="font-medium text-gray-900">Block User</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              If you don't want to see content from this user, you can block them.
            </p>
            <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Block User
            </button>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center mb-3">
              <MessageCircle className="h-5 w-5 text-blue-600 mr-2" />
              <h3 className="font-medium text-gray-900">Provide Feedback</h3>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Help us improve our content policies by providing feedback.
            </p>
            <button className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              Give Feedback
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestrictedContentPage;