'use client';

import React, { useState } from 'react';
import { 
  HelpCircle, 
  Search, 
  BookOpen, 
  MessageCircle, 
  Phone, 
  Mail, 
  FileText, 
  Users,
  Star,
  ChevronRight,
  Filter,
  ExternalLink
} from 'lucide-react';

type HelpCategory = {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  articlesCount: number;
};

type HelpArticle = {
  id: string;
  title: string;
  description: string;
  category: string;
  views: number;
  rating: number;
};

type SupportTicket = {
  id: string;
  subject: string;
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  date: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
};

const HelpCenterPage = () => {
  const [activeTab, setActiveTab] = useState<'articles' | 'contact' | 'tickets'>('articles');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories: HelpCategory[] = [
    {
      id: 'account',
      title: 'Account Settings',
      description: 'Manage your profile, privacy, and security settings',
      icon: <Users className="h-6 w-6" />,
      articlesCount: 12
    },
    {
      id: 'content',
      title: 'Content & Posts',
      description: 'Upload, edit, and manage your photos and videos',
      icon: <FileText className="h-6 w-6" />,
      articlesCount: 8
    },
    {
      id: 'shopping',
      title: 'Shopping & Payments',
      description: 'Store, orders, and payment methods',
      icon: <BookOpen className="h-6 w-6" />,
      articlesCount: 6
    },
    {
      id: 'privacy',
      title: 'Privacy & Safety',
      description: 'Control your privacy and report issues',
      icon: <HelpCircle className="h-6 w-6" />,
      articlesCount: 10
    },
    {
      id: 'troubleshooting',
      title: 'Troubleshooting',
      description: 'Fix common issues and problems',
      icon: <Phone className="h-6 w-6" />,
      articlesCount: 15
    }
  ];

  const articles: HelpArticle[] = [
    {
      id: '1',
      title: 'How to change your profile picture',
      description: 'Learn how to update your profile photo and customize your profile',
      category: 'account',
      views: 1250,
      rating: 4.8
    },
    {
      id: '2',
      title: 'Setting up two-factor authentication',
      description: 'Secure your account with two-factor authentication',
      category: 'account',
      views: 890,
      rating: 4.6
    },
    {
      id: '3',
      title: 'How to upload photos and videos',
      description: 'Step-by-step guide to sharing content on Pixora',
      category: 'content',
      views: 2100,
      rating: 4.9
    },
    {
      id: '4',
      title: 'Managing your shopping cart',
      description: 'Learn how to add items to your cart and complete purchases',
      category: 'shopping',
      views: 750,
      rating: 4.5
    },
    {
      id: '5',
      title: 'Reporting inappropriate content',
      description: 'How to report content that violates our community guidelines',
      category: 'privacy',
      views: 1320,
      rating: 4.7
    },
    {
      id: '6',
      title: 'Troubleshooting app issues',
      description: 'Common fixes for app crashes and performance issues',
      category: 'troubleshooting',
      views: 1800,
      rating: 4.4
    }
  ];

  const tickets: SupportTicket[] = [
    {
      id: 'TKT-001',
      subject: 'Account login issues',
      status: 'resolved',
      date: '2024-01-15',
      priority: 'high'
    },
    {
      id: 'TKT-002',
      subject: 'Payment not processing',
      status: 'in-progress',
      date: '2024-01-14',
      priority: 'urgent'
    },
    {
      id: 'TKT-003',
      subject: 'App crashing on startup',
      status: 'open',
      date: '2024-01-13',
      priority: 'medium'
    },
    {
      id: 'TKT-004',
      subject: 'Photo upload problem',
      status: 'closed',
      date: '2024-01-12',
      priority: 'low'
    }
  ];

  const filteredArticles = articles.filter(article => {
    const matchesSearch = article.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          article.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleCreateTicket = () => {
    alert('Creating a new support ticket');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <HelpCircle className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Help Center</h1>
              <p className="text-gray-600 mt-2">
                Find answers to your questions or get support
              </p>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="relative">
            <input
              type="text"
              placeholder="Search for help articles, guides, and more..."
              className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <Search className="absolute left-4 top-3.5 h-5 w-5 text-gray-400" />
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'articles'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('articles')}
          >
            Help Articles
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'contact'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('contact')}
          >
            Contact Support
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'tickets'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('tickets')}
          >
            My Tickets
          </button>
        </div>

        {activeTab === 'articles' ? (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Categories Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Categories</h2>
                <div className="space-y-2">
                  <button
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left ${
                      selectedCategory === 'all'
                        ? 'bg-pink-50 text-pink-700'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedCategory('all')}
                  >
                    <span>All Categories</span>
                    <span className="text-sm text-gray-500">{articles.length}</span>
                  </button>
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left ${
                        selectedCategory === category.id
                          ? 'bg-pink-50 text-pink-700'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedCategory(category.id)}
                    >
                      <span>{category.title}</span>
                      <span className="text-sm text-gray-500">{category.articlesCount}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Articles List */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {selectedCategory === 'all' ? 'All Articles' : categories.find(c => c.id === selectedCategory)?.title}
                </h2>
                
                <div className="space-y-4">
                  {filteredArticles.map((article) => (
                    <div key={article.id} className="border-b border-gray-200 pb-4 last:border-b-0 last:pb-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium text-gray-900 hover:text-pink-600 cursor-pointer">
                            {article.title}
                          </h3>
                          <p className="text-gray-600 mt-1 text-sm">
                            {article.description}
                          </p>
                          <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                            <span>{article.views} views</span>
                            <div className="flex items-center">
                              <Star className="h-3 w-3 text-yellow-400 mr-1" />
                              <span>{article.rating}</span>
                            </div>
                          </div>
                        </div>
                        <button className="p-1 text-gray-400 hover:text-gray-600">
                          <ChevronRight className="h-5 w-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {filteredArticles.length === 0 && (
                  <div className="text-center py-8">
                    <HelpCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                    <h3 className="text-sm font-medium text-gray-900">No articles found</h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {searchQuery
                        ? "No articles match your search criteria."
                        : "No articles in this category."}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'contact' ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="p-3 bg-blue-100 rounded-lg mb-4">
                <MessageCircle className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Live Chat</h3>
              <p className="text-gray-600 text-sm mb-4">
                Get instant help from our support team
              </p>
              <button className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium">
                Start Chat
              </button>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="p-3 bg-green-100 rounded-lg mb-4">
                <Mail className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Email Support</h3>
              <p className="text-gray-600 text-sm mb-4">
                Send us an email and we'll respond within 24 hours
              </p>
              <button className="w-full py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium">
                Send Email
              </button>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="p-3 bg-purple-100 rounded-lg mb-4">
                <Phone className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Phone Support</h3>
              <p className="text-gray-600 text-sm mb-4">
                Call our support team for immediate assistance
              </p>
              <button className="w-full py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 text-sm font-medium">
                Call Now
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Support Tickets</h2>
                <button
                  onClick={handleCreateTicket}
                  className="px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 text-sm font-medium"
                >
                  New Ticket
                </button>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ticket
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subject
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {tickets.map((ticket) => (
                      <tr key={ticket.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {ticket.id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {ticket.subject}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {ticket.date}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            ticket.status === 'open'
                              ? 'bg-yellow-100 text-yellow-800'
                              : ticket.status === 'in-progress'
                              ? 'bg-blue-100 text-blue-800'
                              : ticket.status === 'resolved'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {ticket.status.charAt(0).toUpperCase() + ticket.status.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            ticket.priority === 'low'
                              ? 'bg-gray-100 text-gray-800'
                              : ticket.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-800'
                              : ticket.priority === 'high'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {tickets.length === 0 && (
                <div className="text-center py-8">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <h3 className="text-sm font-medium text-gray-900">No tickets</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    You don't have any support tickets yet.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Popular Articles */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Popular Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {articles.slice(0, 3).map((article) => (
              <div key={article.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 cursor-pointer">
                <h3 className="font-medium text-gray-900">{article.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{article.description}</p>
                <div className="flex items-center mt-2">
                  <Star className="h-4 w-4 text-yellow-400 mr-1" />
                  <span className="text-xs text-gray-500">{article.rating} • {article.views} views</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpCenterPage;