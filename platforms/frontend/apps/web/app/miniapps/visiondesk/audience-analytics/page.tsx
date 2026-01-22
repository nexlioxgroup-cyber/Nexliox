'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart, Globe, MapPin, User, UserPlus, BarChart2, Map } from 'lucide-react';

// Mock data for audience analytics
const mockAudienceData = {
  summary: {
    totalSubscribers: 45678,
    newSubscribers: 1245,
    subscriberGrowth: 8.7,
    totalViews: 1245678,
    avgWatchTime: 4.2,
    engagementRate: 8.7,
    impressions: 2345678,
    reach: 189000,
  },
  demographics: {
    ageGroups: [
      { range: '13-17', percentage: 12, value: 5482 },
      { range: '18-24', percentage: 32, value: 14617 },
      { range: '25-34', percentage: 28, value: 12790 },
      { range: '35-44', percentage: 15, value: 6861 },
      { range: '45-54', percentage: 8, value: 3654 },
      { range: '55+', percentage: 5, value: 2274 },
    ],
    gender: [
      { label: 'Male', percentage: 52, value: 23753 },
      { label: 'Female', percentage: 45, value: 20556 },
      { label: 'Other', percentage: 3, value: 1370 },
    ],
    location: [
      { country: 'India', percentage: 45, value: 20556 },
      { country: 'United States', percentage: 18, value: 8221 },
      { country: 'United Kingdom', percentage: 8, value: 3654 },
      { country: 'Canada', percentage: 6, value: 2740 },
      { country: 'Australia', percentage: 5, value: 2284 },
      { country: 'Germany', percentage: 4, value: 1827 },
      { country: 'France', percentage: 3, value: 1370 },
      { country: 'Japan', percentage: 3, value: 1370 },
      { country: 'Brazil', percentage: 3, value: 1370 },
      { country: 'Mexico', percentage: 2, value: 914 },
    ],
  },
  performance: {
    subscribers: [
      { date: '2024-12-01', value: 23 },
      { date: '2024-12-02', value: 28 },
      { date: '2024-12-03', value: 19 },
      { date: '2024-12-04', value: 32 },
      { date: '2024-12-05', value: 27 },
      { date: '2024-12-06', value: 31 },
      { date: '2024-12-07', value: 35 },
      { date: '2024-12-08', value: 29 },
      { date: '2024-12-09', value: 33 },
      { date: '2024-12-10', value: 28 },
      { date: '2024-12-11', value: 30 },
      { date: '2024-12-12', value: 36 },
      { date: '2024-12-13', value: 25 },
      { date: '2024-12-14', value: 31 },
      { date: '2024-12-15', value: 34 },
    ],
    engagement: [
      { date: '2024-12-01', value: 7.2 },
      { date: '2024-12-02', value: 7.5 },
      { date: '2024-12-03', value: 7.1 },
      { date: '2024-12-04', value: 7.8 },
      { date: '2024-12-05', value: 8.0 },
      { date: '2024-12-06', value: 7.6 },
      { date: '2024-12-07', value: 8.2 },
      { date: '2024-12-08', value: 7.4 },
      { date: '2024-12-09', value: 7.9 },
      { date: '2024-12-10', value: 8.1 },
      { date: '2024-12-11', value: 7.7 },
      { date: '2024-12-12', value: 8.5 },
      { date: '2024-12-13', value: 8.0 },
      { date: '2024-12-14', value: 8.3 },
      { date: '2024-12-15', value: 8.7 },
    ],
  },
  audienceRetention: [
    { label: '0-10%', value: 12 },
    { label: '10-25%', value: 18 },
    { label: '25-50%', value: 22 },
    { label: '50-75%', value: 28 },
    { label: '75-100%', value: 20 },
  ],
  topCountries: [
    { country: 'India', views: 562345, growth: 12.4 },
    { country: 'United States', views: 223456, growth: 8.7 },
    { country: 'United Kingdom', views: 112345, growth: 5.2 },
    { country: 'Canada', views: 89123, growth: 7.8 },
    { country: 'Australia', views: 76543, growth: 9.1 },
  ]
};

const AudienceAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('last-30-days');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Audience Analytics</h1>
            <p className="text-gray-600 mt-2">Understand your audience demographics and behavior</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <CalendarIcon className="w-5 h-5 mr-2" />
              {dateRange.replace('-', ' ')}
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="w-5 h-5 mr-2" />
              Export Data
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Subscribers</p>
                <p className="text-2xl font-bold">{mockAudienceData.summary.totalSubscribers.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  {mockAudienceData.summary.subscriberGrowth}% growth
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <UserPlus className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">New Subscribers</p>
                <p className="text-2xl font-bold">{mockAudienceData.summary.newSubscribers}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12.4% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Eye className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Avg. Watch Time</p>
                <p className="text-2xl font-bold">{mockAudienceData.summary.avgWatchTime} min</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  0.3 min from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Engagement Rate</p>
                <p className="text-2xl font-bold">{mockAudienceData.summary.engagementRate}%</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  1.2% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'demographics', 'location', 'behavior'].map((tab) => (
                <button
                  key={tab}
                  className={`px-6 py-4 font-medium ${
                    activeTab === tab
                      ? 'border-b-2 border-blue-600 text-blue-600'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                {/* Performance chart */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Audience Growth</h2>
                    <div className="flex items-center space-x-4">
                      <select 
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value)}
                      >
                        <option value="last-7-days">Last 7 days</option>
                        <option value="last-30-days">Last 30 days</option>
                        <option value="last-90-days">Last 90 days</option>
                        <option value="custom">Custom Range</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Audience growth chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing subscriber growth and engagement over time</p>
                    </div>
                  </div>
                </div>

                {/* Demographics overview */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Audience Demographics</h2>
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-medium mb-2">Age Distribution</h3>
                        <div className="space-y-2">
                          {mockAudienceData.demographics.ageGroups.map((group, index) => (
                            <div key={index}>
                              <div className="flex justify-between mb-1">
                                <span className="text-sm">{group.range}</span>
                                <span className="text-sm">{group.value} ({group.percentage}%)</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className="h-2 rounded-full bg-blue-500"
                                  style={{ width: `${group.percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="font-medium mb-2">Gender Distribution</h3>
                        <div className="space-y-2">
                          {mockAudienceData.demographics.gender.map((gender, index) => (
                            <div key={index}>
                              <div className="flex justify-between mb-1">
                                <span className="text-sm">{gender.label}</span>
                                <span className="text-sm">{gender.value} ({gender.percentage}%)</span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full ${
                                    gender.label === 'Male' ? 'bg-blue-500' : 
                                    gender.label === 'Female' ? 'bg-pink-500' : 'bg-purple-500'
                                  }`}
                                  style={{ width: `${gender.percentage}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Top Countries</h2>
                    <div className="space-y-4">
                      {mockAudienceData.topCountries.map((country, index) => (
                        <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg">
                          <div className="p-2 bg-gray-100 rounded-lg mr-3">
                            <Globe className="w-4 h-4 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{country.country}</div>
                            <div className="text-sm text-gray-600">{country.views.toLocaleString()} views</div>
                          </div>
                          <div className="text-sm text-green-600 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {country.growth}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'demographics' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Audience Demographics</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Age Distribution</h3>
                    <div className="space-y-4">
                      {mockAudienceData.demographics.ageGroups.map((group, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{group.range}</span>
                            <span className="text-sm">{group.value} ({group.percentage}%)</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-blue-500"
                              style={{ width: `${group.percentage}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Gender Distribution</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <PieChart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Gender distribution chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Audience Interests</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Audience interests visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Device Usage</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Play className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Device usage chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'location' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Audience Location</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Top Countries</h3>
                    <div className="space-y-4">
                      {mockAudienceData.demographics.location.slice(0, 5).map((location, index) => (
                        <div key={index} className="flex items-center">
                          <div className="p-2 bg-gray-100 rounded-lg mr-3">
                            <Globe className="w-4 h-4 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium">{location.country}</div>
                          </div>
                          <div className="text-sm text-gray-600">{location.value} ({location.percentage}%)</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">World Map</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Map className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">World map visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Top Cities</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Top cities visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Regional Performance</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart2 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Regional performance chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'behavior' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Audience Behavior</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Audience Retention</h3>
                    <div className="space-y-4">
                      {mockAudienceData.audienceRetention.map((retention, index) => (
                        <div key={index}>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm">{retention.label}</span>
                            <span className="text-sm">{retention.value}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full bg-green-500"
                              style={{ width: `${retention.value}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Watch Time</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Clock className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Watch time visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Peak Activity Hours</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Peak activity hours chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Content Preferences</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Video className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Content preferences visualization</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Audience insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Audience Insights</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900">High Engagement</h3>
                <p className="text-blue-700 mt-1">Your content performs best with the 18-24 age group, with 32% of your audience in this demographic.</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-900">Growth Opportunity</h3>
                <p className="text-green-700 mt-1">You have significant growth potential in the United States market, with 18% of your audience from this region.</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-medium text-yellow-900">Content Timing</h3>
                <p className="text-yellow-700 mt-1">Your audience is most active between 6-9 PM, consider scheduling content during these hours.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Recommendations</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900">Content Strategy</h3>
                <p className="text-purple-700 mt-1">Create more content targeting the 25-34 age group to capitalize on your second-largest demographic.</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <h3 className="font-medium text-indigo-900">Geographic Expansion</h3>
                <p className="text-indigo-700 mt-1">Consider creating content in Hindi or other regional languages to better serve your Indian audience.</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                <h3 className="font-medium text-pink-900">Engagement Boost</h3>
                <p className="text-pink-700 mt-1">Add interactive elements like polls or Q&As to increase engagement, as your current rate is 8.7%.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AudienceAnalyticsPage;