'use client';

import React, { useState } from 'react';
import { ShoppingCart, Package, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Filter, Search, Bell, Settings, Menu, Grid, BarChart3, PieChart, LineChart, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, X, MoreHorizontal } from 'lucide-react';

interface SalesData {
  date: string;
  revenue: number;
  orders: number;
  customers: number;
}

interface ProductPerformance {
  id: string;
  name: string;
  category: string;
  sales: number;
  revenue: number;
  stock: number;
}

interface CustomerData {
  name: string;
  value: number;
}

const mockSalesData: SalesData[] = [
  { date: 'Dec 1', revenue: 1200, orders: 15, customers: 12 },
  { date: 'Dec 2', revenue: 1800, orders: 22, customers: 18 },
  { date: 'Dec 3', revenue: 2100, orders: 28, customers: 22 },
  { date: 'Dec 4', revenue: 1900, orders: 24, customers: 20 },
  { date: 'Dec 5', revenue: 2500, orders: 32, customers: 28 },
  { date: 'Dec 6', revenue: 3200, orders: 42, customers: 35 },
  { date: 'Dec 7', revenue: 2800, orders: 36, customers: 30 },
  { date: 'Dec 8', revenue: 3500, orders: 45, customers: 40 },
  { date: 'Dec 9', revenue: 4100, orders: 52, customers: 45 },
  { date: 'Dec 10', revenue: 3800, orders: 48, customers: 42 },
  { date: 'Dec 11', revenue: 4200, orders: 55, customers: 48 },
  { date: 'Dec 12', revenue: 4500, orders: 58, customers: 52 },
  { date: 'Dec 13', revenue: 5100, orders: 65, customers: 58 },
  { date: 'Dec 14', revenue: 4800, orders: 62, customers: 55 },
  { date: 'Dec 15', revenue: 5200, orders: 68, customers: 60 },
];

const mockProductPerformance: ProductPerformance[] = [
  { id: '1', name: 'Wireless Headphones', category: 'Electronics', sales: 128, revenue: 16637.12, stock: 45 },
  { id: '2', name: 'Smart Watch', category: 'Electronics', sales: 95, revenue: 19099.05, stock: 23 },
  { id: '3', name: 'Cotton T-Shirt', category: 'Clothing', sales: 210, revenue: 5247.90, stock: 120 },
  { id: '4', name: 'Coffee Maker', category: 'Home', sales: 78, revenue: 6239.22, stock: 32 },
  { id: '5', name: 'Running Shoes', category: 'Footwear', sales: 142, revenue: 12778.78, stock: 56 },
  { id: '6', name: 'Gaming Mouse', category: 'Electronics', sales: 87, revenue: 5219.13, stock: 0 },
  { id: '7', name: 'Yoga Mat', category: 'Sports', sales: 65, revenue: 1943.35, stock: 78 },
  { id: '8', name: 'Desk Lamp', category: 'Home', sales: 52, revenue: 2079.48, stock: 43 },
];

const customerData: CustomerData[] = [
  { name: 'New York', value: 25 },
  { name: 'California', value: 20 },
  { name: 'Texas', value: 15 },
  { name: 'Florida', value: 12 },
  { name: 'Illinois', value: 10 },
  { name: 'Pennsylvania', value: 8 },
  { name: 'Other', value: 10 },
];

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B'];

const AnalyticsPage = () => {
  const [timeRange, setTimeRange] = useState<string>('15d');
  const [selectedMetric, setSelectedMetric] = useState<string>('revenue');

  const totalRevenue = mockSalesData.reduce((sum, day) => sum + day.revenue, 0);
  const totalOrders = mockSalesData.reduce((sum, day) => sum + day.orders, 0);
  const totalCustomers = mockSalesData.reduce((sum, day) => sum + day.customers, 0);
  const totalProducts = mockProductPerformance.length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
              <p className="text-gray-600 mt-2">Track and analyze your store performance</p>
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
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</p>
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
                <ShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{totalOrders}</p>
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
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">New Customers</p>
                <p className="text-2xl font-bold text-gray-900">{totalCustomers}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  5.2% from last period
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <Package className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{totalProducts}</p>
                <p className="text-sm text-green-600 flex items-center mt-1">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  3.1% from last period
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Revenue Over Time Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Revenue Over Time</h2>
              <div className="flex items-center">
                <Filter className="h-4 w-4 text-gray-400 mr-2" />
                <select 
                  className="text-sm border-0 focus:ring-0"
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                >
                  <option value="revenue">Revenue</option>
                  <option value="orders">Orders</option>
                  <option value="customers">Customers</option>
                </select>
              </div>
            </div>
            <div className="h-80">
              <div className="h-full flex flex-col">
                <div className="flex-1 relative">
                  <div className="absolute inset-0 flex flex-col justify-between">
                    {[0, 25, 50, 75, 100].map((value) => (
                      <div key={value} className="flex items-center text-xs text-gray-400">
                        <div className="w-8 text-right pr-2">
                          {selectedMetric === 'revenue' ? `$${(value * 100).toLocaleString()}` : 
                           selectedMetric === 'orders' ? value * 5 : value * 2}
                        </div>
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
                          points={`0,${100 - (mockSalesData[0]?.[selectedMetric as keyof SalesData] as number) / (selectedMetric === 'revenue' ? 50 : selectedMetric === 'orders' ? 2 : 1)} ${mockSalesData.map((d, i) => `${(i * 100) / (mockSalesData.length - 1)},${100 - (d[selectedMetric as keyof SalesData] as number) / (selectedMetric === 'revenue' ? 50 : selectedMetric === 'orders' ? 2 : 1)}`).join(' ')}`}
                        />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 px-4">
                  {mockSalesData.map((data, index) => (
                    <div key={index} className="text-center">{data.date}</div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top Performing Products */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Top Performing Products</h2>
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
                      {mockProductPerformance.slice(0, 6).map((product, index) => {
                        const height = (product.revenue / 20000) * 100; // Normalize to 100%
                        return (
                          <div key={product.id} className="flex flex-col items-center flex-1 min-w-0">
                            <div className="text-xs text-gray-500 mb-1 truncate w-full text-center">{product.name}</div>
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
          {/* Customer Location */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Customer Location</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="relative w-48 h-48">
                {customerData.map((data, index, arr) => {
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

          {/* Conversion Rates */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Conversion Rates</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">4.2%</div>
                <p className="text-gray-600 mt-2">Conversion Rate</p>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '4.2%' }}></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Compared to industry average</p>
                </div>
              </div>
            </div>
          </div>

          {/* Average Order Value */}
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Average Order Value</h2>
            <div className="h-64 flex items-center justify-center">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900">$76.47</div>
                <p className="text-gray-600 mt-2">Average per order</p>
                <div className="mt-4">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div className="bg-green-600 h-2.5 rounded-full" style={{ width: '76%' }}></div>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">Compared to last month</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Top Products Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Products</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Sales
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {mockProductPerformance.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.category}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {product.sales}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      ${product.revenue.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">{product.stock}</div>
                      {product.stock < 10 && (
                        <div className="text-xs text-red-600">Low stock</div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Performance Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Acquisition Cost</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">$24.50</p>
                <p className="text-sm text-gray-500">vs $28.30 last month</p>
              </div>
              <div className="p-3 bg-green-100 rounded-lg">
                <TrendingDown className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Lifetime Value</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">$342.80</p>
                <p className="text-sm text-gray-500">vs $315.20 last month</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Return Rate</h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">2.3%</p>
                <p className="text-sm text-gray-500">vs 3.1% last month</p>
              </div>
              <div className="p-3 bg-purple-100 rounded-lg">
                <TrendingDown className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;