'use client';

import React, { useState } from 'react';
import { Target, Users, BarChart3, Calendar, Clock, DollarSign, TrendingUp, Plus, Edit, Trash2, Eye, CheckCircle, AlertCircle, Mail, MessageCircle, Share2 } from 'lucide-react';

// Mock data for campaigns
const mockCampaigns = [
  {
    id: 1,
    name: 'Q1 Tech Job Campaign',
    type: 'job_promotion',
    status: 'active',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    budget: 5000,
    spent: 2450,
    impressions: 124500,
    clicks: 3240,
    conversions: 156,
    targetAudience: 'Software Engineers'
  },
  {
    id: 2,
    name: 'Industry Networking',
    type: 'networking',
    status: 'scheduled',
    startDate: '2024-02-15',
    endDate: '2024-04-15',
    budget: 3000,
    spent: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    targetAudience: 'Tech Professionals'
  },
  {
    id: 3,
    name: 'Career Development Webinar',
    type: 'webinar',
    status: 'draft',
    startDate: null,
    endDate: null,
    budget: 1500,
    spent: 0,
    impressions: 0,
    clicks: 0,
    conversions: 0,
    targetAudience: 'Mid-level Professionals'
  }
];

const CampaignCreationPage = () => {
  const [campaigns, setCampaigns] = useState(mockCampaigns);
  const [activeTab, setActiveTab] = useState('create');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newCampaign, setNewCampaign] = useState({
    name: '',
    type: 'job_promotion',
    startDate: '',
    endDate: '',
    budget: 1000,
    targetAudience: '',
    description: ''
  });

  const handleDelete = (id: number) => {
    setCampaigns(campaigns.filter(campaign => campaign.id !== id));
  };

  const handleCreateCampaign = () => {
    if (newCampaign.name.trim() === '') return;
    
    const campaign = {
      id: campaigns.length + 1,
      ...newCampaign,
      status: 'draft',
      spent: 0,
      impressions: 0,
      clicks: 0,
      conversions: 0
    };
    
    setCampaigns([...campaigns, campaign]);
    setNewCampaign({
      name: '',
      type: 'job_promotion',
      startDate: '',
      endDate: '',
      budget: 1000,
      targetAudience: '',
      description: ''
    });
    setShowCreateForm(false);
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCampaignTypeIcon = (type: string) => {
    switch(type) {
      case 'job_promotion': return <Target className="h-4 w-4" />;
      case 'networking': return <Users className="h-4 w-4" />;
      case 'webinar': return <BarChart3 className="h-4 w-4" />;
      case 'content': return <Mail className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const renderCampaignsList = () => (
    <div className="space-y-4">
      {campaigns.map((campaign) => (
        <div key={campaign.id} className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">{campaign.name}</h3>
                <div className="flex items-center space-x-2">
                  <div className="p-1 rounded bg-gray-100">
                    {getCampaignTypeIcon(campaign.type)}
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                    {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                  </span>
                </div>
              </div>
              
              <p className="text-gray-600 mt-2">Target: {campaign.targetAudience}</p>
              
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center text-sm text-gray-600">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Budget: ${campaign.budget}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Spent: ${campaign.spent}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="h-4 w-4 mr-2" />
                  {campaign.startDate ? new Date(campaign.startDate).toLocaleDateString() : 'N/A'} - 
                  {campaign.endDate ? new Date(campaign.endDate).toLocaleDateString() : 'N/A'}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  {campaign.conversions} conversions
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between">
                  <div>
                    <div className="text-sm text-gray-600">Impressions</div>
                    <div className="text-lg font-semibold">{campaign.impressions.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Clicks</div>
                    <div className="text-lg font-semibold">{campaign.clicks.toLocaleString()}</div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">CTR</div>
                    <div className="text-lg font-semibold">
                      {campaign.impressions > 0 ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) + '%' : '0%'}
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600">Conversion Rate</div>
                    <div className="text-lg font-semibold">
                      {campaign.clicks > 0 ? ((campaign.conversions / campaign.clicks) * 100).toFixed(2) + '%' : '0%'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="ml-4 flex flex-col space-y-2">
              <button className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded">
                <Eye className="h-4 w-4" />
              </button>
              <button className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded">
                <Edit className="h-4 w-4" />
              </button>
              <button 
                onClick={() => handleDelete(campaign.id)}
                className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderCreateForm = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Campaign</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Name</label>
          <input
            type="text"
            value={newCampaign.name}
            onChange={(e) => setNewCampaign({...newCampaign, name: e.target.value})}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter campaign name"
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Campaign Type</label>
            <select
              value={newCampaign.type}
              onChange={(e) => setNewCampaign({...newCampaign, type: e.target.value})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            >
              <option value="job_promotion">Job Promotion</option>
              <option value="networking">Networking Event</option>
              <option value="webinar">Webinar Promotion</option>
              <option value="content">Content Marketing</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Budget ($)</label>
            <input
              type="number"
              value={newCampaign.budget}
              onChange={(e) => setNewCampaign({...newCampaign, budget: parseInt(e.target.value) || 0})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
              placeholder="Enter budget"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input
              type="date"
              value={newCampaign.startDate}
              onChange={(e) => setNewCampaign({...newCampaign, startDate: e.target.value})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <input
              type="date"
              value={newCampaign.endDate}
              onChange={(e) => setNewCampaign({...newCampaign, endDate: e.target.value})}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
          <input
            type="text"
            value={newCampaign.targetAudience}
            onChange={(e) => setNewCampaign({...newCampaign, targetAudience: e.target.value})}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Describe your target audience"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={newCampaign.description}
            onChange={(e) => setNewCampaign({...newCampaign, description: e.target.value})}
            rows={4}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Describe your campaign goals and strategy..."
          ></textarea>
        </div>
        
        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => setShowCreateForm(false)}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button 
            onClick={handleCreateCampaign}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md"
          >
            Create Campaign
          </button>
        </div>
      </div>
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Target className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Campaigns</p>
              <p className="text-2xl font-bold text-gray-900">{campaigns.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Conversions</p>
              <p className="text-2xl font-bold text-gray-900">
                {campaigns.reduce((sum, camp) => sum + camp.conversions, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <DollarSign className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Spent</p>
              <p className="text-2xl font-bold text-gray-900">
                ${campaigns.reduce((sum, camp) => sum + camp.spent, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. CTR</p>
              <p className="text-2xl font-bold text-gray-900">
                {campaigns.length > 0 
                  ? ((campaigns.reduce((sum, camp) => sum + (camp.impressions > 0 ? (camp.clicks / camp.impressions) : 0), 0) / campaigns.length) * 100).toFixed(2) + '%' 
                  : '0%'}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Campaign Performance</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Impressions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clicks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conversions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CTR</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{campaign.name}</div>
                    <div className="text-sm text-gray-500">{campaign.type.replace('_', ' ')}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.impressions.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.clicks.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.conversions}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {campaign.impressions > 0 
                      ? ((campaign.clicks / campaign.impressions) * 100).toFixed(2) + '%' 
                      : '0%'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    ${campaign.spent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
              <Target className="h-8 w-8 text-blue-500 mr-3" />
              Campaign Creation & Management
            </h1>
            <p className="text-gray-600">Create and manage professional marketing campaigns</p>
          </div>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Campaign
          </button>
        </div>
      </div>

      {!showCreateForm ? (
        <>
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('list')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'list'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Campaigns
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

          {activeTab === 'list' && renderCampaignsList()}
          {activeTab === 'analytics' && renderAnalytics()}
        </>
      ) : (
        renderCreateForm()
      )}
    </div>
  );
};

export default CampaignCreationPage;