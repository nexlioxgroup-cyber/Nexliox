'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart, Download, Upload, BarChart2, Zap, Brain, Layers, GitBranch, GitMerge, GitCommit } from 'lucide-react';

// Mock data for advanced analytics
const mockAdvancedData = {
  summary: {
    totalViews: 1245678,
    totalSubscribers: 45678,
    totalVideos: 234,
    totalRevenue: 12456.78,
    totalWatchTime: 12456789,
    engagementRate: 8.7,
    retentionRate: 72.4,
    conversionRate: 3.2,
  },
  performance: {
    views: [
      { date: '2024-12-01', value: 1245 },
      { date: '2024-12-02', value: 1324 },
      { date: '2024-12-03', value: 1189 },
      { date: '2024-12-04', value: 1456 },
      { date: '2024-12-05', value: 1567 },
      { date: '2024-12-06', value: 1345 },
      { date: '2024-12-07', value: 1678 },
      { date: '2024-12-08', value: 1432 },
      { date: '2024-12-09', value: 1543 },
      { date: '2024-12-10', value: 1623 },
      { date: '2024-12-11', value: 1489 },
      { date: '2024-12-12', value: 1789 },
      { date: '2024-12-13', value: 1567 },
      { date: '2024-12-14', value: 1678 },
      { date: '2024-12-15', value: 1789 },
    ],
    retention: [
      { date: '2024-12-01', value: 70.2 },
      { date: '2024-12-02', value: 71.5 },
      { date: '2024-12-03', value: 69.8 },
      { date: '2024-12-04', value: 72.1 },
      { date: '2024-12-05', value: 73.4 },
      { date: '2024-12-06', value: 71.9 },
      { date: '2024-12-07', value: 74.2 },
      { date: '2024-12-08', value: 72.8 },
      { date: '2024-12-09', value: 73.5 },
      { date: '2024-12-10', value: 74.1 },
      { date: '2024-12-11', value: 72.7 },
      { date: '2024-12-12', value: 75.3 },
      { date: '2024-12-13', value: 73.9 },
      { date: '2024-12-14', value: 74.6 },
      { date: '2024-12-15', value: 75.1 },
    ],
  },
  contentTypes: [
    { type: 'Videos', count: 189, views: 987654, percentage: 80, color: 'bg-blue-500' },
    { type: 'Shorts', count: 32, views: 156789, percentage: 14, color: 'bg-green-500' },
    { type: 'Live Streams', count: 8, views: 76543, percentage: 3, color: 'bg-red-500' },
    { type: 'Community Posts', count: 5, views: 24892, percentage: 3, color: 'bg-purple-500' },
  ],
  advancedMetrics: [
    { name: 'Audience Retention', value: 72.4, trend: 'up' },
    { name: 'Click-Through Rate', value: 4.8, trend: 'up' },
    { name: 'Conversion Rate', value: 3.2, trend: 'up' },
    { name: 'Bounce Rate', value: 22.1, trend: 'down' },
    { name: 'Session Duration', value: 4.2, trend: 'up' },
    { name: 'Return Visitors', value: 45.7, trend: 'up' },
  ],
  correlationData: [
    { factor: 'Video Length', correlation: 0.72, impact: 'High' },
    { factor: 'Upload Time', correlation: 0.65, impact: 'Medium' },
    { factor: 'Thumbnail Quality', correlation: 0.68, impact: 'High' },
    { factor: 'Title Optimization', correlation: 0.59, impact: 'Medium' },
  ],
  predictiveInsights: [
    { insight: 'Content with trending hashtags gets 40% more views', confidence: 92 },
    { insight: 'Videos posted between 6-9 PM get 35% more engagement', confidence: 87 },
    { insight: 'Longer videos (8+ min) have 25% higher retention', confidence: 78 },
    { insight: 'Consistent upload schedule increases subscribers by 15%', confidence: 83 },
  ]
};

const AdvancedAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [dateRange, setDateRange] = useState('last-30-days');
  const [analysisType, setAnalysisType] = useState('comprehensive');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Advanced Analytics</h1>
            <p className="text-gray-600 mt-2">Deep insights and predictive analytics for your content</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <CalendarIcon className="w-5 h-5 mr-2" />
              {dateRange.replace('-', ' ')}
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Download className="w-5 h-5 mr-2" />
              Export Data
            </button>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <BarChart2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Views</p>
                <p className="text-2xl font-bold">{mockAdvancedData.summary.totalViews.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12.4% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Users className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Subscribers</p>
                <p className="text-2xl font-bold">{mockAdvancedData.summary.totalSubscribers.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  8.7% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Activity className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Engagement Rate</p>
                <p className="text-2xl font-bold">{mockAdvancedData.summary.engagementRate}%</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  1.2% from last period
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Revenue</p>
                <p className="text-2xl font-bold">${mockAdvancedData.summary.totalRevenue.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  15.6% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'metrics', 'correlation', 'predictions'].map((tab) => (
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
                    <h2 className="text-xl font-semibold">Advanced Performance Metrics</h2>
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
                      
                      <select 
                        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={analysisType}
                        onChange={(e) => setAnalysisType(e.target.value)}
                      >
                        <option value="comprehensive">Comprehensive</option>
                        <option value="audience">Audience Focused</option>
                        <option value="content">Content Focused</option>
                        <option value="revenue">Revenue Focused</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Advanced performance metrics chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing comprehensive analytics with multiple metrics</p>
                    </div>
                  </div>
                </div>

                {/* Advanced metrics and correlation */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Advanced Metrics</h2>
                    <div className="space-y-4">
                      {mockAdvancedData.advancedMetrics.map((metric, index) => (
                        <div key={index} className="flex items-center p-4 border border-gray-200 rounded-lg">
                          <div className="p-2 bg-blue-100 rounded-lg mr-4">
                            {metric.trend === 'up' ? 
                              <TrendingUp className="w-5 h-5 text-green-600" /> : 
                              <TrendingDown className="w-5 h-5 text-red-600" />
                            }
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium">{metric.name}</h3>
                            <p className="text-sm text-gray-600">{metric.value}{metric.name.includes('Rate') || metric.name.includes('Duration') ? '' : '%'}</p>
                          </div>
                          <div className="text-sm font-medium">
                            {metric.trend === 'up' ? 
                              <span className="text-green-600">+{metric.value > 10 ? '1.2' : '0.3'}%</span> : 
                              <span className="text-red-600">-{metric.value > 10 ? '0.8' : '0.2'}%</span>
                            }
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Predictive Insights</h2>
                    <div className="space-y-4">
                      {mockAdvancedData.predictiveInsights.map((insight, index) => (
                        <div key={index} className="p-4 border border-gray-200 rounded-lg">
                          <div className="flex items-start">
                            <div className="p-2 bg-purple-100 rounded-lg mr-3">
                              <Brain className="w-4 h-4 text-purple-600" />
                            </div>
                            <div className="flex-1">
                              <p className="text-sm">{insight.insight}</p>
                              <div className="mt-2 flex items-center">
                                <div className="w-full bg-gray-200 rounded-full h-2 mr-2">
                                  <div 
                                    className="h-2 rounded-full bg-blue-600" 
                                    style={{ width: `${insight.confidence}%` }}
                                  ></div>
                                </div>
                                <span className="text-xs text-gray-600">{insight.confidence}% confidence</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'metrics' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Advanced Metrics Dashboard</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Audience Retention</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Audience retention chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Conversion Metrics</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Conversion metrics chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Depth</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Heart className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Engagement depth chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Content Performance</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Video className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Content performance chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Revenue Attribution</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Revenue attribution chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Predictive Modeling</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Zap className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Predictive modeling visualization</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'correlation' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Content Correlation Analysis</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Performance Factors</h3>
                    <div className="space-y-4">
                      {mockAdvancedData.correlationData.map((factor, index) => (
                        <div key={index} className="flex items-center p-3 border border-gray-200 rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium">{factor.factor}</h4>
                            <p className="text-sm text-gray-600">Correlation: {factor.correlation}</p>
                          </div>
                          <div className="flex items-center">
                            <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                              <div 
                                className="h-2 rounded-full bg-blue-600" 
                                style={{ width: `${factor.correlation * 100}%` }}
                              ></div>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              factor.impact === 'High' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {factor.impact}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Correlation Matrix</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <GitBranch className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Correlation matrix visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Causal Analysis</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <GitMerge className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Causal analysis chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Impact Modeling</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <GitCommit className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Impact modeling visualization</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'predictions' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Predictive Analytics</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Trend Predictions</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <TrendingUp className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Trend predictions chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Audience Growth</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Audience growth predictions</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Revenue Forecasts</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <DollarSign className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Revenue forecast chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Content Recommendations</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Content recommendation engine</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-6">
                  <h3 className="font-medium text-blue-900 mb-3">AI-Powered Insights</h3>
                  <p className="text-blue-700">
                    Our advanced AI model has identified that content posted on Wednesdays between 6-9 PM has a 23% higher engagement rate. 
                    Consider scheduling your next video for this optimal time slot to maximize reach.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Advanced insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Advanced Insights</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900">Content Optimization</h3>
                <p className="text-blue-700 mt-1">Your videos with titles containing questions have 28% higher click-through rates.</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-900">Audience Retention</h3>
                <p className="text-green-700 mt-1">Videos that include a hook in the first 15 seconds retain 35% more viewers.</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-medium text-yellow-900">Revenue Potential</h3>
                <p className="text-yellow-700 mt-1">Implementing end screens increases average revenue per video by 18%.</p>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900">Growth Opportunity</h3>
                <p className="text-purple-700 mt-1">Your audience in the 25-34 age group shows 42% higher engagement with live content.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Strategic Recommendations</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <h3 className="font-medium text-indigo-900">Content Strategy</h3>
                <p className="text-indigo-700 mt-1">Create more content in the "How-to" category as it has the highest engagement rate (12.4%).</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                <h3 className="font-medium text-pink-900">Upload Schedule</h3>
                <p className="text-pink-700 mt-1">Optimal upload days are Tuesday, Wednesday, and Friday for your audience.</p>
              </div>
              <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
                <h3 className="font-medium text-teal-900">Monetization</h3>
                <p className="text-teal-700 mt-1">Enable Super Chat for live streams to increase revenue by an estimated 25%.</p>
              </div>
              <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
                <h3 className="font-medium text-amber-900">Growth Hack</h3>
                <p className="text-amber-700 mt-1">Collaborate with creators in adjacent niches to tap into new audience segments.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvancedAnalyticsPage;