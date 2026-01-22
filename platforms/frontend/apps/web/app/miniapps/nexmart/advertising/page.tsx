'use client';

import { useState } from 'react';
import { BarChart3, DollarSign, TrendingUp, Users, ShoppingCart, Package, Plus, Edit, Trash2, Eye, Search, Filter, Calendar, BarChart2, Target, Star, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  type: 'sponsored-products' | 'sponsored-brands' | 'sponsored-display';
  status: 'active' | 'paused' | 'ended';
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  cpc: number;
  ctr: number;
  roas: number;
}

interface AdGroup {
  id: string;
  name: string;
  campaignId: string;
  status: 'active' | 'paused';
  targeting: string;
  products: number;
  impressions: number;
  clicks: number;
  conversions: number;
}

const AdvertisingConsole = () => {
  const [activeTab, setActiveTab] = useState('campaigns');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showNewCampaignModal, setShowNewCampaignModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  const campaigns: Campaign[] = [
    {
      id: 'CAM-001',
      name: 'Wireless Headphones Campaign',
      type: 'sponsored-products',
      status: 'active',
      startDate: '2023-10-01',
      endDate: '2023-12-31',
      budget: 5000,
      spent: 2345.67,
      impressions: 125000,
      clicks: 2450,
      conversions: 185,
      cpc: 0.96,
      ctr: 1.96,
      roas: 3.2
    },
    {
      id: 'CAM-002',
      name: 'Smart Watch Promotion',
      type: 'sponsored-brands',
      status: 'active',
      startDate: '2023-10-15',
      endDate: '2023-11-30',
      budget: 3000,
      spent: 1875.42,
      impressions: 89000,
      clicks: 1780,
      conversions: 120,
      cpc: 1.05,
      ctr: 2.0,
      roas: 2.8
    },
    {
      id: 'CAM-003',
      name: 'Home & Kitchen Collection',
      type: 'sponsored-display',
      status: 'paused',
      startDate: '2023-09-01',
      endDate: '2023-11-15',
      budget: 4000,
      spent: 3200.00,
      impressions: 210000,
      clicks: 3200,
      conversions: 210,
      cpc: 1.00,
      ctr: 1.52,
      roas: 2.5
    },
    {
      id: 'CAM-004',
      name: 'Electronics Bundle',
      type: 'sponsored-products',
      status: 'ended',
      startDate: '2023-08-01',
      endDate: '2023-09-30',
      budget: 6000,
      spent: 5999.99,
      impressions: 350000,
      clicks: 5600,
      conversions: 380,
      cpc: 1.07,
      ctr: 1.6,
      roas: 3.1
    }
  ];

  const adGroups: AdGroup[] = [
    {
      id: 'AG-001',
      name: 'Headphones - Premium',
      campaignId: 'CAM-001',
      status: 'active',
      targeting: 'Manual',
      products: 12,
      impressions: 75000,
      clicks: 1450,
      conversions: 110
    },
    {
      id: 'AG-002',
      name: 'Headphones - Budget',
      campaignId: 'CAM-001',
      status: 'active',
      targeting: 'Automatic',
      products: 8,
      impressions: 50000,
      clicks: 1000,
      conversions: 75
    },
    {
      id: 'AG-003',
      name: 'Smart Watch - New',
      campaignId: 'CAM-002',
      status: 'active',
      targeting: 'Manual',
      products: 5,
      impressions: 45000,
      clicks: 900,
      conversions: 60
    }
  ];

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || campaign.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const campaignStats = {
    totalCampaigns: campaigns.length,
    activeCampaigns: campaigns.filter(c => c.status === 'active').length,
    totalSpent: campaigns.reduce((sum, c) => sum + c.spent, 0),
    totalImpressions: campaigns.reduce((sum, c) => sum + c.impressions, 0),
    totalClicks: campaigns.reduce((sum, c) => sum + c.clicks, 0),
    totalConversions: campaigns.reduce((sum, c) => sum + c.conversions, 0)
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'sponsored-products': return 'bg-blue-100 text-blue-800';
      case 'sponsored-brands': return 'bg-green-100 text-green-800';
      case 'sponsored-display': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'ended': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Advertising Console</h1>
              <p className="text-gray-600">Create and manage your advertising campaigns</p>
            </div>
            <button 
              onClick={() => setShowNewCampaignModal(true)}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Create Campaign
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Total Campaigns</p>
                <p className="text-2xl font-bold text-gray-900">{campaignStats.totalCampaigns}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Active Campaigns</p>
                <p className="text-2xl font-bold text-gray-900">{campaignStats.activeCampaigns}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Total Spent</p>
                <p className="text-2xl font-bold text-gray-900">${campaignStats.totalSpent.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-yellow-100 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Total Clicks</p>
                <p className="text-2xl font-bold text-gray-900">{campaignStats.totalClicks.toLocaleString()}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                <Target className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Total Conversions</p>
                <p className="text-2xl font-bold text-gray-900">{campaignStats.totalConversions}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center">
                <ShoppingCart className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex gap-6">
            <button
              onClick={() => setActiveTab('campaigns')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                activeTab === 'campaigns'
                  ? 'bg-blue-100 text-blue-800 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <BarChart2 className="w-5 h-5" />
              Campaigns
            </button>
            <button
              onClick={() => setActiveTab('ad-groups')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                activeTab === 'ad-groups'
                  ? 'bg-blue-100 text-blue-800 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <Package className="w-5 h-5" />
              Ad Groups
            </button>
            <button
              onClick={() => setActiveTab('performance')}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                activeTab === 'performance'
                  ? 'bg-blue-100 text-blue-800 font-medium'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              Performance
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search campaigns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full md:w-80"
              />
            </div>
            <div className="flex gap-3">
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Statuses</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="ended">Ended</option>
              </select>
              <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                <Filter className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>

        {/* Campaigns Table */}
        {activeTab === 'campaigns' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4">Campaign Name</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Budget</th>
                    <th className="text-left p-4">Spent</th>
                    <th className="text-left p-4">Impressions</th>
                    <th className="text-left p-4">Clicks</th>
                    <th className="text-left p-4">Conversions</th>
                    <th className="text-left p-4">ROAS</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCampaigns.map((campaign) => (
                    <tr key={campaign.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="p-4">
                        <div>
                          <p className="font-medium text-gray-900">{campaign.name}</p>
                          <p className="text-sm text-gray-600">ID: {campaign.id}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(campaign.type)}`}>
                          {campaign.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">${campaign.budget.toFixed(2)}</td>
                      <td className="p-4">${campaign.spent.toFixed(2)}</td>
                      <td className="p-4">{campaign.impressions.toLocaleString()}</td>
                      <td className="p-4">{campaign.clicks.toLocaleString()}</td>
                      <td className="p-4">{campaign.conversions}</td>
                      <td className="p-4">
                        <span className="font-medium">{campaign.roas.toFixed(2)}x</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedCampaign(campaign)}
                            className="p-2 rounded-lg hover:bg-gray-100"
                          >
                            <Eye className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 rounded-lg hover:bg-gray-100">
                            <Edit className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 rounded-lg hover:bg-red-100 text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Ad Groups Table */}
        {activeTab === 'ad-groups' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4">Ad Group Name</th>
                    <th className="text-left p-4">Campaign</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-left p-4">Targeting</th>
                    <th className="text-left p-4">Products</th>
                    <th className="text-left p-4">Impressions</th>
                    <th className="text-left p-4">Clicks</th>
                    <th className="text-left p-4">Conversions</th>
                    <th className="text-left p-4">CTR</th>
                    <th className="text-left p-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {adGroups.map((adGroup) => (
                    <tr key={adGroup.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{adGroup.name}</td>
                      <td className="p-4 text-gray-600">{campaigns.find(c => c.id === adGroup.campaignId)?.name}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          adGroup.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {adGroup.status.charAt(0).toUpperCase() + adGroup.status.slice(1)}
                        </span>
                      </td>
                      <td className="p-4">{adGroup.targeting}</td>
                      <td className="p-4">{adGroup.products}</td>
                      <td className="p-4">{adGroup.impressions.toLocaleString()}</td>
                      <td className="p-4">{adGroup.clicks.toLocaleString()}</td>
                      <td className="p-4">{adGroup.conversions}</td>
                      <td className="p-4">{(adGroup.clicks / adGroup.impressions * 100).toFixed(2)}%</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <button className="p-2 rounded-lg hover:bg-gray-100">
                            <Eye className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 rounded-lg hover:bg-gray-100">
                            <Edit className="w-4 h-4 text-gray-600" />
                          </button>
                          <button className="p-2 rounded-lg hover:bg-red-100 text-red-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Performance Table */}
        {activeTab === 'performance' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-4">Campaign</th>
                    <th className="text-left p-4">Impressions</th>
                    <th className="text-left p-4">Clicks</th>
                    <th className="text-left p-4">CTR</th>
                    <th className="text-left p-4">Conversions</th>
                    <th className="text-left p-4">CPC</th>
                    <th className="text-left p-4">ROAS</th>
                    <th className="text-left p-4">Spend</th>
                    <th className="text-left p-4">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id} className="border-t border-gray-200 hover:bg-gray-50">
                      <td className="p-4 font-medium text-gray-900">{campaign.name}</td>
                      <td className="p-4">{campaign.impressions.toLocaleString()}</td>
                      <td className="p-4">{campaign.clicks.toLocaleString()}</td>
                      <td className="p-4">{campaign.ctr.toFixed(2)}%</td>
                      <td className="p-4">{campaign.conversions}</td>
                      <td className="p-4">${campaign.cpc.toFixed(2)}</td>
                      <td className="p-4">
                        <span className="font-medium">{campaign.roas.toFixed(2)}x</span>
                      </td>
                      <td className="p-4">${campaign.spent.toFixed(2)}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(campaign.status)}`}>
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="text-gray-600">
            Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredCampaigns.length}</span> of{' '}
            <span className="font-medium">{filteredCampaigns.length}</span> results
          </div>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50" disabled>
              Previous
            </button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              1
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              2
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              3
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* New Campaign Modal */}
      {showNewCampaignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Create New Campaign</h2>
                <button 
                  onClick={() => setShowNewCampaignModal(false)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Name</label>
                  <input
                    type="text"
                    placeholder="Enter campaign name"
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Type</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { value: 'sponsored-products', label: 'Sponsored Products', icon: ShoppingCart },
                      { value: 'sponsored-brands', label: 'Sponsored Brands', icon: Star },
                      { value: 'sponsored-display', label: 'Sponsored Display', icon: Target }
                    ].map((type) => (
                      <div 
                        key={type.value}
                        className="border border-gray-300 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50"
                      >
                        <type.icon className="w-8 h-8 text-gray-600 mb-2" />
                        <span className="font-medium">{type.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Daily Budget</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                    <input
                      type="number"
                      placeholder="0.00"
                      className="w-full pl-8 border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                <div className="flex justify-end gap-3 pt-4">
                  <button 
                    onClick={() => setShowNewCampaignModal(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Create Campaign
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Campaign Details Modal */}
      {selectedCampaign && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Campaign Details</h2>
                  <p className="text-gray-600">ID: {selectedCampaign.id}</p>
                </div>
                <button 
                  onClick={() => setSelectedCampaign(null)}
                  className="p-2 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Campaign Information</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Name:</span> {selectedCampaign.name}</p>
                    <p><span className="font-medium">Type:</span> 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(selectedCampaign.type)}`}>
                        {selectedCampaign.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </span>
                    </p>
                    <p><span className="font-medium">Status:</span> 
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedCampaign.status)}`}>
                        {selectedCampaign.status.charAt(0).toUpperCase() + selectedCampaign.status.slice(1)}
                      </span>
                    </p>
                    <p><span className="font-medium">Start Date:</span> {selectedCampaign.startDate}</p>
                    <p><span className="font-medium">End Date:</span> {selectedCampaign.endDate}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">Performance Metrics</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Budget:</span> ${selectedCampaign.budget.toFixed(2)}</p>
                    <p><span className="font-medium">Spent:</span> ${selectedCampaign.spent.toFixed(2)}</p>
                    <p><span className="font-medium">Impressions:</span> {selectedCampaign.impressions.toLocaleString()}</p>
                    <p><span className="font-medium">Clicks:</span> {selectedCampaign.clicks.toLocaleString()}</p>
                    <p><span className="font-medium">Conversions:</span> {selectedCampaign.conversions}</p>
                    <p><span className="font-medium">ROAS:</span> {selectedCampaign.roas.toFixed(2)}x</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-3">Ad Groups</h3>
                <div className="bg-gray-50 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="text-left p-4">Name</th>
                        <th className="text-left p-4">Status</th>
                        <th className="text-left p-4">Products</th>
                        <th className="text-left p-4">Impressions</th>
                        <th className="text-left p-4">Clicks</th>
                        <th className="text-left p-4">Conversions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adGroups.filter(ag => ag.campaignId === selectedCampaign.id).map((adGroup) => (
                        <tr key={adGroup.id} className="border-t border-gray-200">
                          <td className="p-4 font-medium">{adGroup.name}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              adGroup.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {adGroup.status.charAt(0).toUpperCase() + adGroup.status.slice(1)}
                            </span>
                          </td>
                          <td className="p-4">{adGroup.products}</td>
                          <td className="p-4">{adGroup.impressions.toLocaleString()}</td>
                          <td className="p-4">{adGroup.clicks.toLocaleString()}</td>
                          <td className="p-4">{adGroup.conversions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setSelectedCampaign(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Close
                </button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Edit Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdvertisingConsole;