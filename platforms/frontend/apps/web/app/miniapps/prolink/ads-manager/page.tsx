'use client';

import React, { useState } from 'react';
import { Plus, Search, Filter, BarChart3, Eye, DollarSign, TrendingUp, Calendar, MoreVertical } from 'lucide-react';

interface AdCampaign {
  id: number;
  name: string;
  status: 'active' | 'paused' | 'completed';
  budget: string;
  spent: string;
  impressions: string;
  clicks: string;
  ctr: string;
  cpc: string;
}

const AdsManager = () => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>([
    {
      id: 1,
      name: 'Q4 Product Launch',
      status: 'active',
      budget: '$5,000',
      spent: '$3,240',
      impressions: '42,890',
      clicks: '1,240',
      ctr: '2.9%',
      cpc: '$2.61'
    },
    {
      id: 2,
      name: 'Brand Awareness',
      status: 'paused',
      budget: '$3,000',
      spent: '$1,890',
      impressions: '28,450',
      clicks: '820',
      ctr: '2.6%',
      cpc: '$2.30'
    },
    {
      id: 3,
      name: 'Industry Event Promotion',
      status: 'active',
      budget: '$2,500',
      spent: '$1,650',
      impressions: '21,780',
      clicks: '680',
      ctr: '3.1%',
      cpc: '$2.43'
    },
    {
      id: 4,
      name: 'Seasonal Campaign',
      status: 'completed',
      budget: '$4,000',
      spent: '$4,000',
      impressions: '56,230',
      clicks: '1,980',
      ctr: '3.5%',
      cpc: '$2.02'
    }
  ]);

  const [activeTab, setActiveTab] = useState('campaigns');

  const toggleCampaignStatus = (id: number) => {
    setCampaigns(campaigns.map(campaign => 
      campaign.id === id 
        ? { 
            ...campaign, 
            status: campaign.status === 'active' ? 'paused' : 'active' 
          } 
        : campaign
    ));
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Ads Manager</h1>
        <p className="text-gray-600">Create, manage, and analyze your advertising campaigns</p>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <div className="flex space-x-4">
          <button 
            className={`px-4 py-2 rounded-lg ${activeTab === 'campaigns' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setActiveTab('campaigns')}
          >
            Campaigns
          </button>
          <button 
            className={`px-4 py-2 rounded-lg ${activeTab === 'creatives' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setActiveTab('creatives')}
          >
            Creatives
          </button>
          <button 
            className={`px-4 py-2 rounded-lg ${activeTab === 'billing' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setActiveTab('billing')}
          >
            Billing
          </button>
        </div>
        <button className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">
          <Plus className="h-4 w-4 mr-2" />
          Create Campaign
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <div className="flex space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search campaigns..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Campaign</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Spent</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Impressions</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Clicks</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CTR</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">CPC</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{campaign.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                      campaign.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : campaign.status === 'paused' 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-gray-100 text-gray-800'
                    }`}>
                      {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.budget}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.spent}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.impressions}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.clicks}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.ctr}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{campaign.cpc}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => toggleCampaignStatus(campaign.id)}
                        className={`px-3 py-1 rounded ${
                          campaign.status === 'active' 
                            ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' 
                            : 'bg-green-100 text-green-800 hover:bg-green-200'
                        }`}
                      >
                        {campaign.status === 'active' ? 'Pause' : 'Activate'}
                      </button>
                      <button className="p-1 rounded hover:bg-gray-100">
                        <MoreVertical className="h-4 w-4 text-gray-500" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <BarChart3 className="h-6 w-6 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-gray-500 text-sm">Total Campaigns</p>
              <h3 className="text-2xl font-bold">{campaigns.length}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-500" />
            </div>
            <div className="ml-4">
              <p className="text-gray-500 text-sm">Total Spent</p>
              <h3 className="text-2xl font-bold">
                ${campaigns.reduce((sum, camp) => sum + parseFloat(camp.spent.replace(/[^0-9.-]+/g,"")), 0).toFixed(0)}
              </h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <Eye className="h-6 w-6 text-purple-500" />
            </div>
            <div className="ml-4">
              <p className="text-gray-500 text-sm">Total Impressions</p>
              <h3 className="text-2xl font-bold">
                {campaigns.reduce((sum, camp) => 
                  sum + parseInt(camp.impressions.replace(/,/g, '')), 0
                ).toLocaleString()}
              </h3>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdsManager;