'use client';

import React, { useState } from 'react';
import { HelpCircle, Search, MessageCircle, FileText, Users, Shield, Star, ChevronRight, Mail, Phone, Globe } from 'lucide-react';

const HelpPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data for help sections
  const helpSections = [
    {
      id: 1,
      title: 'Getting Started',
      description: 'Learn the basics of using Questora',
      icon: FileText,
      items: [
        { id: 1, title: 'How to ask a question', category: 'Asking' },
        { id: 2, title: 'How to answer questions', category: 'Answering' },
        { id: 3, title: 'How to follow topics', category: 'Following' },
      ]
    },
    {
      id: 2,
      title: 'Account & Privacy',
      description: 'Manage your account and privacy settings',
      icon: Shield,
      items: [
        { id: 4, title: 'Account security', category: 'Security' },
        { id: 5, title: 'Privacy settings', category: 'Privacy' },
        { id: 6, title: 'Data export', category: 'Privacy' },
      ]
    },
    {
      id: 3,
      title: 'Content & Moderation',
      description: 'Guidelines and policies',
      icon: MessageCircle,
      items: [
        { id: 7, title: 'Content policies', category: 'Policies' },
        { id: 8, title: 'Reporting content', category: 'Moderation' },
        { id: 9, title: 'Appeals process', category: 'Moderation' },
      ]
    },
    {
      id: 4,
      title: 'Spaces & Communities',
      description: 'Managing and participating in spaces',
      icon: Users,
      items: [
        { id: 10, title: 'Creating a space', category: 'Spaces' },
        { id: 11, title: 'Managing space members', category: 'Spaces' },
        { id: 12, title: 'Space guidelines', category: 'Spaces' },
      ]
    },
  ];

  // Mock data for popular articles
  const popularArticles = [
    { id: 1, title: 'How to write a great question', views: '12.5k views' },
    { id: 2, title: 'Tips for writing high-quality answers', views: '9.8k views' },
    { id: 3, title: 'Understanding upvotes and downvotes', views: '7.2k views' },
    { id: 4, title: 'How to use anonymous posting', views: '5.4k views' },
    { id: 5, title: 'Top Writer program guidelines', views: '4.1k views' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Help Center</h1>
        <p className="text-gray-600">How can we help you today?</p>
      </div>

      {/* Search Bar */}
      <div className="mb-8">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for help topics, articles, and guides..."
            className="w-full bg-gray-100 text-gray-900 rounded-full py-3 px-4 pl-12 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
        </div>
      </div>

      {/* Popular Articles */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">Popular Articles</h2>
          <button className="flex items-center text-blue-600 hover:text-blue-800">
            <span>View all</span>
            <ChevronRight className="h-4 w-4 ml-1" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {popularArticles.map(article => (
            <div 
              key={article.id} 
              className="bg-white border border-gray-300 rounded-lg p-4 hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">{article.title}</h3>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500 mt-1">{article.views}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Help Categories */}
      <div className="mb-12">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Browse Help Topics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {helpSections.map(section => {
            const IconComponent = section.icon;
            return (
              <div key={section.id} className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                <div className="p-5">
                  <div className="flex items-center mb-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <IconComponent className="h-6 w-6 text-blue-600" />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 ml-3">{section.title}</h3>
                  </div>
                  <p className="text-gray-600 text-sm mb-4">{section.description}</p>
                  <div className="space-y-2">
                    {section.items.map(item => (
                      <div key={item.id} className="flex items-center justify-between">
                        <span className="text-blue-600 hover:text-blue-800 text-sm">{item.title}</span>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Support */}
      <div className="bg-white border border-gray-300 rounded-lg p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Support</h2>
        <p className="text-gray-600 mb-6">Can't find what you're looking for? Get in touch with our support team.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="flex flex-col items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Mail className="h-8 w-8 text-blue-600 mb-2" />
            <span className="font-medium text-gray-900">Email</span>
            <span className="text-sm text-gray-500">support@questora.com</span>
          </button>
          
          <button className="flex flex-col items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <MessageCircle className="h-8 w-8 text-blue-600 mb-2" />
            <span className="font-medium text-gray-900">Chat</span>
            <span className="text-sm text-gray-500">Live support</span>
          </button>
          
          <button className="flex flex-col items-center justify-center p-4 border border-gray-300 rounded-lg hover:bg-gray-50">
            <Globe className="h-8 w-8 text-blue-600 mb-2" />
            <span className="font-medium text-gray-900">FAQ</span>
            <span className="text-sm text-gray-500">Frequently asked questions</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;