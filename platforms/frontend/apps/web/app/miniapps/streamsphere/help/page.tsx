'use client';

import { useState } from 'react';
import { HelpCircle, Search, MessageCircle, Phone, Mail, BookOpen, Users, Star, ChevronRight, Menu } from 'lucide-react';

const StreamSphereHelpPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('account');

  const helpCategories = [
    { id: 'account', name: 'Account', icon: <Users className="h-5 w-5" /> },
    { id: 'content', name: 'Content', icon: <BookOpen className="h-5 w-5" /> },
    { id: 'technical', name: 'Technical', icon: <HelpCircle className="h-5 w-5" /> },
    { id: 'policy', name: 'Policy', icon: <Star className="h-5 w-5" /> },
  ];

  const faqs = [
    {
      question: 'How do I create a channel?',
      answer: 'To create a channel, sign in to your StreamSphere account, click on your profile picture, and select "Create a channel". Follow the prompts to set up your channel name and customize your channel page.',
      category: 'account'
    },
    {
      question: 'How can I monetize my content?',
      answer: 'Content creators can monetize their videos through the StreamSphere Partner Program. You need to meet certain requirements like having 1,000 subscribers and 4,000 watch hours in the past 12 months.',
      category: 'content'
    },
    {
      question: 'Why is my video not uploading?',
      answer: 'Video upload issues can occur due to file size limits, unsupported formats, or internet connectivity problems. Try uploading a smaller file or checking your internet connection.',
      category: 'technical'
    },
    {
      question: 'What are the community guidelines?',
      answer: 'StreamSphere has community guidelines that prohibit harmful or inappropriate content. These include policies against hate speech, harassment, and dangerous content.',
      category: 'policy'
    },
    {
      question: 'How do I report a video?',
      answer: 'To report a video, click the three dots below the video player and select "Report". Choose the reason for reporting and submit your report.',
      category: 'content'
    },
    {
      question: 'How can I recover my account?',
      answer: 'If you\'re having trouble accessing your account, use the account recovery form on the sign-in page. You\'ll need to provide your email address or phone number associated with the account.',
      category: 'account'
    },
  ];

  const filteredFaqs = searchQuery
    ? faqs.filter(faq => 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : faqs.filter(faq => faq.category === activeCategory);

  const contactOptions = [
    { name: 'Help Center', description: 'Browse articles and troubleshoot issues', icon: <BookOpen className="h-6 w-6" />, color: 'text-blue-500' },
    { name: 'Send Feedback', description: 'Share your ideas and suggestions', icon: <MessageCircle className="h-6 w-6" />, color: 'text-green-500' },
    { name: 'Contact Support', description: 'Get help from our support team', icon: <Mail className="h-6 w-6" />, color: 'text-purple-500' },
    { name: 'Community Forum', description: 'Connect with other users', icon: <Users className="h-6 w-6" />, color: 'text-yellow-500' },
  ];

  return (
    <div className="min-h-screen bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Help & Support</h1>
          <p className="text-gray-400">Find answers to your questions or contact our support team</p>
        </header>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for help..."
              className="w-full bg-gray-800 text-white rounded-full pl-10 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Category Tabs */}
        {!searchQuery && (
          <div className="flex space-x-1 mb-8 overflow-x-auto pb-2">
            {helpCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center px-4 py-2 rounded-full whitespace-nowrap ${
                  activeCategory === category.id
                    ? 'bg-red-600 text-white'
                    : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                }`}
              >
                {category.icon}
                <span className="ml-2">{category.name}</span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {!searchQuery ? (
              <>
                <h2 className="text-xl font-bold text-white mb-4">Frequently Asked Questions</h2>
                <div className="space-y-4">
                  {filteredFaqs.map((faq, index) => (
                    <div key={index} className="bg-gray-800 rounded-lg p-4">
                      <h3 className="font-semibold text-white">{faq.question}</h3>
                      <p className="text-gray-400 mt-2">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h2 className="text-xl font-bold text-white mb-4">Search Results</h2>
                <div className="space-y-4">
                  {filteredFaqs.length > 0 ? (
                    filteredFaqs.map((faq, index) => (
                      <div key={index} className="bg-gray-800 rounded-lg p-4">
                        <h3 className="font-semibold text-white">{faq.question}</h3>
                        <p className="text-gray-400 mt-2">{faq.answer}</p>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <HelpCircle className="h-12 w-12 text-gray-600 mx-auto mb-4" />
                      <p className="text-gray-400">No results found. Try different keywords.</p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Sidebar */}
          <div>
            <div className="bg-gray-800 rounded-lg p-6 mb-6">
              <h2 className="text-lg font-bold text-white mb-4">Contact Support</h2>
              <div className="space-y-4">
                {contactOptions.map((option, index) => (
                  <div key={index} className="flex items-start p-3 hover:bg-gray-750 rounded-lg cursor-pointer transition-colors">
                    <div className={`${option.color} mr-3`}>
                      {option.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-white">{option.name}</h3>
                      <p className="text-gray-400 text-sm">{option.description}</p>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-500" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gray-800 rounded-lg p-6">
              <h2 className="text-lg font-bold text-white mb-4">Quick Links</h2>
              <ul className="space-y-3">
                <li>
                  <a href="#" className="text-red-500 hover:text-red-400 flex items-center">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="text-red-500 hover:text-red-400 flex items-center">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-red-500 hover:text-red-400 flex items-center">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Community Guidelines
                  </a>
                </li>
                <li>
                  <a href="#" className="text-red-500 hover:text-red-400 flex items-center">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Copyright Center
                  </a>
                </li>
                <li>
                  <a href="#" className="text-red-500 hover:text-red-400 flex items-center">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Safety Center
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereHelpPage;