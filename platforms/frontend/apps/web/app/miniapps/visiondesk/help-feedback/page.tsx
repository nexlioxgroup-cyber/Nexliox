'use client';

import React, { useState } from 'react';
import { HelpCircle, MessageSquare, Star, Search, Mail, Phone, FileText, ExternalLink, Send, User, Clock, ThumbsUp, ThumbsDown, Filter, BookOpen, Headphones } from 'lucide-react';

const HelpFeedback = () => {
  const [activeTab, setActiveTab] = useState('help-center');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackType, setFeedbackType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Mock data for help articles
  const helpArticles = [
    {
      id: 1,
      title: 'Getting Started with VisionDesk',
      description: 'Learn how to set up your account and navigate the dashboard',
      category: 'Getting Started',
      views: 12450,
      lastUpdated: '2023-12-10'
    },
    {
      id: 2,
      title: 'Monetization Setup Guide',
      description: 'Step-by-step instructions for setting up monetization',
      category: 'Monetization',
      views: 8920,
      lastUpdated: '2023-12-05'
    },
    {
      id: 3,
      title: 'Analytics Dashboard Overview',
      description: 'Understanding your performance metrics and reports',
      category: 'Analytics',
      views: 7650,
      lastUpdated: '2023-12-01'
    },
    {
      id: 4,
      title: 'Content Policy Guidelines',
      description: 'Understanding content policies and community guidelines',
      category: 'Policy',
      views: 6540,
      lastUpdated: '2023-11-28'
    },
    {
      id: 5,
      title: 'Troubleshooting Common Issues',
      description: 'Solutions for frequently encountered problems',
      category: 'Troubleshooting',
      views: 5430,
      lastUpdated: '2023-11-25'
    },
    {
      id: 6,
      title: 'Tax Information for Creators',
      description: 'Understanding tax obligations and documentation',
      category: 'Tax',
      views: 4320,
      lastUpdated: '2023-11-20'
    }
  ];

  // Mock data for feedback
  const feedbackItems = [
    {
      id: 1,
      user: 'John Doe',
      rating: 5,
      comment: 'The new analytics dashboard is fantastic! Much easier to understand my performance.',
      category: 'feature-request',
      date: '2023-12-15',
      helpful: 24
    },
    {
      id: 2,
      user: 'Jane Smith',
      rating: 4,
      comment: 'Love the new upload defaults feature. Would be great to have more preset options.',
      category: 'suggestion',
      date: '2023-12-14',
      helpful: 18
    },
    {
      id: 3,
      user: 'Alex Johnson',
      rating: 2,
      comment: 'The thumbnail editor is slow and sometimes crashes when uploading large files.',
      category: 'bug-report',
      date: '2023-12-13',
      helpful: 32
    },
    {
      id: 4,
      user: 'Sarah Williams',
      rating: 5,
      comment: 'Customer support was very helpful in resolving my monetization issue.',
      category: 'praise',
      date: '2023-12-12',
      helpful: 41
    }
  ];

  // Mock data for support contacts
  const supportContacts = [
    {
      id: 1,
      name: 'Help Center',
      description: 'Browse our comprehensive help articles and tutorials',
      icon: BookOpen,
      action: 'Visit Help Center'
    },
    {
      id: 2,
      name: 'Email Support',
      description: 'Get help via email from our support team',
      icon: Mail,
      action: 'Email Support'
    },
    {
      id: 3,
      name: 'Live Chat',
      description: 'Chat with a support representative in real-time',
      icon: MessageSquare,
      action: 'Start Chat'
    },
    {
      id: 4,
      name: 'Community Forum',
      description: 'Connect with other creators and find solutions together',
      icon: ExternalLink,
      action: 'Visit Forum'
    }
  ];

  const filteredArticles = helpArticles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         article.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredFeedback = feedbackItems.filter(feedback => {
    const matchesType = feedbackType === 'all' || feedback.category === feedbackType;
    return matchesType;
  });

  const submitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, this would submit the feedback
    console.log('Feedback submitted');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <HelpCircle className="mr-3 text-blue-600" size={32} />
            Help & Feedback
          </h1>
          <p className="text-gray-600 mt-2">Find help, report issues, and share your feedback</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'help-center'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('help-center')}
          >
            Help Center
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'feedback'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('feedback')}
          >
            Feedback
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'contact'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('contact')}
          >
            Contact Us
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'help-center' && (
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <div className="relative mb-4 md:mb-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search help articles..."
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-80"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <div className="flex space-x-3">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                  >
                    <option value="all">All Categories</option>
                    <option value="Getting Started">Getting Started</option>
                    <option value="Monetization">Monetization</option>
                    <option value="Analytics">Analytics</option>
                    <option value="Policy">Policy</option>
                    <option value="Troubleshooting">Troubleshooting</option>
                    <option value="Tax">Tax</option>
                  </select>
                </div>
              </div>

              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Popular Articles</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredArticles.map((article) => (
                    <div key={article.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-medium text-gray-900">{article.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{article.description}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800">
                          <ExternalLink size={16} />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center text-xs text-gray-500">
                        <span>{article.views.toLocaleString()} views</span>
                        <span className="mx-2">•</span>
                        <span>Updated {article.lastUpdated}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">Browse by Category</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {Array.from(new Set(helpArticles.map(a => a.category))).map((category) => (
                    <div key={category} className="border border-gray-200 rounded-lg p-4">
                      <h3 className="font-medium text-gray-900">{category}</h3>
                      <ul className="mt-2 space-y-2">
                        {helpArticles
                          .filter(a => a.category === category)
                          .slice(0, 3)
                          .map((article) => (
                            <li key={article.id}>
                              <a href="#" className="text-sm text-blue-600 hover:text-blue-800 hover:underline">
                                {article.title}
                              </a>
                            </li>
                          ))}
                      </ul>
                      <a href="#" className="mt-2 text-sm text-blue-600 hover:text-blue-800 inline-flex items-center">
                        View all in {category}
                        <ExternalLink size={14} className="ml-1" />
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'feedback' && (
            <div>
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">User Feedback</h2>
                <div className="flex space-x-3 mt-4 md:mt-0">
                  <select 
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={feedbackType}
                    onChange={(e) => setFeedbackType(e.target.value)}
                  >
                    <option value="all">All Feedback</option>
                    <option value="suggestion">Suggestions</option>
                    <option value="bug-report">Bug Reports</option>
                    <option value="praise">Praise</option>
                    <option value="feature-request">Feature Requests</option>
                  </select>
                </div>
              </div>

              <div className="space-y-6">
                {filteredFeedback.map((feedback) => (
                  <div key={feedback.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center">
                        <div className="p-2 bg-blue-100 rounded-lg mr-3">
                          <User className="text-blue-600" size={20} />
                        </div>
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-medium text-gray-900">{feedback.user}</h3>
                            <div className="ml-3 flex">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  size={16} 
                                  className={i < feedback.rating ? "text-yellow-400 fill-current" : "text-gray-300"} 
                                />
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center text-xs text-gray-500 mt-1">
                            <span>{feedback.date}</span>
                            <span className="mx-2">•</span>
                            <span className="capitalize">{feedback.category.replace('-', ' ')}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button className="flex items-center text-gray-500 hover:text-green-600">
                          <ThumbsUp size={16} className="mr-1" />
                          <span className="text-xs">{feedback.helpful}</span>
                        </button>
                        <button className="flex items-center text-gray-500 hover:text-red-600">
                          <ThumbsDown size={16} className="mr-1" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-gray-700">{feedback.comment}</p>
                  </div>
                ))}
              </div>

              {/* Submit Feedback Form */}
              <div className="mt-8 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Submit Feedback</h3>
                <form onSubmit={submitFeedback}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                        <option>Suggestion</option>
                        <option>Bug Report</option>
                        <option>Feature Request</option>
                        <option>General Feedback</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <button
                            key={i}
                            type="button"
                            className="text-gray-300 hover:text-yellow-400 focus:outline-none"
                          >
                            <Star size={24} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your Feedback</label>
                    <textarea
                      rows={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Share your thoughts about VisionDesk..."
                    ></textarea>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      <Send className="mr-2" size={18} />
                      Submit Feedback
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Contact Support</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {supportContacts.map((contact) => {
                  const IconComponent = contact.icon;
                  return (
                    <div key={contact.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                      <div className="flex items-start">
                        <div className="p-3 bg-blue-100 rounded-lg mr-4">
                          <IconComponent className="text-blue-600" size={24} />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-lg font-medium text-gray-900">{contact.name}</h3>
                          <p className="text-gray-600 mt-1">{contact.description}</p>
                          <button className="mt-4 text-blue-600 hover:text-blue-800 font-medium flex items-center">
                            {contact.action}
                            <ExternalLink size={16} className="ml-1" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Support Options */}
              <div className="border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Support Options</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <div className="p-3 bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                      <Clock className="text-blue-600" size={24} />
                    </div>
                    <h4 className="font-medium text-gray-900 mt-3">Response Time</h4>
                    <p className="text-sm text-gray-600 mt-1">We typically respond within 24 hours</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <div className="p-3 bg-green-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                      <Headphones className="text-green-600" size={24} />
                    </div>
                    <h4 className="font-medium text-gray-900 mt-3">Available</h4>
                    <p className="text-sm text-gray-600 mt-1">24/7 for critical issues</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 text-center">
                    <div className="p-3 bg-purple-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto">
                      <FileText className="text-purple-600" size={24} />
                    </div>
                    <h4 className="font-medium text-gray-900 mt-3">Knowledge Base</h4>
                    <p className="text-sm text-gray-600 mt-1">Find answers in our comprehensive KB</p>
                  </div>
                </div>
              </div>

              {/* FAQ Section */}
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Frequently Asked Questions</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-gray-900">How do I reset my password?</h4>
                    <p className="text-gray-600 mt-1">Go to the login page and click "Forgot Password". Enter your email and follow the instructions sent to your inbox.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">When will I receive my payouts?</h4>
                    <p className="text-gray-600 mt-1">Payouts are processed monthly on the 15th. It may take 3-5 business days for funds to appear in your account after processing.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">How do I enable monetization?</h4>
                    <p className="text-gray-600 mt-1">Navigate to the Monetization section in your dashboard. Ensure you meet all eligibility requirements, then follow the setup process.</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">Can I appeal a content restriction?</h4>
                    <p className="text-gray-600 mt-1">Yes, you can appeal content restrictions through the Appeals section in your dashboard. Provide additional context for review.</p>
                  </div>
                </div>
                <button className="mt-4 text-blue-600 hover:text-blue-800 font-medium flex items-center">
                  View all FAQ
                  <ExternalLink size={16} className="ml-1" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpFeedback;