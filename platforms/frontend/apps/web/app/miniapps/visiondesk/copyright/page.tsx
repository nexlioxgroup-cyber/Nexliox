'use client';

import React, { useState } from 'react';
import { Eye, Heart, MessageCircle, Share, Users, DollarSign, Calendar, Clock, Play, Video, Image, Music, Calendar as CalendarIcon, Bell, Settings, Filter, Search, AlertTriangle, FileText, Shield, FileCheck } from 'lucide-react';

const CopyrightPage = () => {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Copyright</h1>
            <p className="text-gray-600 mt-2">Manage copyright claims and disputes</p>
          </div>
          <div className="flex space-x-3">
            <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
              <Search className="w-5 h-5 mr-2" />
              Search
            </button>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <FileText className="w-5 h-5 mr-2" />
              Report Infringement
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <div className="flex">
              {['overview', 'claims', 'matches', 'disputes', 'appeals'].map((tab) => (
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
              <div className="space-y-6">
                <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-xl font-semibold mb-4">Copyright Overview</h2>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <div className="p-3 bg-blue-100 rounded-lg mr-4">
                          <FileCheck className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-700">Active Claims</h3>
                          <p className="text-2xl font-bold">12</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <div className="p-3 bg-green-100 rounded-lg mr-4">
                          <Shield className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-700">Resolved</h3>
                          <p className="text-2xl font-bold">45</p>
                        </div>
                      </div>
                    </div>
                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <div className="p-3 bg-yellow-100 rounded-lg mr-4">
                          <AlertTriangle className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-700">Pending Disputes</h3>
                          <p className="text-2xl font-bold">3</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                  <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Type
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Content
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap">2023-10-15</td>
                          <td className="px-6 py-4 whitespace-nowrap">Claim</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                              Resolved
                            </span>
                          </td>
                          <td className="px-6 py-4">Video ID: abc123</td>
                        </tr>
                        <tr>
                          <td className="px-6 py-4 whitespace-nowrap">2023-10-10</td>
                          <td className="px-6 py-4 whitespace-nowrap">Dispute</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                              Pending
                            </span>
                          </td>
                          <td className="px-6 py-4">Video ID: def456</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'claims' && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Copyright Claims</h2>
                <p>Manage copyright claims against your content.</p>
              </div>
            )}

            {activeTab === 'matches' && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Content ID Matches</h2>
                <p>View content that matches your copyrighted material.</p>
              </div>
            )}

            {activeTab === 'disputes' && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Disputes</h2>
                <p>Manage disputes for copyright claims made against your content.</p>
              </div>
            )}

            {activeTab === 'appeals' && (
              <div className="bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-semibold mb-4">Appeals</h2>
                <p>Track appeals for resolved copyright issues.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CopyrightPage;