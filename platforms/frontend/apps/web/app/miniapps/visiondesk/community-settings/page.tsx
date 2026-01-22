'use client';

import React, { useState } from 'react';
import { Users, Settings, MessageCircle, Shield, Eye, Lock, Globe, Filter, ThumbsUp, ThumbsDown, Reply, MoreHorizontal, UserPlus, UserMinus, Bell, BellOff } from 'lucide-react';

interface CommunitySetting {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: string;
}

interface CommunityMember {
  id: string;
  name: string;
  avatar: string;
  role: 'owner' | 'admin' | 'moderator' | 'member' | 'banned';
  joinDate: string;
  lastActive: string;
  contributions: number;
  status: 'active' | 'inactive' | 'suspended';
}

const initialSettings: CommunitySetting[] = [
  {
    id: '1',
    name: 'Community Posts',
    description: 'Allow community posts on your channel',
    enabled: true,
    category: 'posts'
  },
  {
    id: '2',
    name: 'Community Comments',
    description: 'Enable comments on community posts',
    enabled: true,
    category: 'comments'
  },
  {
    id: '3',
    name: 'Auto-Approve Members',
    description: 'Automatically approve new community members',
    enabled: false,
    category: 'membership'
  },
  {
    id: '4',
    name: 'Content Moderation',
    description: 'Enable automated content moderation',
    enabled: true,
    category: 'moderation'
  },
  {
    id: '5',
    name: 'Member Notifications',
    description: 'Send notifications to members about important updates',
    enabled: true,
    category: 'notifications'
  },
  {
    id: '6',
    name: 'Community Guidelines',
    description: 'Display community guidelines to new members',
    enabled: true,
    category: 'guidelines'
  },
  {
    id: '7',
    name: 'Member Verification',
    description: 'Require member verification for certain actions',
    enabled: false,
    category: 'security'
  },
  {
    id: '8',
    name: 'Community Polls',
    description: 'Allow creation of community polls',
    enabled: true,
    category: 'engagement'
  }
];

const initialMembers: CommunityMember[] = [
  {
    id: 'm1',
    name: 'Alex Johnson',
    avatar: '/api/placeholder/40/40',
    role: 'owner',
    joinDate: '2024-01-15',
    lastActive: '2024-12-15',
    contributions: 128,
    status: 'active'
  },
  {
    id: 'm2',
    name: 'Sarah Williams',
    avatar: '/api/placeholder/40/40',
    role: 'admin',
    joinDate: '2024-02-20',
    lastActive: '2024-12-14',
    contributions: 95,
    status: 'active'
  },
  {
    id: 'm3',
    name: 'Michael Chen',
    avatar: '/api/placeholder/40/40',
    role: 'moderator',
    joinDate: '2024-03-10',
    lastActive: '2024-12-12',
    contributions: 76,
    status: 'active'
  },
  {
    id: 'm4',
    name: 'Emma Davis',
    avatar: '/api/placeholder/40/40',
    role: 'member',
    joinDate: '2024-04-05',
    lastActive: '2024-12-10',
    contributions: 42,
    status: 'active'
  },
  {
    id: 'm5',
    name: 'David Wilson',
    avatar: '/api/placeholder/40/40',
    role: 'member',
    joinDate: '2024-05-18',
    lastActive: '2024-12-08',
    contributions: 31,
    status: 'inactive'
  },
  {
    id: 'm6',
    name: 'James Brown',
    avatar: '/api/placeholder/40/40',
    role: 'member',
    joinDate: '2024-06-22',
    lastActive: '2024-11-30',
    contributions: 18,
    status: 'suspended'
  },
  {
    id: 'm7',
    name: 'Lisa Anderson',
    avatar: '/api/placeholder/40/40',
    role: 'member',
    joinDate: '2024-07-14',
    lastActive: '2024-12-03',
    contributions: 56,
    status: 'active'
  },
  {
    id: 'm8',
    name: 'Robert Taylor',
    avatar: '/api/placeholder/40/40',
    role: 'banned',
    joinDate: '2024-08-09',
    lastActive: '2024-10-15',
    contributions: 5,
    status: 'inactive'
  }
];

