'use client';

import React, { useState } from 'react';
import { Search, Filter, Fingerprint, AlertTriangle, Check, X, Eye, Clock, Calendar, User, FileText, MoreHorizontal, Download, Upload, RotateCcw, Shield, Play, Pause } from 'lucide-react';

interface ContentMatch {
  id: string;
  title: string;
  thumbnail: string;
  matchType: 'full' | 'partial' | 'near' | 'audio';
  matchPercentage: number;
  status: 'pending' | 'reviewed' | 'claimed' | 'rejected' | 'ignored';
  dateDetected: string;
  duration: string;
  views: number;
  uploader: string;
  contentOwner: string;
  region: string;
  claimStatus?: string;
  originalVideoId: string;
  matchedVideoId: string;
  matchDuration: string;
}

const mockMatches: ContentMatch[] = [
  {
    id: 'cm1',
    title: 'Cover of Popular Song - Original Artist',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'full',
    matchPercentage: 98,
    status: 'pending',
    dateDetected: '2024-12-15',
    duration: '3:45',
    views: 125000,
    uploader: 'MusicFan123',
    contentOwner: 'Original Artist',
    region: 'Global',
    originalVideoId: 'ov123',
    matchedVideoId: 'mv456',
    matchDuration: '3:45'
  },
  {
    id: 'cm2',
    title: 'Tutorial Using My Software - Creator Name',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'partial',
    matchPercentage: 65,
    status: 'reviewed',
    dateDetected: '2024-12-14',
    duration: '12:30',
    views: 89000,
    uploader: 'TechTutor',
    contentOwner: 'Software Company',
    region: 'US, CA, GB',
    originalVideoId: 'ov124',
    matchedVideoId: 'mv457',
    matchDuration: '2:15'
  },
  {
    id: 'cm3',
    title: 'Remix of Hit Song - DJ Mix',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'audio',
    matchPercentage: 87,
    status: 'claimed',
    dateDetected: '2024-12-12',
    duration: '4:20',
    views: 520000,
    uploader: 'DJRemix',
    contentOwner: 'Record Label',
    region: 'Global',
    claimStatus: 'Revenue redirected',
    originalVideoId: 'ov125',
    matchedVideoId: 'mv458',
    matchDuration: '4:20'
  },
  {
    id: 'cm4',
    title: 'Educational Content - Similar Topic',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'partial',
    matchPercentage: 45,
    status: 'ignored',
    dateDetected: '2024-12-10',
    duration: '15:22',
    views: 18000,
    uploader: 'EduCreator',
    contentOwner: 'Educational Channel',
    region: 'Global',
    originalVideoId: 'ov126',
    matchedVideoId: 'mv459',
    matchDuration: '1:30'
  },
  {
    id: 'cm5',
    title: 'Gameplay Using My Assets - Gamer Name',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'full',
    matchPercentage: 92,
    status: 'pending',
    dateDetected: '2024-12-08',
    duration: '22:10',
    views: 350000,
    uploader: 'GameStreamer',
    contentOwner: 'Game Developer',
    region: 'Global',
    originalVideoId: 'ov127',
    matchedVideoId: 'mv460',
    matchDuration: '22:10'
  },
  {
    id: 'cm6',
    title: 'News Clip - Same Source',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'full',
    matchPercentage: 99,
    status: 'reviewed',
    dateDetected: '2024-12-05',
    duration: '5:15',
    views: 98000,
    uploader: 'NewsChannel',
    contentOwner: 'News Network',
    region: 'US',
    originalVideoId: 'ov128',
    matchedVideoId: 'mv461',
    matchDuration: '5:15'
  },
  {
    id: 'cm7',
    title: 'Tutorial Following My Method',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'partial',
    matchPercentage: 72,
    status: 'claimed',
    dateDetected: '2024-12-03',
    duration: '18:45',
    views: 42000,
    uploader: 'HowToGuru',
    contentOwner: 'Method Creator',
    region: 'Global',
    claimStatus: 'Content blocked',
    originalVideoId: 'ov129',
    matchedVideoId: 'mv462',
    matchDuration: '12:30'
  },
  {
    id: 'cm8',
    title: 'Similar Artwork - Different Artist',
    thumbnail: '/api/placeholder/320/180',
    matchType: 'near',
    matchPercentage: 58,
    status: 'rejected',
    dateDetected: '2024-12-01',
    duration: '8:30',
    views: 15600,
    uploader: 'ArtCreator',
    contentOwner: 'Original Artist',
    region: 'Global',
    originalVideoId: 'ov130',
    matchedVideoId: 'mv463',
    matchDuration: '1:45'
  }
];

