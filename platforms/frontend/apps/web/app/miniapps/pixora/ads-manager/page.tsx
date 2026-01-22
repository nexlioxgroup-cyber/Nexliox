'use client';

import React, { useState } from 'react';
import { 
  BarChart3, 
  DollarSign, 
  Target, 
  Users, 
  Eye, 
  TrendingUp,
  Plus,
  Edit,
  Trash2,
  Filter,
  Download,
  Calendar,
  CheckCircle,
  AlertCircle,
  Clock,
  Activity
} from 'lucide-react';

type Ad = {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'review' | 'rejected';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  targetAudience: string;
  startDate: string;
  endDate: string;
  campaignId: string;
};

type Campaign = {
  id: string;
  name: string;
  status: 'active' | 'paused' | 'completed' | 'draft';
  totalBudget: number;
  totalSpent: number;
  totalImpressions: number;
  totalClicks: number;
};

const AdsManagerPage = () => {
  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: 'camp1',
      name: 'Summer Collection Launch',
      status: 'active',
      totalBudget: 5000,
      totalSpent: 3200,
      totalImpressions: 150000,
      totalClicks: 3000
    },
    {
      id: 'camp2',
      name: 'New Feature Promotion',
      status: 'paused',
      totalBudget: 3000,
      totalSpent: 1800,
      totalImpressions: 80000,
      totalClicks: 1600
    },
    {
      id: 'camp3',
      name: 'Holiday Special',
      status: 'draft',
      totalBudget: 7000,
      totalSpent: 0,
      totalImpressions: 0,
      totalClicks: 0
    }
  ]);

  const [ads, setAds] = useState<Ad[]>([
    {
      id: '1',
      name: 'Summer Dress Ad',
      status: 'active',
      budget: 1000,
      spent: 600,
      impressions: 30000,
      clicks: 600,
      ctr: 2.0,
      cpc: 1.00,
      targetAudience: 'Fashion Enthusiasts',
      startDate: '2024-01-01',
      endDate: '2024-01-31',
      campaignId: 'camp1'
    },
    {
      id: '2',
      name: 'Accessories Promotion',
      status: 'paused',
      budget: 800,
      spent: 400,
      impressions: 20000,
      clicks: 400,
      ctr: 2.0,
      cpc: 1.00,
      targetAudience: 'Luxury Shoppers',
      startDate: '2024-01-05',
      endDate: '2024-01-25',
      campaignId: 'camp1'
    },
    {
      id: '3',
      name: 'App Feature Highlight',
      status: 'review',
      budget: 1200,
      spent: 0,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      cpc: 0,
      targetAudience: 'Tech Users',
      startDate: '2024-01-10',
      endDate: '2024-02-10',
      campaignId: 'camp2'
    },
    {
      id: '4',
      name: 'Holiday Gift Guide',
      status: 'active',
      budget: 1500,
      spent: 900,
      impressions: 45000,
      clicks: 900,
      ctr: 2.0,
      cpc: 1.00,
      targetAudience: 'Holiday Shoppers',
      startDate: '2024-01-15',
      endDate: '2024-01-30',
      campaignId: 'camp1'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'campaigns' | 'ads'>('ads');
  const [adStatusFilter, setAdStatusFilter] = useState<'all' | 'active' | 'paused' | 'review' | 'rejected'>('all');
  const [campaignStatusFilter, setCampaignStatusFilter] = useState<'all' | 'active' | 'paused' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredAds = ads.filter(ad => {
    const matchesSearch = ad.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          ad.targetAudience.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = adStatusFilter === 'all' || ad.status === adStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredCampaigns = campaigns.filter(campaign => {
    const matchesSearch = campaign.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = campaignStatusFilter === 'all' || campaign.status === campaignStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCreateAd = () => {
    alert('Create new ad');
  };

  const handleCreateCampaign = () => {
    alert('Create new campaign');
  };

  const handleEditAd = (id: string) => {
    alert(`Editing ad with ID: ${id}`);
  };

  const handleDeleteAd = (id: string) => {
    if (window.confirm('Are you sure you want to delete this ad?')) {
      setAds(ads.filter(ad => ad.id !== id));
    }
  };

  const handleToggleAdStatus = (id: string) => {
    setAds(ads.map(ad => {
      if (ad.id === id) {
        let newStatus: 'active' | 'paused' | 'completed' | 'review' | 'rejected' = 'active';
        if (ad.status === 'active') newStatus = 'paused';
        else if (ad.status === 'paused') newStatus = 'active';
        else if (ad.status === 'review') newStatus = 'active';
        return { ...ad, status: newStatus };
      }
      return ad;
    }));
  };

  const totalBudget = ads.reduce((sum, ad) => sum + ad.budget, 0);
  const totalSpent = ads.reduce((sum, ad) => sum + ad.spent, 0);
  const totalImpressions = ads.reduce((sum, ad) => sum + ad.impressions, 0);
  const totalClicks = ads.reduce((sum, ad) => sum + ad.clicks, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <BarChart3 className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Ads Manager</h1>
              <p className="text-gray-600 mt-2">
                Create, manage, and optimize your ad campaigns and individual ads
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-pink-100 rounded-full">
                <DollarSign className="h-6 w-6 text-pink-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Budget</p>
                <p className="text-2xl font-semibold text-gray-900">${totalBudget}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Spent</p>
                <p className="text-2xl font-semibold text-gray-900">${totalSpent}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Impressions</p>
                <p className="text-2xl font-semibold text-gray-900">{totalImpressions.toLocaleString()}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Clicks</p>
                <p className="text-2xl font-semibold text-gray-900">{totalClicks.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'ads'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('ads')}
          >
            Individual Ads
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'campaigns'
                ? 'border-b-2 border-pink-500 text-pink-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('campaigns')}
          >
            Campaigns
          </button>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search ads..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Filter className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              
              {activeTab === 'ads' ? (
                <div className="flex space-x-2">
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      adStatusFilter === 'all'
                        ? 'bg-pink-100 text-pink-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setAdStatusFilter('all')}
                  >
                    All
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      adStatusFilter === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setAdStatusFilter('active')}
                  >
                    Active
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      adStatusFilter === 'paused'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setAdStatusFilter('paused')}
                  >
                    Paused
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      adStatusFilter === 'review'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setAdStatusFilter('review')}
                  >
                    Review
                  </button>
                </div>
              ) : (
                <div className="flex space-x-2">
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      campaignStatusFilter === 'all'
                        ? 'bg-pink-100 text-pink-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setCampaignStatusFilter('all')}
                  >
                    All
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      campaignStatusFilter === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setCampaignStatusFilter('active')}
                  >
                    Active
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      campaignStatusFilter === 'paused'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setCampaignStatusFilter('paused')}
                  >
                    Paused
                  </button>
                  <button
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      campaignStatusFilter === 'draft'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setCampaignStatusFilter('draft')}
                  >
                    Draft
                  </button>
                </div>
              )}
            </div>
            
            <button
              onClick={activeTab === 'ads' ? handleCreateAd : handleCreateCampaign}
              className="flex items-center justify-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create {activeTab === 'ads' ? 'Ad' : 'Campaign'}
            </button>
          </div>
        </div>

        {activeTab === 'ads' ? (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ad
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Budget
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Spent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Impressions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CTR
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      CPC
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Target Audience
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredAds.map((ad) => (
                    <tr key={ad.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{ad.name}</div>
                        <div className="text-sm text-gray-500">
                          {ad.startDate} - {ad.endDate}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            ad.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : ad.status === 'paused'
                              ? 'bg-yellow-100 text-yellow-800'
                              : ad.status === 'review'
                              ? 'bg-blue-100 text-blue-800'
                              : ad.status === 'rejected'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${ad.budget}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${ad.spent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ad.impressions.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ad.ctr}%
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${ad.cpc.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ad.targetAudience}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button
                            onClick={() => handleToggleAdStatus(ad.id)}
                            className={`${
                              ad.status === 'active' 
                                ? 'text-yellow-600 hover:text-yellow-900' 
                                : 'text-green-600 hover:text-green-900'
                            }`}
                            title={ad.status === 'active' ? 'Pause' : 'Activate'}
                          >
                            {ad.status === 'active' ? 'Pause' : 'Activate'}
                          </button>
                          <button
                            onClick={() => handleEditAd(ad.id)}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAd(ad.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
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
            
            {filteredAds.length === 0 && (
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No ads found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery
                    ? "No ads match your search criteria."
                    : "Get started by creating a new ad."}
                </p>
                <div className="mt-6">
                  <button
                    onClick={handleCreateAd}
                    className="inline-flex items-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Ad
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Campaign
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Budget
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Spent
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Impressions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Clicks
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredCampaigns.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{campaign.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            campaign.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : campaign.status === 'paused'
                              ? 'bg-yellow-100 text-yellow-800'
                              : campaign.status === 'draft'
                              ? 'bg-gray-100 text-gray-800'
                              : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${campaign.totalBudget}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${campaign.totalSpent}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {campaign.totalImpressions.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {campaign.totalClicks.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end space-x-2">
                          <button className="text-blue-600 hover:text-blue-900">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {filteredCampaigns.length === 0 && (
              <div className="text-center py-12">
                <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No campaigns found</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery
                    ? "No campaigns match your search criteria."
                    : "Get started by creating a new campaign."}
                </p>
                <div className="mt-6">
                  <button
                    onClick={handleCreateCampaign}
                    className="inline-flex items-center px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Campaign
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Performance Overview */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Ad Performance Overview</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Avg. CTR</span>
                <span className="font-medium">
                  {ads.length > 0 
                    ? (ads.reduce((sum, ad) => sum + ad.ctr, 0) / ads.length).toFixed(2) + '%' 
                    : '0%'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Avg. CPC</span>
                <span className="font-medium">
                  ${ads.length > 0 
                    ? (ads.reduce((sum, ad) => sum + ad.cpc, 0) / ads.length).toFixed(2) 
                    : '0.00'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Total ROI</span>
                <span className="font-medium">
                  {totalClicks > 0 ? ((totalClicks / totalSpent) * 100).toFixed(2) + '%' : '0%'}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Active Ads</span>
                  <span className="font-medium">
                    {ads.filter(ad => ad.status === 'active').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Top Performing Ads</h3>
            <div className="space-y-4">
              {ads
                .sort((a, b) => b.ctr - a.ctr)
                .slice(0, 3)
                .map((ad) => (
                  <div key={ad.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{ad.name}</p>
                      <p className="text-xs text-gray-500">{ad.targetAudience}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-gray-900">{ad.ctr}% CTR</p>
                      <p className="text-xs text-gray-500">${ad.cpc.toFixed(2)} CPC</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdsManagerPage;