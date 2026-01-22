'use client';

import React, { useState } from 'react';
import { BarChart3, Users, MessageCircle, Eye, TrendingUp, Calendar, Download, Filter } from 'lucide-react';

interface AnalyticsData {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
}

interface EngagementData {
  date: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
}

const AnalyticsCreator = () => {
  const [timeRange, setTimeRange] = useState('7d');
  
  const analyticsData: AnalyticsData[] = [
    {
      title: 'Profile Views',
      value: '1,248',
      change: '+12.4%',
      icon: <Eye className="h-6 w-6 text-blue-500" />
    },
    {
      title: 'Connections',
      value: '847',
      change: '+5.2%',
      icon: <Users className="h-6 w-6 text-green-500" />
    },
    {
      title: 'Messages',
      value: '128',
      change: '+8.7%',
      icon: <MessageCircle className="h-6 w-6 text-purple-500" />
    },
    {
      title: 'Engagement Rate',
      value: '4.8%',
      change: '+1.3%',
      icon: <TrendingUp className="h-6 w-6 text-orange-500" />
    }
  ];

  const engagementData: EngagementData[] = [
    { date: 'Mon', views: 120, likes: 45, comments: 12, shares: 8 },
    { date: 'Tue', views: 195, likes: 68, comments: 18, shares: 12 },
    { date: 'Wed', views: 150, likes: 52, comments: 15, shares: 10 },
    { date: 'Thu', views: 220, likes: 85, comments: 22, shares: 15 },
    { date: 'Fri', views: 180, likes: 72, comments: 19, shares: 14 },
    { date: 'Sat', views: 145, likes: 48, comments: 14, shares: 9 },
    { date: 'Sun', views: 175, likes: 65, comments: 17, shares: 11 }
  ];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Creator Analytics</h1>
        <p className="text-gray-600">Track your profile performance and engagement metrics</p>
      </div>

      <div className="mb-6 flex justify-between items-center">
        <div className="flex space-x-2">
          <button 
            className={`px-4 py-2 rounded-lg ${timeRange === '7d' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setTimeRange('7d')}
          >
            Last 7 days
          </button>
          <button 
            className={`px-4 py-2 rounded-lg ${timeRange === '30d' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setTimeRange('30d')}
          >
            Last 30 days
          </button>
          <button 
            className={`px-4 py-2 rounded-lg ${timeRange === '90d' ? 'bg-blue-500 text-white' : 'bg-white text-gray-700 border border-gray-300'}`}
            onClick={() => setTimeRange('90d')}
          >
            Last 90 days
          </button>
        </div>
        <div className="flex space-x-2">
          <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {analyticsData.map((data, index) => (
          <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-gray-500 text-sm">{data.title}</p>
                <h3 className="text-2xl font-bold mt-1">{data.value}</h3>
                <p className="text-green-500 text-sm mt-2">{data.change}</p>
              </div>
              <div className="bg-gray-100 p-3 rounded-lg">
                {data.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Engagement Overview</h3>
          <div className="h-64 flex items-end justify-between space-x-2">
            {engagementData.map((item, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div className="flex flex-col items-center justify-end h-40 w-full">
                  <div 
                    className="w-3/4 bg-blue-500 rounded-t hover:bg-blue-600 transition-colors" 
                    style={{ height: `${item.views / 5}px` }}
                  ></div>
                </div>
                <span className="text-xs text-gray-500 mt-2">{item.date}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold mb-4">Top Performing Content</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h4 className="font-medium">Post Title {item}</h4>
                    <p className="text-sm text-gray-500">Published 2 days ago</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{Math.floor(Math.random() * 1000) + 500} views</p>
                  <p className="text-sm text-gray-500">+{Math.floor(Math.random() * 20) + 5}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold mb-4">Audience Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h4 className="font-medium mb-3">Top Locations</h4>
            <ul className="space-y-2">
              {['United States', 'India', 'United Kingdom', 'Canada', 'Australia'].map((location, index) => (
                <li key={index} className="flex justify-between">
                  <span>{location}</span>
                  <span className="text-gray-500">{Math.floor(Math.random() * 30) + 10}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3">Industry</h4>
            <ul className="space-y-2">
              {['Technology', 'Marketing', 'Finance', 'Healthcare', 'Education'].map((industry, index) => (
                <li key={index} className="flex justify-between">
                  <span>{industry}</span>
                  <span className="text-gray-500">{Math.floor(Math.random() * 25) + 15}%</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-3">Seniority Level</h4>
            <ul className="space-y-2">
              {['Executive', 'Manager', 'Senior', 'Mid-level', 'Entry-level'].map((level, index) => (
                <li key={index} className="flex justify-between">
                  <span>{level}</span>
                  <span className="text-gray-500">{Math.floor(Math.random() * 20) + 10}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsCreator;