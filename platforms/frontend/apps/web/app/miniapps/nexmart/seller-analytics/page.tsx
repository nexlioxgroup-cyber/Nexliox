'use client';

import React, { useState } from 'react';
import { BarChart3, TrendingUp, DollarSign, ShoppingCart, Users, Eye, Calendar, Filter, Download, BarChart2, PieChart, Activity } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  color: string;
}

const MetricCard = ({ title, value, change, icon, color }: MetricCardProps) => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm font-medium">{title}</p>
        <p className="text-2xl font-bold mt-1">{value}</p>
        <p className={`text-sm mt-1 ${change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
          {change} from last period
        </p>
      </div>
      <div className={`p-3 rounded-full ${color}`}>
        {icon}
      </div>
    </div>
  </div>
);

interface ChartCardProps {
  title: string;
  children: React.ReactNode;
}

const ChartCard = ({ title, children }: ChartCardProps) => (
  <div className="bg-white rounded-lg shadow p-6">
    <h3 className="font-semibold text-lg mb-4">{title}</h3>
    {children}
  </div>
);

const SellerAnalytics = () => {
  const [timeRange, setTimeRange] = useState('30d');

  // Mock data for metrics
  const metrics = [
    {
      title: 'Total Sales',
      value: '$42,567',
      change: '+12.5%',
      icon: <DollarSign className="h-6 w-6 text-white" />,
      color: 'bg-blue-500'
    },
    {
      title: 'Orders',
      value: '1,248',
      change: '+8.2%',
      icon: <ShoppingCart className="h-6 w-6 text-white" />,
      color: 'bg-green-500'
    },
    {
      title: 'Conversion Rate',
      value: '4.2%',
      change: '+1.8%',
      icon: <TrendingUp className="h-6 w-6 text-white" />,
      color: 'bg-purple-500'
    },
    {
      title: 'Unique Visitors',
      value: '24,891',
      change: '+5.7%',
      icon: <Users className="h-6 w-6 text-white" />,
      color: 'bg-orange-500'
    }
  ];

  // Mock data for charts
  const salesData = [
    { name: 'Jan', sales: 4000, orders: 240 },
    { name: 'Feb', sales: 3000, orders: 138 },
    { name: 'Mar', sales: 2000, orders: 980 },
    { name: 'Apr', sales: 2780, orders: 390 },
    { name: 'May', sales: 1890, orders: 480 },
    { name: 'Jun', sales: 2390, orders: 380 },
  ];

  const topProducts = [
    { name: 'Wireless Headphones', sales: 1248, revenue: 31200 },
    { name: 'Smart Watch', sales: 982, revenue: 29460 },
    { name: 'Bluetooth Speaker', sales: 756, revenue: 18900 },
    { name: 'Phone Case', sales: 632, revenue: 6320 },
    { name: 'Laptop Stand', sales: 521, revenue: 10420 },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Seller Analytics</h1>
              <p className="text-gray-600 mt-2">Track your sales performance and business metrics</p>
            </div>
            <div className="flex items-center space-x-4">
              <select 
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="border border-gray-300 rounded-md px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7d">Last 7 days</option>
                <option value="30d">Last 30 days</option>
                <option value="90d">Last 90 days</option>
                <option value="1y">Last year</option>
              </select>
              <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700">
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <MetricCard
              key={index}
              title={metric.title}
              value={metric.value}
              change={metric.change}
              icon={metric.icon}
              color={metric.color}
            />
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Sales Trend Chart */}
          <ChartCard title="Sales Trend">
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
              <BarChart2 className="h-16 w-16 text-gray-400" />
              <p className="ml-4 text-gray-500">Sales trend visualization</p>
            </div>
          </ChartCard>

          {/* Orders Trend Chart */}
          <ChartCard title="Orders Trend">
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
              <Activity className="h-16 w-16 text-gray-400" />
              <p className="ml-4 text-gray-500">Orders trend visualization</p>
            </div>
          </ChartCard>
        </div>

        {/* Performance Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Top Selling Products */}
          <ChartCard title="Top Selling Products">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sales</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {topProducts.map((product, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{product.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{product.sales}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${product.revenue.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ChartCard>

          {/* Traffic Sources */}
          <ChartCard title="Traffic Sources">
            <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
              <PieChart className="h-16 w-16 text-gray-400" />
              <p className="ml-4 text-gray-500">Traffic sources visualization</p>
            </div>
          </ChartCard>
        </div>

        {/* Recent Activity */}
        <ChartCard title="Recent Activity">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Event</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Jan 15, 2024</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">New Order</td>
                  <td className="px-6 py-4 text-sm text-gray-500">Wireless Headphones - $25</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Jan 14, 2024</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Product Review</td>
                  <td className="px-6 py-4 text-sm text-gray-500">Smart Watch - 5 stars</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Jan 13, 2024</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Inventory Update</td>
                  <td className="px-6 py-4 text-sm text-gray-500">Bluetooth Speaker - 50 units added</td>
                </tr>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Jan 12, 2024</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">Promotion</td>
                  <td className="px-6 py-4 text-sm text-gray-500">Phone Case - 20% off</td>
                </tr>
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default SellerAnalytics;