const CommunitySettingsPage = () => {
  const [settings, setSettings] = useState<CommunitySetting[]>(initialSettings);
  const [members, setMembers] = useState<CommunityMember[]>(initialMembers);
  const [activeTab, setActiveTab] = useState<'settings' | 'members' | 'moderation'>('settings');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const toggleSetting = (id: string) => {
    setSettings(settings.map(setting => 
      setting.id === id ? { ...setting, enabled: !setting.enabled } : setting
    ));
  };

  const updateMemberRole = (id: string, newRole: CommunityMember['role']) => {
    setMembers(members.map(member => 
      member.id === id ? { ...member, role: newRole } : member
    ));
  };

  const filteredMembers = members.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || member.role === filterRole;
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'owner', label: 'Owner' },
    { value: 'admin', label: 'Admin' },
    { value: 'moderator', label: 'Moderator' },
    { value: 'member', label: 'Member' },
    { value: 'banned', label: 'Banned' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'suspended', label: 'Suspended' }
  ];

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'moderator': return 'bg-green-100 text-green-800';
      case 'member': return 'bg-gray-100 text-gray-800';
      case 'banned': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'suspended': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Community Settings</h1>
          <p className="text-gray-600 mt-2">Manage your community features and member settings</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Members</p>
                <p className="text-2xl font-bold text-gray-900">{members.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <UserPlus className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Members</p>
                <p className="text-2xl font-bold text-gray-900">{members.filter(m => m.status === 'active').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Shield className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Moderators</p>
                <p className="text-2xl font-bold text-gray-900">{members.filter(m => m.role === 'moderator').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-red-100 rounded-lg">
                <UserMinus className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Banned Members</p>
                <p className="text-2xl font-bold text-gray-900">{members.filter(m => m.role === 'banned').length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('settings')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'settings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Settings
                </div>
              </button>
              <button
                onClick={() => setActiveTab('members')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'members'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Users className="h-4 w-4 mr-2" />
                  Members
                </div>
              </button>
              <button
                onClick={() => setActiveTab('moderation')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'moderation'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Shield className="h-4 w-4 mr-2" />
                  Moderation
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Community Settings</h2>
            
            <div className="space-y-6">
              {settings.map((setting) => (
                <div key={setting.id} className="flex items-center justify-between py-4 border-b border-gray-200 last:border-0">
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{setting.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{setting.description}</p>
                  </div>
                  <div className="ml-4">
                    <button
                      onClick={() => toggleSetting(setting.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                        setting.enabled ? 'bg-blue-600' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          setting.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Members Tab */}
        {activeTab === 'members' && (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex flex-col sm:flex-row gap-4 flex-1">
                  <div className="relative flex-1 max-w-md">
                    <input
                      type="text"
                      placeholder="Search members..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="flex gap-2">
                    <select
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value)}
                    >
                      {roleOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                    <select
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      {statusOptions.map(option => (
                        <option key={option.value} value={option.value}>{option.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Member
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contributions
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Join Date
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Active
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredMembers.map((member) => (
                    <tr key={member.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <img 
                            src={member.avatar} 
                            alt={member.name} 
                            className="w-10 h-10 rounded-full"
                          />
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{member.name}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(member.role)}`}>
                          {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(member.status)}`}>
                          {member.status.charAt(0).toUpperCase() + member.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.contributions}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(member.joinDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(member.lastActive).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <select
                          className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          value={member.role}
                          onChange={(e) => updateMemberRole(member.id, e.target.value as CommunityMember['role'])}
                        >
                          <option value="member">Member</option>
                          <option value="moderator">Moderator</option>
                          <option value="admin">Admin</option>
                          <option value="banned">Banned</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Moderation Tab */}
        {activeTab === 'moderation' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Community Moderation</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Moderation Tools</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Auto-Moderation</h4>
                      <p className="text-sm text-gray-600">Automatically review and filter content</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Spam Filter</h4>
                      <p className="text-sm text-gray-600">Filter out spam content and comments</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Profanity Filter</h4>
                      <p className="text-sm text-gray-600">Filter out inappropriate language</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">Harassment Detection</h4>
                      <p className="text-sm text-gray-600">Detect and flag potential harassment</p>
                    </div>
                    <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-blue-600">
                      <span className="inline-block h-4 w-4 transform rounded-full bg-white translate-x-6" />
                    </button>
                  </div>
                </div>
              </div>
              
              <div className="border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Community Guidelines</h3>
                
                <div className="space-y-4">
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="guideline1"
                      defaultChecked
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="guideline1" className="ml-2 text-sm text-gray-700">
                      Respectful communication
                    </label>
                  </div>
                  
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="guideline2"
                      defaultChecked
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="guideline2" className="ml-2 text-sm text-gray-700">
                      No spam or self-promotion
                    </label>
                  </div>
                  
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="guideline3"
                      defaultChecked
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="guideline3" className="ml-2 text-sm text-gray-700">
                      No harassment or hate speech
                    </label>
                  </div>
                  
                  <div className="flex items-start">
                    <input
                      type="checkbox"
                      id="guideline4"
                      className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 mt-1"
                    />
                    <label htmlFor="guideline4" className="ml-2 text-sm text-gray-700">
                      Respect intellectual property
                    </label>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Moderation Queue</h3>
              
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-center text-center">
                  <div>
                    <Shield className="h-12 w-12 text-gray-400 mx-auto" />
                    <h4 className="mt-4 text-lg font-medium text-gray-900">No items in moderation queue</h4>
                    <p className="mt-2 text-sm text-gray-500">
                      There are currently no posts or comments waiting for moderation.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State for Members Tab */}
        {activeTab === 'members' && filteredMembers.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Users className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No members found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterRole !== 'all' || filterStatus !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'There are currently no members to display.'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunitySettingsPage;