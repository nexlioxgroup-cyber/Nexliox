'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, Download, Upload, Edit3, Play, Eye, MessageCircle, ThumbsUp, MoreHorizontal, Calendar, FileText, Clock, User, TrendingUp, TrendingDown } from 'lucide-react';

interface Subtitle {
  id: string;
  title: string;
  language: string;
  status: 'active' | 'inactive' | 'draft' | 'pending';
  duration: string;
  wordCount: number;
  publishDate: string;
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
  contentTitle: string;
  lastEdited: string;
}

const mockSubtitles: Subtitle[] = [
  {
    id: 's1',
    title: 'English Subtitles',
    language: 'English',
    status: 'active',
    duration: '12:45',
    wordCount: 1245,
    publishDate: '2024-12-15',
    views: 12543,
    likes: 842,
    comments: 42,
    engagementRate: 8.2,
    contentTitle: 'Introduction to VisionDesk Platform',
    lastEdited: '2024-12-15'
  },
  {
    id: 's2',
    title: 'Spanish Subtitles',
    language: 'Spanish',
    status: 'active',
    duration: '12:45',
    wordCount: 1320,
    publishDate: '2024-12-14',
    views: 12543,
    likes: 756,
    comments: 38,
    engagementRate: 7.8,
    contentTitle: 'Introduction to VisionDesk Platform',
    lastEdited: '2024-12-14'
  },
  {
    id: 's3',
    title: 'French Subtitles',
    language: 'French',
    status: 'inactive',
    duration: '18:22',
    wordCount: 1890,
    publishDate: '2024-12-12',
    views: 8921,
    likes: 654,
    comments: 28,
    engagementRate: 7.3,
    contentTitle: 'Advanced Analytics Dashboard',
    lastEdited: '2024-12-10'
  },
  {
    id: 's4',
    title: 'German Subtitles',
    language: 'German',
    status: 'active',
    duration: '8:34',
    wordCount: 980,
    publishDate: '2024-12-10',
    views: 15672,
    likes: 1203,
    comments: 67,
    engagementRate: 11.5,
    contentTitle: 'New Feature Release - December 2024',
    lastEdited: '2024-12-09'
  },
  {
    id: 's5',
    title: 'Japanese Subtitles',
    language: 'Japanese',
    status: 'draft',
    duration: '5:45',
    wordCount: 650,
    publishDate: '2024-12-08',
    views: 5432,
    likes: 321,
    comments: 15,
    engagementRate: 6.8,
    contentTitle: 'Behind the Scenes - VisionDesk Team',
    lastEdited: '2024-12-08'
  },
  {
    id: 's6',
    title: 'Chinese Subtitles',
    language: 'Chinese',
    status: 'pending',
    duration: '15:12',
    wordCount: 1680,
    publishDate: '2024-12-05',
    views: 7890,
    likes: 543,
    comments: 32,
    engagementRate: 7.1,
    contentTitle: 'How to Optimize Your Content Strategy',
    lastEdited: '2024-12-05'
  },
  {
    id: 's7',
    title: 'Korean Subtitles',
    language: 'Korean',
    status: 'active',
    duration: '10:28',
    wordCount: 1120,
    publishDate: '2024-12-03',
    views: 11234,
    likes: 789,
    comments: 45,
    engagementRate: 8.5,
    contentTitle: 'Weekly Content Planning Session',
    lastEdited: '2024-12-02'
  },
  {
    id: 's8',
    title: 'Portuguese Subtitles',
    language: 'Portuguese',
    status: 'inactive',
    duration: '22:15',
    wordCount: 2450,
    publishDate: '2024-12-01',
    views: 8765,
    likes: 543,
    comments: 29,
    engagementRate: 7.2,
    contentTitle: 'Customer Success Story',
    lastEdited: '2024-11-30'
  }
];

const SubtitlesPage = () => {
  const [subtitles, setSubtitles] = useState<Subtitle[]>(mockSubtitles);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLanguage, setFilterLanguage] = useState<string>('all');
  const [filterContent, setFilterContent] = useState<string>('all');

  const filteredSubtitles = subtitles.filter(subtitle => {
    const matchesSearch = subtitle.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          subtitle.contentTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || subtitle.status === filterStatus;
    const matchesLanguage = filterLanguage === 'all' || subtitle.language === filterLanguage;
    const matchesContent = filterContent === 'all' || subtitle.contentTitle === filterContent;
    
    return matchesSearch && matchesStatus && matchesLanguage && matchesContent;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const languages = Array.from(new Set(subtitles.map(subtitle => subtitle.language)));
  const contentTitles = Array.from(new Set(subtitles.map(subtitle => subtitle.contentTitle)));

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Subtitles</h1>
          <p className="text-gray-600 mt-2">Manage and edit subtitles for your content</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Subtitles</p>
                <p className="text-2xl font-bold text-gray-900">{subtitles.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Views</p>
                <p className="text-2xl font-bold text-gray-900">{subtitles.reduce((sum, subtitle) => sum + subtitle.views, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <ThumbsUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{subtitles.reduce((sum, subtitle) => sum + subtitle.likes, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <MessageCircle className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{subtitles.reduce((sum, subtitle) => sum + subtitle.comments, 0).toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search subtitles..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="draft">Draft</option>
                  <option value="pending">Pending</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterLanguage}
                  onChange={(e) => setFilterLanguage(e.target.value)}
                >
                  <option value="all">All Languages</option>
                  {languages.map(language => (
                    <option key={language} value={language}>{language}</option>
                  ))}
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterContent}
                  onChange={(e) => setFilterContent(e.target.value)}
                >
                  <option value="all">All Content</option>
                  {contentTitles.map(title => (
                    <option key={title} value={title}>{title}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                <Upload className="h-4 w-4" />
                Upload Subtitles
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
                <Plus className="h-4 w-4" />
                New Subtitles
              </button>
            </div>
          </div>
        </div>

        {/* Subtitles List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Subtitles
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Language
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Duration
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Word Count
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Engagement
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSubtitles.map((subtitle) => (
                  <tr key={subtitle.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                          <FileText className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{subtitle.title}</div>
                          <div className="text-sm text-gray-500">{subtitle.contentTitle}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subtitle.language}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(subtitle.status)}`}>
                        {subtitle.status.charAt(0).toUpperCase() + subtitle.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subtitle.duration}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {subtitle.wordCount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900 mr-2">{subtitle.engagementRate}%</span>
                        {subtitle.engagementRate > 7 ? (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-red-500" />
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        {subtitle.views.toLocaleString()} views
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-blue-600 hover:text-blue-900 mr-3">Edit</button>
                      <button className="text-green-600 hover:text-green-900 mr-3">Download</button>
                      <button className="text-gray-600 hover:text-gray-900">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredSubtitles.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <FileText className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No subtitles found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterLanguage !== 'all' || filterContent !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by creating your first subtitles.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Create Subtitles
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubtitlesPage;