'use client';

import React, { useState, useEffect } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, BarChart3, TrendingUp, TrendingDown, Activity, Target, PieChart, LineChart, Download, Upload, Monitor, Zap, Users2, Flame } from 'lucide-react';

// Mock data for real-time analytics
const mockRealTimeData = {
  summary: {
    activeViewers: 1245,
    liveViews: 89234,
    liveEngagement: 7.8,
    liveComments: 123,
    liveShares: 45,
    newSubscribers: 23,
    impressions: 45678,
  },
  performance: {
    viewers: [
      { time: '12:00', value: 1200 },
      { time: '12:05', value: 1245 },
      { time: '12:10', value: 1230 },
      { time: '12:15', value: 1260 },
      { time: '12:20', value: 1280 },
      { time: '12:25', value: 1300 },
      { time: '12:30', value: 1320 },
    ],
    engagement: [
      { time: '12:00', value: 7.2 },
      { time: '12:05', value: 7.5 },
      { time: '12:10', value: 7.3 },
      { time: '12:15', value: 7.8 },
      { time: '12:20', value: 7.6 },
      { time: '12:25', value: 7.9 },
      { time: '12:30', value: 8.0 },
    ],
  },
  liveStreams: [
    { id: 1, title: 'Live Q&A Session', viewers: 456, engagement: 8.2, status: 'live' },
    { id: 2, title: 'Behind the Scenes', viewers: 234, engagement: 6.8, status: 'live' },
    { id: 3, title: 'New Product Demo', viewers: 123, engagement: 7.5, status: 'upcoming' },
  ],
  trendingContent: [
    { id: 1, title: 'How to Create Engaging Content', views: 12456, thumbnail: '/placeholder-video.jpg', growth: 12.4 },
    { id: 2, title: 'New Product Launch Video', views: 15678, thumbnail: '/placeholder-video.jpg', growth: 15.6 },
    { id: 3, title: 'Top 10 Tips for Video Creation', views: 9876, thumbnail: '/placeholder-video.jpg', growth: 8.7 },
  ],
  recentActivity: [
    { id: 1, type: 'view', title: 'How to Create Engaging Content', time: 'Just now' },
    { id: 2, type: 'subscriber', title: 'New subscriber: @creative_user', time: '1 min ago' },
    { id: 3, type: 'comment', title: 'Great video! Thanks for sharing', time: '2 min ago' },
    { id: 4, type: 'share', title: 'How to Create Engaging Content shared', time: '3 min ago' },
  ]
};

const RealTimeAnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // Simulate real-time updates
  useEffect(() => {
    if (autoRefresh) {
      const interval = setInterval(() => {
        setLastUpdated(new Date());
        // In a real app, this would fetch new data
      }, 10000); // Update every 10 seconds

      return () => clearInterval(interval);
    }
  }, [autoRefresh]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Real-Time Analytics</h1>
            <p className="text-gray-600 mt-2">Monitor your content performance in real-time</p>
          </div>
          <div className="flex space-x-3">
            <div className="flex items-center px-4 py-2 border border-gray-300 rounded-lg">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm">Live</span>
            </div>
            <button 
              className={`flex items-center px-4 py-2 border border-gray-300 rounded-lg ${
                autoRefresh ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-100'
              }`}
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              <Zap className="w-5 h-5 mr-2" />
              Auto-refresh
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
                <Users2 className="w-6 h-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Viewers</p>
                <p className="text-2xl font-bold">{mockRealTimeData.summary.activeViewers.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  124 new in last 5 min
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Live Views</p>
                <p className="text-2xl font-bold">{mockRealTimeData.summary.liveViews.toLocaleString()}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  892 new in last 5 min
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
                <p className="text-2xl font-bold">{mockRealTimeData.summary.liveEngagement}%</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  0.3% from last 5 min
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <MessageCircle className="w-6 h-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm text-gray-600">Live Comments</p>
                <p className="text-2xl font-bold">{mockRealTimeData.summary.liveComments}</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  12 new in last 5 min
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'live', 'trending', 'activity'].map((tab) => (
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
                {/* Real-time performance chart */}
                <div className="mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold">Real-Time Performance</h2>
                    <div className="flex items-center space-x-4">
                      <span className="text-sm text-gray-600">Updated: {lastUpdated.toLocaleTimeString()}</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-6 h-80 flex items-center justify-center">
                    <div className="text-center">
                      <BarChart3 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-600">Real-time performance chart visualization would appear here</p>
                      <p className="text-gray-500 text-sm mt-2">Showing active viewers and engagement over time</p>
                    </div>
                  </div>
                </div>

                {/* Live streams and trending content */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Live Streams</h2>
                    <div className="space-y-4">
                      {mockRealTimeData.liveStreams.map(stream => (
                        <div key={stream.id} className="flex items-center p-4 border border-gray-200 rounded-lg">
                          <div className="p-2 bg-red-100 rounded-lg mr-3">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          </div>
                          <div className="flex-1">
                            <h3 className="font-medium">{stream.title}</h3>
                            <div className="flex items-center text-sm text-gray-600 mt-1">
                              <Users2 className="w-4 h-4 mr-1" />
                              <span>{stream.viewers} viewers</span>
                              <span className="mx-2">•</span>
                              <Activity className="w-4 h-4 mr-1" />
                              <span>{stream.engagement}% engagement</span>
                            </div>
                          </div>
                          <div className="flex items-center">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              stream.status === 'live' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {stream.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Trending Now</h2>
                    <div className="space-y-4">
                      {mockRealTimeData.trendingContent.map(item => (
                        <div key={item.id} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                          <div className="ml-4 flex-1">
                            <h3 className="font-medium">{item.title}</h3>
                            <div className="flex items-center text-sm text-gray-600 mt-1">
                              <Eye className="w-4 h-4 mr-1" />
                              <span>{item.views.toLocaleString()} views</span>
                            </div>
                          </div>
                          <div className="flex items-center text-green-600">
                            <Flame className="w-4 h-4 mr-1" />
                            <span>+{item.growth}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'live' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold">Live Stream Analytics</h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Active Viewers</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Monitor className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Active viewers chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Engagement Metrics</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Activity className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Engagement metrics chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Comments & Interactions</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Comments and interactions chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Live Performance</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Zap className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Live performance metrics</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'trending' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Trending Content</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Trending Videos</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Video className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Trending videos chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Trending Shorts</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Music className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Trending shorts chart</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Trending Hashtags</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Search className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Trending hashtags visualization</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-white border border-gray-200 rounded-lg p-6">
                    <h3 className="font-medium mb-4">Trending Communities</h3>
                    <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
                      <div className="text-center">
                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-600">Trending communities chart</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'activity' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Recent Activity</h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Activity
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Content
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Time
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {mockRealTimeData.recentActivity.map(activity => (
                        <tr key={activity.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="p-1 bg-blue-100 rounded-full mr-2">
                                {activity.type === 'view' && <Eye className="w-4 h-4 text-blue-600" />}
                                {activity.type === 'subscriber' && <Users className="w-4 h-4 text-green-600" />}
                                {activity.type === 'comment' && <MessageCircle className="w-4 h-4 text-purple-600" />}
                                {activity.type === 'share' && <Share className="w-4 h-4 text-yellow-600" />}
                              </div>
                              <span className="capitalize">{activity.type}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {activity.title}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {activity.time}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Real-time insights */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Real-Time Insights</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-medium text-blue-900">Peak Activity</h3>
                <p className="text-blue-700 mt-1">Your audience is most active right now with 1,245 active viewers.</p>
              </div>
              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <h3 className="font-medium text-green-900">Engagement Spike</h3>
                <p className="text-green-700 mt-1">Engagement rate has increased by 12% in the last 10 minutes.</p>
              </div>
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h3 className="font-medium text-yellow-900">Content Trend</h3>
                <p className="text-yellow-700 mt-1">Your content 'How to Create Engaging Content' is trending with 12.4% growth.</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Live Recommendations</h2>
            </div>
            <div className="space-y-4">
              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <h3 className="font-medium text-purple-900">Content Timing</h3>
                <p className="text-purple-700 mt-1">Consider going live now when your audience is most active.</p>
              </div>
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
                <h3 className="font-medium text-indigo-900">Engagement Boost</h3>
                <p className="text-indigo-700 mt-1">Your engagement is high - consider starting a live Q&A session.</p>
              </div>
              <div className="p-4 bg-pink-50 rounded-lg border border-pink-200">
                <h3 className="font-medium text-pink-900">Trending Opportunity</h3>
                <p className="text-pink-700 mt-1">Create content related to #HowTo trending topic to capitalize on current interest.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealTimeAnalyticsPage;