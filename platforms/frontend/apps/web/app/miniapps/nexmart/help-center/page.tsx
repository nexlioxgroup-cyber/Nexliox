'use client';

import React, { useState } from 'react';
import { 
  Search, 
  HelpCircle, 
  BookOpen, 
  MessageSquare, 
  Phone, 
  Mail, 
  Clock, 
  Users,
  ChevronRight,
  Star,
  AlertTriangle,
  Package,
  CreditCard,
  User,
  Shield,
  Globe
} from 'lucide-react';

const HelpCenterPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const helpCategories = [
    {
      id: 'account',
      title: 'Account & Profile',
      icon: <User className="h-6 w-6 text-blue-600" />,
      description: 'Manage your account, profile, and personal information',
      articles: 12
    },
    {
      id: 'orders',
      title: 'Orders & Returns',
      icon: <Package className="h-6 w-6 text-green-600" />,
      description: 'Track orders, returns, and refunds',
      articles: 18
    },
    {
      id: 'payment',
      title: 'Payment & Billing',
      icon: <CreditCard className="h-6 w-6 text-purple-600" />,
      description: 'Payment methods, billing issues, and subscriptions',
      articles: 15
    },
    {
      id: 'shipping',
      title: 'Shipping & Delivery',
      icon: <Package className="h-6 w-6 text-yellow-600" />,
      description: 'Delivery options, tracking, and shipping information',
      articles: 10
    },
    {
      id: 'security',
      title: 'Security & Privacy',
      icon: <Shield className="h-6 w-6 text-red-600" />,
      description: 'Account security, privacy settings, and data protection',
      articles: 8
    },
    {
      id: 'technical',
      title: 'Technical Support',
      icon: <Globe className="h-6 w-6 text-indigo-600" />,
      description: 'Website issues, app problems, and technical difficulties',
      articles: 14
    }
  ];

  const popularTopics = [
    { id: 1, title: 'How to change your password', category: 'Account & Profile' },
    { id: 2, title: 'Track your order', category: 'Orders & Returns' },
    { id: 3, title: 'Update payment method', category: 'Payment & Billing' },
    { id: 4, title: 'Return policy and process', category: 'Orders & Returns' },
    { id: 5, title: 'Shipping options and fees', category: 'Shipping & Delivery' },
    { id: 6, title: 'Two-factor authentication', category: 'Security & Privacy' }
  ];

  const supportOptions = [
    {
      id: 'chat',
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      icon: <MessageSquare className="h-6 w-6 text-blue-600" />,
      waitTime: 'Under 1 minute',
      availability: '24/7'
    },
    {
      id: 'call',
      title: 'Call Support',
      description: 'Speak directly with a support representative',
      icon: <Phone className="h-6 w-6 text-green-600" />,
      waitTime: 'Under 2 minutes',
      availability: '24/7'
    },
    {
      id: 'email',
      title: 'Email Support',
      description: 'Send us a message and we\'ll respond within 24 hours',
      icon: <Mail className="h-6 w-6 text-purple-600" />,
      waitTime: 'Within 24 hours',
      availability: '24/7'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Help Center</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Find answers to your questions or get help from our support team
            </p>
          </div>
          
          {/* Search Bar */}
          <div className="mt-8 max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for help topics..."
                className="w-full border border-gray-300 rounded-lg pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Popular Topics */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Popular Topics</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {popularTopics.map((topic) => (
                  <div 
                    key={topic.id} 
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium text-gray-900">{topic.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{topic.category}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Help Categories */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Help Categories</h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {helpCategories.map((category) => (
                  <div 
                    key={category.id} 
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md cursor-pointer transition-shadow"
                  >
                    <div className="flex items-start">
                      <div className="mr-4 mt-1">
                        {category.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-900 text-lg mb-2">{category.title}</h3>
                        <p className="text-gray-600 mb-3">{category.description}</p>
                        <div className="flex items-center text-sm text-gray-500">
                          <BookOpen className="h-4 w-4 mr-1" />
                          <span>{category.articles} articles</span>
                        </div>
                      </div>
                      <ChevronRight className="h-5 w-5 text-gray-400 mt-1" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div>
            {/* Contact Support */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Contact Support</h2>
              
              <div className="space-y-4">
                {supportOptions.map((option) => (
                  <div 
                    key={option.id} 
                    className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-start">
                      <div className="mr-4 mt-1">
                        {option.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{option.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                        <div className="flex items-center mt-2 text-xs text-gray-500">
                          <Clock className="h-3 w-3 mr-1" />
                          <span>Wait time: {option.waitTime}</span>
                        </div>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <span>Available: {option.availability}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Quick Links</h2>
              
              <div className="space-y-3">
                {[
                  { title: 'Return Policy', icon: <Package className="h-4 w-4" /> },
                  { title: 'Shipping Information', icon: <Package className="h-4 w-4" /> },
                  { title: 'Privacy Policy', icon: <Shield className="h-4 w-4" /> },
                  { title: 'Terms of Service', icon: <BookOpen className="h-4 w-4" /> },
                  { title: 'FAQ', icon: <HelpCircle className="h-4 w-4" /> }
                ].map((link, index) => (
                  <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                    <div className="flex items-center">
                      <div className="mr-3 text-gray-500">
                        {link.icon}
                      </div>
                      <span className="text-gray-700">{link.title}</span>
                    </div>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Support Stats */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Support Stats</h2>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Average Response Time</span>
                  <span className="font-medium">Under 5 minutes</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Customer Satisfaction</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <Star className="h-4 w-4 text-yellow-400 fill-current" />
                    <span className="ml-2">4.9/5</span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Available 24/7</span>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Additional Resources */}
        <div className="mt-12 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Additional Resources</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Knowledge Base</h3>
              <p className="text-gray-600 mb-4">Browse our comprehensive collection of help articles</p>
              <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center">
                Explore <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Community Forum</h3>
              <p className="text-gray-600 mb-4">Connect with other customers and share experiences</p>
              <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center">
                Join <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
            
            <div className="border border-gray-200 rounded-lg p-6 text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Report an Issue</h3>
              <p className="text-gray-600 mb-4">Report problems with the platform or services</p>
              <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center">
                Report <ChevronRight className="h-4 w-4 ml-1" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpCenterPage;