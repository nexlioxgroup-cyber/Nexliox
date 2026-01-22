'use client';

import React, { useState } from 'react';
import { 
  Users, 
  Eye, 
  BarChart3, 
  Plus, 
  Edit, 
  Trash2, 
  Filter,
  Download,
  Copy,
  Share2,
  Calendar,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

type LeadForm = {
  id: string;
  title: string;
  description: string;
  status: 'active' | 'draft' | 'paused';
  leadsCount: number;
  conversionRate: number;
  lastUpdated: string;
  targetAudience: string;
};

const LeadGenFormsPage = () => {
  const [forms, setForms] = useState<LeadForm[]>([
    {
      id: '1',
      title: 'Premium Service Inquiry',
      description: 'Form for potential premium subscribers',
      status: 'active',
      leadsCount: 245,
      conversionRate: 12.5,
      lastUpdated: '2024-01-15',
      targetAudience: 'Business Professionals'
    },
    {
      id: '2',
      title: 'Demo Request Form',
      description: 'Request a product demo',
      status: 'active',
      leadsCount: 189,
      conversionRate: 8.2,
      lastUpdated: '2024-01-14',
      targetAudience: 'Tech Companies'
    },
    {
      id: '3',
      title: 'Newsletter Signup',
      description: 'Subscribe to industry insights',
      status: 'draft',
      leadsCount: 0,
      conversionRate: 0,
      lastUpdated: '2024-01-13',
      targetAudience: 'All Users'
    },
    {
      id: '4',
      title: 'Event Registration',
      description: 'Register for upcoming webinar',
      status: 'paused',
      leadsCount: 76,
      conversionRate: 15.7,
      lastUpdated: '2024-01-12',
      targetAudience: 'Marketing Professionals'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'draft' | 'paused'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredForms = forms.filter(form => {
    const matchesSearch = form.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          form.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = activeTab === 'all' || form.status === activeTab;
    return matchesSearch && matchesStatus;
  });

  const handleCreateForm = () => {
    // In a real app, this would open a form creation modal
    alert('Create new lead gen form');
  };

  const handleEditForm = (id: string) => {
    // In a real app, this would open the form editor
    alert(`Editing form with ID: ${id}`);
  };

  const handleDeleteForm = (id: string) => {
    if (window.confirm('Are you sure you want to delete this form?')) {
      setForms(forms.filter(form => form.id !== id));
    }
  };

  const handleDuplicateForm = (id: string) => {
    const formToDuplicate = forms.find(form => form.id === id);
    if (formToDuplicate) {
      const newForm = {
        ...formToDuplicate,
        id: `${Date.now()}`,
        title: `${formToDuplicate.title} (Copy)`,
        status: 'draft',
        leadsCount: 0,
        conversionRate: 0,
        lastUpdated: new Date().toISOString().split('T')[0]
      };
      setForms([...forms, newForm]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Lead Generation Forms</h1>
          <p className="text-gray-600 mt-2">
            Create and manage forms to capture leads and grow your professional network
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Forms</p>
                <p className="text-2xl font-semibold text-gray-900">{forms.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Forms</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {forms.filter(f => f.status === 'active').length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Leads</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {forms.reduce((sum, form) => sum + form.leadsCount, 0)}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <BarChart3 className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Conversion</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {forms.length > 0 
                    ? (forms.reduce((sum, form) => sum + form.conversionRate, 0) / forms.length).toFixed(1) + '%' 
                    : '0%'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search forms..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Filter className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex space-x-2">
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'all'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('all')}
                >
                  All
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'active'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('active')}
                >
                  Active
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'draft'
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('draft')}
                >
                  Draft
                </button>
                <button
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    activeTab === 'paused'
                      ? 'bg-gray-100 text-gray-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                  onClick={() => setActiveTab('paused')}
                >
                  Paused
                </button>
              </div>
            </div>
            
            <button
              onClick={handleCreateForm}
              className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Form
            </button>
          </div>
        </div>

        {/* Forms List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Form
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Leads
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conversion
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Target Audience
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Last Updated
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredForms.map((form) => (
                  <tr key={form.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{form.title}</div>
                      <div className="text-sm text-gray-500 mt-1">{form.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          form.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : form.status === 'draft'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {form.status.charAt(0).toUpperCase() + form.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {form.leadsCount}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {form.conversionRate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {form.targetAudience}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {form.lastUpdated}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => handleEditForm(form.id)}
                          className="text-blue-600 hover:text-blue-900"
                          title="Edit"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDuplicateForm(form.id)}
                          className="text-gray-600 hover:text-gray-900"
                          title="Duplicate"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteForm(form.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          className="text-green-600 hover:text-green-900"
                          title="Share"
                        >
                          <Share2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {filteredForms.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No forms found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchQuery
                  ? "No forms match your search criteria."
                  : "Get started by creating a new lead generation form."}
              </p>
              <div className="mt-6">
                <button
                  onClick={handleCreateForm}
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Create Form
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Form Analytics */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Top Performing Forms</h3>
            <div className="space-y-4">
              {forms
                .sort((a, b) => b.conversionRate - a.conversionRate)
                .slice(0, 3)
                .map((form) => (
                  <div key={form.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{form.title}</p>
                      <p className="text-xs text-gray-500">{form.targetAudience}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{form.conversionRate}%</p>
                      <p className="text-xs text-gray-500">{form.leadsCount} leads</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Activity</h3>
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="p-2 bg-green-100 rounded-full mr-3">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Form "Premium Service Inquiry" reached 200 leads</p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-2 bg-blue-100 rounded-full mr-3">
                  <Edit className="h-4 w-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Updated "Demo Request Form" settings</p>
                  <p className="text-xs text-gray-500">Yesterday</p>
                </div>
              </div>
              <div className="flex items-start">
                <div className="p-2 bg-yellow-100 rounded-full mr-3">
                  <AlertCircle className="h-4 w-4 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Paused "Event Registration" form</p>
                  <p className="text-xs text-gray-500">3 days ago</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadGenFormsPage;