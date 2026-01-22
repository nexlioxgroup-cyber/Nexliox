'use client';

import React, { useState } from 'react';
import { Calendar, TrendingUp, Eye, ThumbsUp, MessageCircle, Users, Clock, Play, Filter, Download, Share2 } from 'lucide-react';

interface AnalyticsData {
  date: string;
  views: number;
  likes: number;
  comments: number;
  subscribers: number;
  watchTime: number;
}

interface ContentPerformance {
  id: string;
  title: string;
  type: string;
  views: number;
  likes: number;
  comments: number;
  engagement: number;
  watchTime: number;
}

interface AudienceData {
  name: string;
  value: number;
}

const mockAnalyticsData: AnalyticsData[] = [
  { date: 'Dec 1', views: 1200, likes: 85, comments: 12, subscribers: 2, watchTime: 12000 },
  { date: 'Dec 2', views: 1800, likes: 120, comments: 18, subscribers: 3, watchTime: 18000 },
  { date: 'Dec 3', views: 2100, likes: 150, comments: 22, subscribers: 5, watchTime: 21000 },
  { date: 'Dec 4', views: 1900, likes: 130, comments: 16, subscribers: 4, watchTime: 19000 },
  { date: 'Dec 5', views: 2500, likes: 180, comments: 28, subscribers: 7, watchTime: 25000 },
  { date: 'Dec 6', views: 3200, likes: 220, comments: 32, subscribers: 9, watchTime: 32000 },
  { date: 'Dec 7', views: 2800, likes: 195, comments: 25, subscribers: 6, watchTime: 28000 },
  { date: 'Dec 8', views: 3500, likes: 240, comments: 35, subscribers: 12, watchTime: 35000 },
  { date: 'Dec 9', views: 4100, likes: 280, comments: 42, subscribers: 15, watchTime: 41000 },
  { date: 'Dec 10', views: 3800, likes: 260, comments: 38, subscribers: 11, watchTime: 38000 },
  { date: 'Dec 11', views: 4200, likes: 290, comments: 45, subscribers: 18, watchTime: 42000 },
  { date: 'Dec 12', views: 4500, likes: 310, comments: 48, subscribers: 20, watchTime: 45000 },
  { date: 'Dec 13', views: 5100, likes: 340, comments: 52, subscribers: 22, watchTime: 51000 },
  { date: 'Dec 14', views: 4800, likes: 325, comments: 46, subscribers: 19, watchTime: 48000 },
  { date: 'Dec 15', views: 5200, likes: 350, comments: 55, subscribers: 25, watchTime: 52000 },
];

const mockContentPerformance: ContentPerformance[] = [
  { id: '1', title: 'Introduction to VisionDesk Platform', type: 'Video', views: 12543, likes: 842, comments: 42, engagement: 8.2, watchTime: 124500 },
  { id: '2', title: 'Advanced Analytics Dashboard', type: 'Video', views: 8921, likes: 654, comments: 28, engagement: 7.3, watchTime: 82300 },
  { id: '3', title: 'New Feature Release - December 2024', type: 'Video', views: 15672, likes: 1203, comments: 67, engagement: 11.5, watchTime: 156700 },
  { id: '4', title: 'Behind the Scenes - VisionDesk Team', type: 'Video', views: 5432, likes: 321, comments: 15, engagement: 6.8, watchTime: 54300 },
  { id: '5', title: 'How to Optimize Your Content Strategy', type: 'Video', views: 7890, likes: 543, comments: 32, engagement: 7.1, watchTime: 78900 },
  { id: '6', title: 'Video Editing Tutorials', type: 'Playlist', views: 29354, likes: 2039, comments: 102, engagement: 11.2, watchTime: 293500 },
  { id: '7', title: 'Behind the Scenes: VisionDesk', type: 'Playlist', views: 13322, likes: 777, comments: 37, engagement: 8.5, watchTime: 133200 },
  { id: '8', title: 'VisionDesk Podcast Series', type: 'Podcast', views: 29354, likes: 2039, comments: 102, engagement: 11.2, watchTime: 123500 },
];

const audienceData: AudienceData[] = [
  { name: '18-24', value: 25 },
  { name: '25-34', value: 35 },
  { name: '35-44', value: 20 },
  { name: '45-54', value: 12 },
  { name: '55+', value: 8 },
];

const contentTypes: AudienceData[] = [
  { name: 'Videos', value: 65 },
  { name: 'Playlists', value: 15 },
  { name: 'Podcasts', value: 12 },
  { name: 'Shorts', value: 8 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];
const CONTENT_COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444'];

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState<string>('15d');
  const [selectedMetric, setSelectedMetric] = useState<string>('views');

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
              <p className="text-gray-600 mt-2">Track and analyze your content performance</p>
            </div>
            <div className="flex gap-3">
              <select 
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <option value="7d">Last 7 days</option>
                <option value="15d">Last 15 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
              </select>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">52,000</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  12.5% from last period
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">3,500</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  8.3% from last period
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">550</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  15.2% from last period
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Subscribers</p>
                <p className="text-2xl font-bold text-gray-900">25</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  22.1% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Views Over Time Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Views Over Time</h2>
              <div className="flex items-center">
                <Filter className="h-4 w-4 text-gray-400 mr-2" />
                <select 
                  className="text-sm border-0 focus:ring-0"
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                >
                  <option value="views">Views</option>
                  <option value="likes">Likes</option>
                  <option value="comments">Comments</option>
                </select>
              </div>
            </div>
            <div className="h-80">
              <div className="h-full flex flex-col">
                <div className="flex-1 relative">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 25, 50, 75, 100].map((value) => (
                      <div key={value} className="flex items-center text-xs text-gray-400">
                        <div className="w-8 text-right pr-2">{value * 50}</div>
                        <div className="flex-1 border-t border-gray-200"></div>
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 p-4 pt-8">
                    <div className="relative h-full">
                      <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="gradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="5%" stopColor="#C7D2FE" stopOpacity="1" />
                            <stop offset="95%" stopColor="#C7D2FE" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <polyline
                          fill="url(#gradient)"
                          stroke="#4F46E5"
                          strokeWidth="1"
                          points={`0,${100 - (mockAnalyticsData[0]?.[selectedMetric as keyof AnalyticsData] as number) / 50} ${mockAnalyticsData.map((d, i) => `${(i * 100) / (mockAnalyticsData.length - 1)},${100 - (d[selectedMetric as keyof AnalyticsData] as number) / 50}`).join(' ')}`}
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 px-4">
                  {mockAnalyticsData.map((data, index) => (
                    <div key={index} className="text-center">{data.date}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Content Performance Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Content Performance</h2>
            <div className="h-80">
              <div className="h-full flex flex-col">
                <div className="flex-1 relative">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 25, 50, 75, 100].map((value) => (
                      <div key={value} className="flex items-center text-xs text-gray-400">
                        <div className="w-8 text-right pr-2">{value * 200}</div>
                        <div className="flex-1 border-t border-gray-200"></div>
                      </div>
                    ))}
                  </div>
                  <div className="absolute inset-0 p-4 pt-4 pb-16">
                    <div className="flex items-end h-full space-x-1 justify-center">
                      {mockContentPerformance.slice(0, 6).map((content, index) => {
                        const height = (content.views / 30000) * 100; // Normalize to 100%
                        return (
                          <div key={content.id} className="flex flex-col items-center flex-1 min-w-0">
                            <div className="text-xs text-gray-500 mb-1 truncate w-full text-center">{content.title}</div>
                            <div 
                              className="w-3/4 bg-blue-500 rounded-t hover:bg-blue-600 transition-colors"
                              style={{ height: `${height}%` }}
                            ></div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Audience Demographics */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Audience Demographics</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="relative w-48 h-48">
                {audienceData.map((data, index, arr) => {
                  const startAngle = arr.slice(0, index).reduce((sum, d) => sum + (d.value / 100) * 360, 0);
                  const endAngle = startAngle + (data.value / 100) * 360;
                  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
                  
                  const x1 = 96 + 80 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                  const y1 = 96 + 80 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                  
                  const x2 = 96 + 80 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                  const y2 = 96 + 80 * Math.sin((Math.PI * (endAngle - 90)) / 180);
                  
                  const pathData = `M 96 96 L ${x1} ${y1} A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
                  
                  return (
                    <div key={index} className="absolute inset-0">
                      <svg className="w-full h-full" viewBox="0 0 192 192">
                        <path 
                          d={pathData}
                          fill={COLORS[index % COLORS.length]}
                        />
                      </svg>
                      <div 
                        className="absolute text-xs font-medium text-white"
                        style={{
                          top: `${96 + 50 * Math.cos((Math.PI * ((startAngle + (endAngle - startAngle) / 2) - 90)) / 180)}px`,
                          left: `${96 + 50 * Math.sin((Math.PI * ((startAngle + (endAngle - startAngle) / 2) - 90)) / 180)}px`,
                          transform: 'translate(-50%, -50%)',
                        }}
                      >
                        {data.value}%
                      </div>
                    </div>
                  );
                })}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-full w-16 h-16 flex items-center justify-center">
                  <span className="text-xs font-semibold">100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Types */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Content Types Distribution</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="relative w-48 h-48">
                {contentTypes.map((data, index, arr) => {
                  const startAngle = arr.slice(0, index).reduce((sum, d) => sum + (d.value / 100) * 360, 0);
                  const endAngle = startAngle + (data.value / 100) * 360;
                  const largeArcFlag = endAngle - startAngle > 180 ? 1 : 0;
                  
                  const x1 = 96 + 80 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                  const y1 = 96 + 80 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                  
                  const x2 = 96 + 80 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                  const y2 = 96 + 80 * Math.sin((Math.PI * (endAngle - 90)) / 180);
                  
                  const pathData = `M 96 96 L ${x1} ${y1} A 80 80 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;
                  
                  return (
                    <div key={index} className="absolute inset-0">
                      <svg className="w-full h-full" viewBox="0 0 192 192">
                        <path 
                          d={pathData}
                          fill={CONTENT_COLORS[index % CONTENT_COLORS.length]}
                        />
                      </svg>
                      <div 
                        className="absolute text-xs font-medium text-white"
                        style={{
                          top: `${96 + 50 * Math.cos((Math.PI * ((startAngle + (endAngle - startAngle) / 2) - 90)) / 180)}px`,
                          left: `${96 + 50 * Math.sin((Math.PI * ((startAngle + (endAngle - startAngle) / 2) - 90)) / 180)}px`,
                          transform: 'translate(-50%, -50%)',
                        }}
                      >
                        {data.value}%
                      </div>
                    </div>
                  );
                })}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-full w-16 h-16 flex items-center justify-center">
                  <span className="text-xs font-semibold">100%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Watch Time */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Average Watch Time</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">4m 22s</div>
                <p className="text-gray-600 mt-2">Average per video</p>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Compared to industry average</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Content Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Performing Content</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Content
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Likes
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Comments
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Engagement
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {mockContentPerformance.map((content) => (
                  <tr key={content.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-md flex items-center justify-center">
                          {content.type === 'Video' && <Play className="h-5 w-5 text-gray-600" />}
                          {content.type === 'Playlist' && <Clock className="h-5 w-5 text-gray-600" />}
                          {content.type === 'Podcast' && <Clock className="h-5 w-5 text-gray-600" />}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{content.title}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {content.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {content.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {content.likes}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {content.comments}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900 mr-2">{content.engagement}%</span>
                        {content.engagement > 8 ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <TrendingUp className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Engagement Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Engagement Rate</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">8.2%</p>
                <p className="text-sm text-gray-500">vs 6.5% last month</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Subscriber Growth</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">25</p>
                <p className="text-sm text-gray-500">new this month</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Share Rate</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">3.4%</p>
                <p className="text-sm text-gray-500">vs 2.8% last month</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <Share2 className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;