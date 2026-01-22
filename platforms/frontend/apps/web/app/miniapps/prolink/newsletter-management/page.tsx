'use client';

import React, { useState } from 'react';
import { Mail, Plus, Edit, Eye, BarChart3, Users, Calendar, Clock, Trash2, Settings, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';

// Mock data for newsletter management
const mockNewsletters = [
  {
    id: 1,
    title: 'Weekly Industry Insights',
    subject: 'Top Trends in Tech for This Week',
    status: 'published',
    subscribers: 12450,
    openRate: 42.3,
    clickRate: 12.1,
    sentDate: '2024-01-15',
    scheduled: false
  },
  {
    id: 2,
    title: 'Monthly Career Newsletter',
    subject: 'Job Market Update - January 2024',
    status: 'draft',
    subscribers: 0,
    openRate: 0,
    clickRate: 0,
    sentDate: null,
    scheduled: false
  },
  {
    id: 3,
    title: 'Networking Event Highlights',
    subject: 'Recap of December Networking Events',
    status: 'scheduled',
    subscribers: 0,
    openRate: 0,
    clickRate: 0,
    sentDate: '2024-01-20',
    scheduled: true
  },
  {
    id: 4,
    title: 'Professional Development Tips',
    subject: '5 Skills to Boost Your Career in 2024',
    status: 'sent',
    subscribers: 15672,
    openRate: 38.7,
    clickRate: 9.4,
    sentDate: '2024-01-08',
    scheduled: false
  }
];

const NewsletterManagementPage = () => {
  const [newsletters, setNewsletters] = useState(mockNewsletters);
  const [activeTab, setActiveTab] = useState('overview');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleDelete = (id: number) => {
    setNewsletters(newsletters.filter(newsletter => newsletter.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'published': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'sent': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Mail className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Newsletters</p>
              <p className="text-2xl font-bold text-gray-900">{newsletters.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Published</p>
              <p className="text-2xl font-bold text-gray-900">
                {newsletters.filter(n => n.status === 'published' || n.status === 'sent').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <Users className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Subscribers</p>
              <p className="text-2xl font-bold text-gray-900">
                {newsletters.reduce((sum, n) => sum + n.subscribers, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Open Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {((newsletters.reduce((sum, n) => sum + n.openRate, 0) / 
                  newsletters.filter(n => n.openRate > 0).length) || 0).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Newsletter List */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Your Newsletters</h2>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Newsletter
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscribers</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Open Rate</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sent Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {newsletters.map((newsletter) => (
                <tr key={newsletter.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{newsletter.title}</div>
                    <div className="text-sm text-gray-500">{newsletter.subject}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(newsletter.status)}`}>
                      {newsletter.status.charAt(0).toUpperCase() + newsletter.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {newsletter.subscribers.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {newsletter.openRate > 0 ? `${newsletter.openRate}%` : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {newsletter.sentDate ? (
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1 text-gray-400" />
                        {new Date(newsletter.sentDate).toLocaleDateString()}
                      </div>
                    ) : (
                      <span className="text-gray-400">Not sent</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-900">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-900">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(newsletter.id)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Newsletter Analytics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Open Rates by Newsletter</h3>
            {newsletters.filter(n => n.openRate > 0).map((newsletter, index) => (
              <div key={index} className="mb-3">
                <div className="flex justify-between text-sm mb-1">
                  <span>{newsletter.title}</span>
                  <span>{newsletter.openRate}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${newsletter.openRate}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-medium text-gray-900 mb-3">Performance Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Sent</span>
                <span className="font-medium">{newsletters.filter(n => n.status === 'sent').length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Total Subscribers Reached</span>
                <span className="font-medium">
                  {newsletters.reduce((sum, n) => sum + n.subscribers, 0).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Avg. Click Rate</span>
                <span className="font-medium">
                  {((newsletters.reduce((sum, n) => sum + n.clickRate, 0) / 
                    newsletters.filter(n => n.clickRate > 0).length) || 0).toFixed(2)}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Bounce Rate</span>
                <span className="font-medium">1.2%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCreateForm = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Newsletter</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Newsletter Title</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter newsletter title"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Subject Line</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter subject line"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
          <select className="w-full border border-gray-300 rounded-md px-3 py-2">
            <option>All Subscribers</option>
            <option>Industry Professionals</option>
            <option>Job Seekers</option>
            <option>Recent Sign-ups</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
          <textarea
            rows={6}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Write your newsletter content here..."
          ></textarea>
        </div>
        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => setShowCreateForm(false)}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md">
            Save Draft
          </button>
          <button className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md">
            Send Now
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Mail className="h-8 w-8 text-blue-500 mr-3" />
              Newsletter Management
            </h1>
            <p className="text-gray-600">Create, manage, and analyze your professional newsletters</p>
          </div>
        </div>
      </div>

      {!showCreateForm ? (
        <>
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'overview'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'analytics'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Analytics
            </button>
          </div>

          {activeTab === 'overview' ? renderOverview() : renderAnalytics()}
        </>
      ) : (
        renderCreateForm()
      )}
    </div>
  );
};

export default NewsletterManagementPage;