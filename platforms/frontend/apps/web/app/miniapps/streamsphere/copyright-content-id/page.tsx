'use client';

import React, { useState } from 'react';
import { AlertTriangle, Shield, FileText, Clock, CheckCircle, XCircle, Filter, Search, Eye, DollarSign, Users } from 'lucide-react';

// Mock data for copyright claims
const mockCopyrightClaims = [
  {
    id: '1',
    title: 'Next.js 14: What\'s New and Exciting',
    videoId: 'v1234567890',
    claimant: 'Music Provider Inc.',
    status: 'active',
    type: 'Content ID',
    date: '2023-11-20',
    views: '125K',
    revenue: '$12.45',
    action: 'Monetize',
    resolved: false,
  },
  {
    id: '2',
    title: 'Building a Real-time Chat App with WebSockets',
    videoId: 'v0987654321',
    claimant: 'Stock Video Co.',
    status: 'disputed',
    type: 'Manual Claim',
    date: '2023-11-18',
    views: '89K',
    revenue: '$0.00',
    action: 'Dispute',
    resolved: false,
  },
  {
    id: '3',
    title: 'Advanced React Patterns Explained',
    videoId: 'v1122334455',
    claimant: 'Educational Content Ltd.',
    status: 'released',
    type: 'Content ID',
    date: '2023-11-15',
    views: '67K',
    revenue: '$8.90',
    action: 'Release',
    resolved: true,
  },
  {
    id: '4',
    title: 'TypeScript Best Practices 2024',
    videoId: 'v5544332211',
    claimant: 'Music Provider Inc.',
    status: 'pending',
    type: 'Content ID',
    date: '2023-11-12',
    views: '45K',
    revenue: '$0.00',
    action: 'Wait',
    resolved: false,
  },
  {
    id: '5',
    title: 'CSS Grid vs Flexbox: When to Use Which',
    videoId: 'v9988776655',
    claimant: 'Stock Video Co.',
    status: 'active',
    type: 'Manual Claim',
    date: '2023-11-10',
    views: '32K',
    revenue: '$5.67',
    action: 'Monetize',
    resolved: false,
  },
];

const mockContentMatches = [
  {
    id: '1',
    title: 'Next.js 14: What\'s New and Exciting',
    matchedContent: 'Copyrighted Song - Track 123',
    claimType: 'Audio',
    confidence: 'High',
    duration: '0:15 - 0:30',
    status: 'claimed',
  },
  {
    id: '2',
    title: 'Building a Real-time Chat App with WebSockets',
    matchedContent: 'Stock Video Clip - SV-456',
    claimType: 'Video',
    confidence: 'Medium',
    duration: '1:20 - 2:45',
    status: 'disputed',
  },
  {
    id: '3',
    title: 'Advanced React Patterns Explained',
    matchedContent: 'Copyrighted Image - IMG-789',
    claimType: 'Image',
    confidence: 'High',
    duration: 'Thumbnail',
    status: 'released',
  },
];

const StreamSphereCopyrightContentIdPage = () => {
  const [claims, setClaims] = useState(mockCopyrightClaims);
  const [matches, setMatches] = useState(mockContentMatches);
  const [activeTab, setActiveTab] = useState('claims'); // claims, matches, policy
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const statuses = ['all', 'active', 'disputed', 'released', 'pending'];
  const claimTypes = ['all', 'Content ID', 'Manual Claim'];

  const filteredClaims = claims.filter(claim => {
    const matchesSearch = claim.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          claim.claimant.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = filterStatus === 'all' || claim.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAction = (id: string, action: string) => {
    setClaims(prev => 
      prev.map(claim => 
        claim.id === id 
          ? { ...claim, action: action === 'dispute' ? 'Disputed' : action === 'release' ? 'Released' : action, resolved: action !== 'dispute' } 
          : claim
      )
    );
  };

  return (
    <div className="p-4 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Copyright & Content ID</h1>
      
      {/* Stats Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-600/20 rounded-lg mr-4">
              <AlertTriangle className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-gray-400">Active Claims</p>
              <p className="text-2xl font-bold text-white">
                {claims.filter(c => c.status === 'active').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-blue-600/20 rounded-lg mr-4">
              <FileText className="h-6 w-6 text-blue-500" />
            </div>
            <div>
              <p className="text-gray-400">Disputed Claims</p>
              <p className="text-2xl font-bold text-white">
                {claims.filter(c => c.status === 'disputed').length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-green-600/20 rounded-lg mr-4">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-gray-400">Resolved Claims</p>
              <p className="text-2xl font-bold text-white">
                {claims.filter(c => c.resolved).length}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-gray-800 rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-3 bg-red-600/20 rounded-lg mr-4">
              <DollarSign className="h-6 w-6 text-red-500" />
            </div>
            <div>
              <p className="text-gray-400">Revenue Affected</p>
              <p className="text-2xl font-bold text-white">
                ${claims.reduce((sum, claim) => sum + parseFloat(claim.revenue.replace('$', '')), 0).toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700 mb-6">
        <button
          onClick={() => setActiveTab('claims')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'claims'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Copyright Claims
        </button>
        <button
          onClick={() => setActiveTab('matches')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'matches'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Content Matches
        </button>
        <button
          onClick={() => setActiveTab('policy')}
          className={`px-4 py-3 font-medium ${
            activeTab === 'policy'
              ? 'text-white border-b-2 border-red-600'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Policy & Appeals
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-gray-800 rounded-lg p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search claims..."
              className="w-full bg-gray-700 text-white rounded-lg pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
          </div>
          
          <div className="flex space-x-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-gray-700 text-white rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-600"
            >
              {statuses.map(status => (
                <option key={status} value={status}>
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Copyright Claims Tab */}
      {activeTab === 'claims' && (
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-xl font-semibold text-white">Copyright Claims</h2>
            <p className="text-gray-400">Manage copyright claims on your content</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Video</th>
                  <th className="pb-3">Claimant</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Date</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Revenue</th>
                  <th className="pb-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredClaims.map((claim) => (
                  <tr key={claim.id} className="border-b border-gray-700 last:border-0 hover:bg-gray-750">
                    <td className="py-4 max-w-xs">
                      <div className="flex items-center">
                        <div className="mr-3">
                          {claim.status === 'disputed' ? (
                            <AlertTriangle className="h-5 w-5 text-yellow-500" />
                          ) : claim.status === 'released' ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium truncate">{claim.title}</p>
                          <p className="text-gray-400 text-sm">{claim.videoId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 text-white">{claim.claimant}</td>
                    <td className="py-4 text-white">{claim.type}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        claim.status === 'active' ? 'bg-red-600/20 text-red-400' :
                        claim.status === 'disputed' ? 'bg-yellow-600/20 text-yellow-400' :
                        claim.status === 'released' ? 'bg-green-600/20 text-green-400' :
                        'bg-blue-600/20 text-blue-400'
                      }`}>
                        {claim.status.charAt(0).toUpperCase() + claim.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-4 text-gray-400">{claim.date}</td>
                    <td className="py-4 text-white">{claim.views}</td>
                    <td className="py-4 text-white">{claim.revenue}</td>
                    <td className="py-4">
                      {claim.status === 'active' && (
                        <button
                          onClick={() => handleAction(claim.id, 'dispute')}
                          className="text-red-500 hover:text-red-400"
                        >
                          Dispute
                        </button>
                      )}
                      {claim.status === 'disputed' && (
                        <button
                          onClick={() => handleAction(claim.id, 'wait')}
                          className="text-blue-500 hover:text-blue-400"
                        >
                          Wait
                        </button>
                      )}
                      {claim.status === 'pending' && (
                        <button
                          onClick={() => handleAction(claim.id, 'dispute')}
                          className="text-red-500 hover:text-red-400"
                        >
                          Dispute
                        </button>
                      )}
                      {claim.resolved && (
                        <span className="text-green-500">Resolved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Content Matches Tab */}
      {activeTab === 'matches' && (
        <div className="bg-gray-800 rounded-lg overflow-hidden">
          <div className="p-4 border-b border-gray-700">
            <h2 className="text-xl font-semibold text-white">Content Matches</h2>
            <p className="text-gray-400">Content that matches your reference files</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-gray-400 border-b border-gray-700">
                  <th className="pb-3">Video</th>
                  <th className="pb-3">Matched Content</th>
                  <th className="pb-3">Type</th>
                  <th className="pb-3">Confidence</th>
                  <th className="pb-3">Duration</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {matches.map((match) => (
                  <tr key={match.id} className="border-b border-gray-700 last:border-0 hover:bg-gray-750">
                    <td className="py-4 max-w-xs">
                      <p className="text-white font-medium truncate">{match.title}</p>
                    </td>
                    <td className="py-4 text-white">{match.matchedContent}</td>
                    <td className="py-4 text-white">{match.claimType}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        match.confidence === 'High' ? 'bg-red-600/20 text-red-400' :
                        match.confidence === 'Medium' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-green-600/20 text-green-400'
                      }`}>
                        {match.confidence}
                      </span>
                    </td>
                    <td className="py-4 text-gray-400">{match.duration}</td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        match.status === 'claimed' ? 'bg-red-600/20 text-red-400' :
                        match.status === 'disputed' ? 'bg-yellow-600/20 text-yellow-400' :
                        'bg-green-600/20 text-green-400'
                      }`}>
                        {match.status.charAt(0).toUpperCase() + match.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Policy & Appeals Tab */}
      {activeTab === 'policy' && (
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Copyright Policy</h2>
            <p className="text-gray-400 mb-6">Understanding copyright and how it applies to your content</p>
            
            <div className="space-y-4">
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">What is Copyright?</h3>
                <p className="text-gray-300">
                  Copyright is a legal right that grants the creator of an original work exclusive rights for its use and distribution. 
                  This applies to videos, music, images, and other creative content.
                </p>
              </div>
              
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Content ID System</h3>
                <p className="text-gray-300">
                  Content ID is a tool that helps copyright owners identify and manage their content on StreamSphere. 
                  When a match is found, the system can track, monetize, or block the content based on the owner's preferences.
                </p>
              </div>
              
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Fair Use</h3>
                <p className="text-gray-300">
                  Fair use is a legal doctrine that permits the unlicensed use of copyright-protected works in certain circumstances. 
                  Examples include commentary, criticism, news reporting, and educational purposes.
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Appeals Process</h2>
            <p className="text-gray-400 mb-6">How to appeal a copyright claim</p>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="bg-red-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                  1
                </div>
                <div>
                  <h3 className="font-medium text-white">Identify the Claim</h3>
                  <p className="text-gray-400">Review the details of the copyright claim on your video.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-red-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                  2
                </div>
                <div>
                  <h3 className="font-medium text-white">Gather Evidence</h3>
                  <p className="text-gray-400">Collect evidence that supports your case, such as proof of permission or fair use justification.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-red-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                  3
                </div>
                <div>
                  <h3 className="font-medium text-white">Submit Appeal</h3>
                  <p className="text-gray-400">Submit your appeal through the copyright management system with all supporting documentation.</p>
                </div>
              </div>
              
              <div className="flex items-start">
                <div className="bg-red-600 text-white rounded-full h-8 w-8 flex items-center justify-center mr-4 flex-shrink-0">
                  4
                </div>
                <div>
                  <h3 className="font-medium text-white">Wait for Review</h3>
                  <p className="text-gray-400">The copyright owner has 30 days to respond to your appeal. If no response is received, the claim will be dismissed.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Best Practices</h2>
            <p className="text-gray-400 mb-6">How to avoid copyright issues</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Use Licensed Content</h3>
                <p className="text-gray-400 text-sm">
                  Use content from StreamSphere's Audio Library or other licensed sources to avoid copyright claims.
                </p>
              </div>
              
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Create Original Content</h3>
                <p className="text-gray-400 text-sm">
                  Focus on creating original content to minimize the risk of copyright issues.
                </p>
              </div>
              
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Understand Fair Use</h3>
                <p className="text-gray-400 text-sm">
                  Learn about fair use guidelines to determine if your use of copyrighted content is permissible.
                </p>
              </div>
              
              <div className="p-4 bg-gray-700 rounded-lg">
                <h3 className="font-medium text-white mb-2">Credit Sources</h3>
                <p className="text-gray-400 text-sm">
                  Always credit the original creators when using their content with permission.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StreamSphereCopyrightContentIdPage;