const ContentIDMatchesPage = () => {
  const [matches, setMatches] = useState<ContentMatch[]>(mockMatches);
  const [activeTab, setActiveTab] = useState<'pending' | 'reviewed' | 'claimed'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterMatchType, setFilterMatchType] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('date');

  const filteredMatches = matches.filter(match => {
    const matchesSearch = match.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          match.uploader.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          match.contentOwner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'claimed' 
      ? match.status === 'claimed' 
      : match.status === activeTab;
    const matchesStatus = filterStatus === 'all' || match.status === filterStatus;
    const matchesType = filterMatchType === 'all' || match.matchType === filterMatchType;
    const matchesRegion = filterRegion === 'all' || match.region.includes(filterRegion);
    
    return matchesSearch && matchesTab && matchesStatus && matchesType && matchesRegion;
  });

  const sortedMatches = [...filteredMatches].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(b.dateDetected).getTime() - new Date(a.dateDetected).getTime();
    } else if (sortBy === 'views') {
      return b.views - a.views;
    } else if (sortBy === 'match') {
      return b.matchPercentage - a.matchPercentage;
    }
    return 0;
  });

  const pendingMatches = matches.filter(m => m.status === 'pending');
  const reviewedMatches = matches.filter(m => m.status === 'reviewed');
  const claimedMatches = matches.filter(m => m.status === 'claimed');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      case 'claimed': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'ignored': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getMatchTypeColor = (type: string) => {
    switch (type) {
      case 'full': return 'bg-purple-100 text-purple-800';
      case 'partial': return 'bg-indigo-100 text-indigo-800';
      case 'near': return 'bg-blue-100 text-blue-800';
      case 'audio': return 'bg-teal-100 text-teal-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleClaimMatch = (id: string) => {
    setMatches(matches.map(match => 
      match.id === id ? { ...match, status: 'claimed' } : match
    ));
  };

  const handleRejectMatch = (id: string) => {
    setMatches(matches.map(match => 
      match.id === id ? { ...match, status: 'rejected' } : match
    ));
  };

  const handleIgnoreMatch = (id: string) => {
    setMatches(matches.map(match => 
      match.id === id ? { ...match, status: 'ignored' } : match
    ));
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'reviewed', label: 'Reviewed' },
    { value: 'claimed', label: 'Claimed' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'ignored', label: 'Ignored' }
  ];

  const matchTypeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'full', label: 'Full Match' },
    { value: 'partial', label: 'Partial Match' },
    { value: 'near', label: 'Near Match' },
    { value: 'audio', label: 'Audio Match' }
  ];

  const regionOptions = [
    { value: 'all', label: 'All Regions' },
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'Global', label: 'Global' }
  ];

  const sortOptions = [
    { value: 'date', label: 'Date Detected' },
    { value: 'views', label: 'Views' },
    { value: 'match', label: 'Match Percentage' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Content ID Matches</h1>
              <p className="text-gray-600 mt-2">Manage content matches detected by Content ID system</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Shield className="h-4 w-4 mr-2" />
              Content ID Dashboard
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{pendingMatches.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Reviewed</p>
                <p className="text-2xl font-bold text-gray-900">{reviewedMatches.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Claimed</p>
                <p className="text-2xl font-bold text-gray-900">{claimedMatches.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Fingerprint className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Matches</p>
                <p className="text-2xl font-bold text-gray-900">{matches.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'pending'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending ({pendingMatches.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('reviewed')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'reviewed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Eye className="h-4 w-4 mr-2" />
                  Reviewed ({reviewedMatches.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('claimed')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'claimed'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Check className="h-4 w-4 mr-2" />
                  Claimed ({claimedMatches.length})
                </div>
              </button>
            </nav>
          </div>

          {/* Search and Filter Controls */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex flex-col sm:flex-row gap-4 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <input
                    type="text"
                    placeholder="Search matches..."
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
                    {statusOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterMatchType}
                    onChange={(e) => setFilterMatchType(e.target.value)}
                  >
                    {matchTypeOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={filterRegion}
                    onChange={(e) => setFilterRegion(e.target.value)}
                  >
                    {regionOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                  <select
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    {sortOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Matches List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Match
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Match Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Match %
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Detected
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Uploader
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Views
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {sortedMatches.map((match) => (
                  <tr key={match.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={match.thumbnail} 
                          alt={match.title} 
                          className="w-16 h-9 object-cover rounded"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{match.title}</div>
                          <div className="text-sm text-gray-500">{match.duration}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getMatchTypeColor(match.matchType)}`}>
                        {match.matchType.charAt(0).toUpperCase() + match.matchType.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className={`h-2 rounded-full ${
                              match.matchPercentage > 75 ? 'bg-red-600' : 
                              match.matchPercentage > 50 ? 'bg-yellow-500' : 'bg-green-500'
                            }`}
                            style={{ width: `${match.matchPercentage}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium">{match.matchPercentage}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(match.status)}`}>
                        {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(match.dateDetected).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {match.uploader}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {match.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {match.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleClaimMatch(match.id)}
                              className="text-green-600 hover:text-green-900"
                              title="Claim Match"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleRejectMatch(match.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Reject Match"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleIgnoreMatch(match.id)}
                              className="text-gray-600 hover:text-gray-900"
                              title="Ignore Match"
                            >
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        )}
                        <button className="text-blue-600 hover:text-blue-900">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Empty State */}
          {sortedMatches.length === 0 && (
            <div className="p-12 text-center">
              <Fingerprint className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No content ID matches found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterMatchType !== 'all' || filterRegion !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'There are currently no content ID matches to display.'}
              </p>
              <div className="mt-6">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <Shield className="h-4 w-4 mr-2" />
                  Content ID Dashboard
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContentIDMatchesPage;