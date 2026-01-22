'use client';

import React from 'react';
import { Users, MessageCircle, TrendingUp, Calendar, Bell, Settings, Plus, Search, Filter, Activity } from 'lucide-react';
import StatCard from './components/StatCard';
import RecentActivity from './components/RecentActivity';
import NotificationItem from './components/NotificationItem';
import EventItem from './components/EventItem';

const HiveSphereDashboardPage = () => {
  // Mock data for the dashboard
  const communityStats = [
    { name: 'Total Members', value: '12.4K', change: '+12%', icon: Users },
    { name: 'Active Today', value: '3.2K', change: '+5%', icon: Activity },
    { name: 'New Posts', value: '142', change: '+8%', icon: MessageCircle },
    { name: 'Engagement', value: '84%', change: '+3%', icon: TrendingUp },
  ];

  const recentActivities = [
    { id: 1, user: 'Alex Johnson', action: 'created a new poll', time: '2 min ago' },
    { id: 2, user: 'Sam Smith', action: 'commented on your post', time: '15 min ago' },
    { id: 3, user: 'Taylor Brown', action: 'joined the community', time: '1 hour ago' },
    { id: 4, user: 'Jordan Lee', action: 'shared a post', time: '2 hours ago' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">HiveSphere Dashboard</h1>
            <p className="text-gray-600 mt-2">Welcome back! Here's what's happening in your communities.</p>
          </div>
          <div className="flex space-x-4">
            <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
              <Plus className="w-4 h-4" />
              <span>New Post</span>
            </button>
            <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {communityStats.map((stat, index) => (
            <StatCard 
              key={index} 
              name={stat.name} 
              value={stat.value} 
              change={stat.change} 
              icon={stat.icon} 
            />
          ))}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activities */}
          <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Recent Activities</h2>
              <button className="flex items-center space-x-1 text-blue-600 hover:text-blue-800">
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
            </div>
            <RecentActivity activities={recentActivities} />
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            {/* Notifications */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">Notifications</h3>
                <button className="text-blue-600 text-sm">View all</button>
              </div>
              <div className="space-y-3">
                <NotificationItem 
                  icon={Bell} 
                  iconColor="text-yellow-600" 
                  bgColor="bg-yellow-100" 
                  title="New member joined your community" 
                  time="5 min ago" 
                />
                <NotificationItem 
                  icon={MessageCircle} 
                  iconColor="text-green-600" 
                  bgColor="bg-green-100" 
                  title="New comment on your post" 
                  time="25 min ago" 
                />
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-medium">Upcoming Events</h3>
                <button className="text-blue-600 text-sm">View all</button>
              </div>
              <div className="space-y-3">
                <EventItem 
                  icon={Calendar} 
                  iconColor="text-purple-600" 
                  bgColor="bg-purple-100" 
                  title="Community Meetup" 
                  time="Today, 6:00 PM" 
                />
                <EventItem 
                  icon={Calendar} 
                  iconColor="text-blue-600" 
                  bgColor="bg-blue-100" 
                  title="Weekly Discussion" 
                  time="Tomorrow, 7:00 PM" 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereDashboardPage;