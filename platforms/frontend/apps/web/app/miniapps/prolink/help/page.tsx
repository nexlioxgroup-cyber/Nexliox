'use client';

import React, { useState } from 'react';
import { Search, HelpCircle, MessageCircle, Phone, Mail, FileText, ChevronRight, Star } from 'lucide-react';

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

interface SupportCategory {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const HelpSupport = () => {
  const [activeCategory, setActiveCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');

  const categories: SupportCategory[] = [
    {
      id: 1,
      title: 'General',
      description: 'Account setup, navigation, and basic features',
      icon: <HelpCircle className="h-6 w-6 text-blue-500" />
    },
    {
      id: 2,
      title: 'Account & Privacy',
      description: 'Profile settings, privacy controls, and security',
      icon: <FileText className="h-6 w-6 text-green-500" />
    },
    {
      id: 3,
      title: 'Messages',
      description: 'Messaging features and troubleshooting',
      icon: <MessageCircle className="h-6 w-6 text-purple-500" />
    },
    {
      id: 4,
      title: 'Payments',
      description: 'Billing, subscriptions, and payment issues',
      icon: <FileText className="h-6 w-6 text-yellow-500" />
    }
  ];

  const faqs: FAQ[] = [
    {
      id: 1,
      question: 'How do I update my profile information?',
      answer: 'Go to your profile page, click on the "Edit Profile" button, and update your information. Changes will be saved automatically.'
    },
    {
      id: 2,
      question: 'How can I change my privacy settings?',
      answer: 'Navigate to Settings > Privacy & Security. Here you can control who can see your profile, posts, and contact information.'
    },
    {
      id: 3,
      question: 'How do I report inappropriate content?',
      answer: 'Click on the three dots menu next to the content and select "Report". Follow the prompts to submit your report.'
    },
    {
      id: 4,
      question: 'How do I connect with other professionals?',
      answer: 'Use the search function to find people in your industry, or join groups related to your field. You can send connection requests directly.'
    },
    {
      id: 5,
      question: 'How do I manage my notifications?',
      answer: 'Go to Settings > Notifications to customize which notifications you receive and how you receive them.'
    }
  ];

  const filteredFAQs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Help & Support</h1>
          <p className="text-gray-600">Find answers to common questions or contact our support team</p>
        </div>

        <div className="mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3.5 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for help..."
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold mb-4">Categories</h2>
              <div className="space-y-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    className={`w-full flex items-center p-3 rounded-lg text-left ${
                      activeCategory === category.title.toLowerCase()
                        ? 'bg-blue-50 border border-blue-200'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setActiveCategory(category.title.toLowerCase())}
                  >
                    <div className="mr-3">{category.icon}</div>
                    <div className="flex-1">
                      <div className="font-medium">{category.title}</div>
                      <div className="text-sm text-gray-500">{category.description}</div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
              <h2 className="text-lg font-semibold mb-4">Contact Support</h2>
              <div className="space-y-4">
                <button className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 border border-gray-200">
                  <MessageCircle className="h-5 w-5 text-blue-500 mr-3" />
                  <span>Live Chat</span>
                </button>
                <button className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 border border-gray-200">
                  <Mail className="h-5 w-5 text-blue-500 mr-3" />
                  <span>Email Support</span>
                </button>
                <button className="w-full flex items-center p-3 rounded-lg hover:bg-gray-50 border border-gray-200">
                  <Phone className="h-5 w-5 text-blue-500 mr-3" />
                  <span>Phone Support</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-semibold">Frequently Asked Questions</h2>
                <div className="flex items-center text-yellow-500">
                  <Star className="h-5 w-5 fill-current" />
                  <Star className="h-5 w-5 fill-current" />
                  <Star className="h-5 w-5 fill-current" />
                  <Star className="h-5 w-5 fill-current" />
                  <Star className="h-5 w-5 fill-current" />
                  <span className="ml-2 text-sm text-gray-600">4.8/5 (1200+ reviews)</span>
                </div>
              </div>

              <div className="space-y-4">
                {filteredFAQs.length > 0 ? (
                  filteredFAQs.map((faq) => (
                    <div key={faq.id} className="border-b border-gray-200 pb-4 last:border-0">
                      <h3 className="font-medium text-gray-900">{faq.question}</h3>
                      <p className="text-gray-600 mt-2">{faq.answer}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No FAQs match your search. Try different keywords.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mt-6">
              <h2 className="text-lg font-semibold mb-4">Still need help?</h2>
              <p className="text-gray-600 mb-6">
                If you can't find what you're looking for, our support team is here to help you 24/7.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button className="flex-1 flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <MessageCircle className="h-5 w-5 mr-2" />
                  Start Live Chat
                </button>
                <button className="flex-1 flex items-center justify-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                  <Mail className="h-5 w-5 mr-2" />
                  Send Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSupport;