'use client';

import React, { useState } from 'react';
import { Search, Filter, Shield, AlertTriangle, Check, X, Eye, Clock, Calendar, User, FileText, MoreHorizontal, Download, Upload, RotateCcw } from 'lucide-react';

interface CopyrightClaim {
  id: string;
  title: string;
  thumbnail: string;
  claimType: 'copyright' | 'trademark' | 'other';
  claimant: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected' | 'disputed';
  dateFiled: string;
  dateResolved?: string;
  resolution?: string;
  contentOwner: string;
  videoDuration: string;
  views: number;
  region: string;
  claimAmount?: number;
  reason: string;
  actionTaken?: string;
}

const mockClaims: CopyrightClaim[] = [
  {
    id: 'cc1',
    title: 'Introduction to VisionDesk Platform',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'copyright',
    claimant: 'Content Creator Inc.',
    status: 'pending',
    dateFiled: '2024-12-15',
    contentOwner: 'VisionDesk Team',
    videoDuration: '12:34',
    views: 12500,
    region: 'Global',
    reason: 'Unauthorized use of copyrighted music'
  },
  {
    id: 'cc2',
    title: 'Advanced Analytics Dashboard',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'trademark',
    claimant: 'Brand Name LLC',
    status: 'reviewed',
    dateFiled: '2024-12-14',
    dateResolved: '2024-12-16',
    resolution: 'Claim rejected',
    contentOwner: 'Sarah Williams',
    videoDuration: '8:45',
    views: 8900,
    region: 'US, CA',
    reason: 'Unauthorized use of trademarked logo',
    actionTaken: 'Content removed'
  },
  {
    id: 'cc3',
    title: 'New Feature Release - December 2024',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'copyright',
    claimant: 'Music Publisher Co.',
    status: 'accepted',
    dateFiled: '2024-12-12',
    dateResolved: '2024-12-15',
    resolution: 'Claim accepted',
    contentOwner: 'Michael Chen',
    videoDuration: '10:22',
    views: 21000,
    region: 'Global',
    claimAmount: 150,
    reason: 'Use of copyrighted music without license',
    actionTaken: 'Revenue redirected'
  },
  {
    id: 'cc4',
    title: 'Behind the Scenes - VisionDesk Team',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'copyright',
    claimant: 'Image Licensing Corp.',
    status: 'rejected',
    dateFiled: '2024-12-10',
    dateResolved: '2024-12-12',
    resolution: 'Claim rejected',
    contentOwner: 'Emma Davis',
    videoDuration: '6:15',
    views: 5200,
    region: 'Global',
    reason: 'Fair use of copyrighted image',
    actionTaken: 'Content reinstated'
  },
  {
    id: 'cc5',
    title: 'How to Optimize Your Content Strategy',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'copyright',
    claimant: 'Educational Content Ltd.',
    status: 'disputed',
    dateFiled: '2024-12-08',
    contentOwner: 'David Wilson',
    videoDuration: '15:30',
    views: 18700,
    region: 'Global',
    reason: 'Unauthorized use of educational material',
    actionTaken: 'Content blocked'
  },
  {
    id: 'cc6',
    title: 'Weekly Content Planning Session',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'other',
    claimant: 'Company XYZ',
    status: 'pending',
    dateFiled: '2024-12-05',
    contentOwner: 'James Brown',
    videoDuration: '9:12',
    views: 7800,
    region: 'US',
    reason: 'Unauthorized use of proprietary data',
    claimAmount: 500
  },
  {
    id: 'cc7',
    title: 'Customer Success Story',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'copyright',
    claimant: 'Photography Studio',
    status: 'reviewed',
    dateFiled: '2024-12-03',
    contentOwner: 'Lisa Anderson',
    videoDuration: '11:45',
    views: 15600,
    region: 'Global',
    reason: 'Unauthorized use of copyrighted image',
    actionTaken: 'Content modified'
  },
  {
    id: 'cc8',
    title: 'Upcoming Features Preview',
    thumbnail: '/api/placeholder/320/180',
    claimType: 'trademark',
    claimant: 'Tech Brand Inc.',
    status: 'accepted',
    dateFiled: '2024-12-01',
    dateResolved: '2024-12-03',
    resolution: 'Claim accepted',
    contentOwner: 'Robert Taylor',
    videoDuration: '14:20',
    views: 22500,
    region: 'Global',
    claimAmount: 300,
    reason: 'Unauthorized use of trademarked name',
    actionTaken: 'Revenue redirected'
  }
];

const CopyrightClaimsPage = () => {
  const [claims, setClaims] = useState<CopyrightClaim[]>(mockClaims);
  const [activeTab, setActiveTab] = useState<'pending' | 'reviewed' | 'resolved'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterRegion, setFilterRegion] = useState<string>('all');

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          claim.claimant.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          claim.contentOwner.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'resolved' 
      ? ['accepted', 'rejected'].includes(claim.status) 
      : claim.status === activeTab;
    const matchesStatus = filterStatus === 'all' || claim.status === filterStatus;
    const matchesType = filterType === 'all' || claim.claimType === filterType;
    const matchesRegion = filterRegion === 'all' || claim.region.includes(filterRegion);
    
    return matchesSearch && matchesTab && matchesStatus && matchesType && matchesRegion;
  });

  const pendingClaims = claims.filter(c => c.status === 'pending');
  const reviewedClaims = claims.filter(c => c.status === 'reviewed');
  const resolvedClaims = claims.filter(c => ['accepted', 'rejected'].includes(c.status));

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'reviewed': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'disputed': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'copyright': return 'bg-purple-100 text-purple-800';
      case 'trademark': return 'bg-indigo-100 text-indigo-800';
      case 'other': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleAcceptClaim = (id: string) => {
    setClaims(claims.map(claim => 
      claim.id === id ? { ...claim, status: 'accepted', dateResolved: new Date().toISOString().split('T')[0], resolution: 'Claim accepted' } : claim
    ));
  };

  const handleRejectClaim = (id: string) => {
    setClaims(claims.map(claim => 
      claim.id === id ? { ...claim, status: 'rejected', dateResolved: new Date().toISOString().split('T')[0], resolution: 'Claim rejected' } : claim
    ));
  };

  const handleDisputeClaim = (id: string) => {
    setClaims(claims.map(claim => 
      claim.id === id ? { ...claim, status: 'disputed' } : claim
    ));
  };

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'reviewed', label: 'Reviewed' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'disputed', label: 'Disputed' }
  ];

  const typeOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'copyright', label: 'Copyright' },
    { value: 'trademark', label: 'Trademark' },
    { value: 'other', label: 'Other' }
  ];

  const regionOptions = [
    { value: 'all', label: 'All Regions' },
    { value: 'US', label: 'United States' },
    { value: 'CA', label: 'Canada' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'Global', label: 'Global' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Copyright Claims</h1>
              <p className="text-gray-600 mt-2">Manage copyright claims on your content</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <FileText className="h-4 w-4 mr-2" />
              Report Claim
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
                <p className="text-2xl font-bold text-gray-900">{pendingClaims.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Eye className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Under Review</p>
                <p className="text-2xl font-bold text-gray-900">{reviewedClaims.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-gray-900">{resolvedClaims.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Claims</p>
                <p className="text-2xl font-bold text-gray-900">{claims.length}</p>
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
                  Pending ({pendingClaims.length})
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
                  Under Review ({reviewedClaims.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('resolved')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'resolved'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Check className="h-4 w-4 mr-2" />
                  Resolved ({resolvedClaims.length})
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
                    placeholder="Search claims..."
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
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    {typeOptions.map(option => (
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
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Claims List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Video
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Claimant
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date Filed
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Region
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
                {filteredClaims.map((claim) => (
                  <tr key={claim.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img 
                          src={claim.thumbnail} 
                          alt={claim.title} 
                          className="w-16 h-9 object-cover rounded"
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{claim.title}</div>
                          <div className="text-sm text-gray-500">{claim.videoDuration}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{claim.claimant}</div>
                      <div className="text-sm text-gray-500">Owner: {claim.contentOwner}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getTypeColor(claim.claimType)}`}>
                        {claim.claimType.charAt(0).toUpperCase() + claim.claimType.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(claim.status)}`}>
                        {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(claim.dateFiled).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {claim.region}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {claim.views.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-2">
                        {claim.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleAcceptClaim(claim.id)}
                              className="text-green-600 hover:text-green-900"
                              title="Accept Claim"
                            >
                              <Check className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleRejectClaim(claim.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Reject Claim"
                            >
                              <X className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDisputeClaim(claim.id)}
                              className="text-orange-600 hover:text-orange-900"
                              title="Dispute Claim"
                            >
                              <AlertTriangle className="h-4 w-4" />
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
          {filteredClaims.length === 0 && (
            <div className="p-12 text-center">
              <Shield className="h-12 w-12 text-gray-400 mx-auto" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">No copyright claims found</h3>
              <p className="mt-1 text-sm text-gray-500">
                {searchTerm || filterStatus !== 'all' || filterType !== 'all' || filterRegion !== 'all'
                  ? 'Try adjusting your search or filter to find what you\'re looking for.'
                  : 'There are currently no copyright claims to display.'}
              </p>
              <div className="mt-6">
                <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700">
                  <FileText className="h-4 w-4 mr-2" />
                  Report New Claim
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CopyrightClaimsPage;