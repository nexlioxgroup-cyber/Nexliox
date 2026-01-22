'use client';

import React, { useState } from 'react';
import { User, Users, Shield, Settings, Mail, Phone, Calendar, Clock, Check, X, MoreHorizontal, Edit, Trash2, Plus, Search, Filter, Eye, EyeOff, Lock, Unlock } from 'lucide-react';

interface Permission {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'manager' | 'editor' | 'viewer';
  permissions: string[];
  addedDate: string;
  lastActive: string;
  status: 'active' | 'inactive' | 'pending';
  avatar: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  color: string;
}

const initialPermissions: Permission[] = [
  {
    id: 'p1',
    name: 'Alex Johnson',
    email: 'alex@visiondesk.com',
    role: 'owner',
    permissions: ['full-access', 'manage-users', 'manage-content', 'view-analytics'],
    addedDate: '2023-06-15',
    lastActive: '2024-12-15',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p2',
    name: 'Sarah Williams',
    email: 'sarah@visiondesk.com',
    role: 'admin',
    permissions: ['manage-content', 'view-analytics', 'moderate-comments'],
    addedDate: '2023-07-20',
    lastActive: '2024-12-14',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p3',
    name: 'Michael Chen',
    email: 'michael@visiondesk.com',
    role: 'manager',
    permissions: ['upload-videos', 'edit-videos', 'view-analytics'],
    addedDate: '2023-08-10',
    lastActive: '2024-12-12',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p4',
    name: 'Emma Davis',
    email: 'emma@visiondesk.com',
    role: 'editor',
    permissions: ['upload-videos', 'edit-videos'],
    addedDate: '2023-09-05',
    lastActive: '2024-12-10',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p5',
    name: 'David Wilson',
    email: 'david@visiondesk.com',
    role: 'viewer',
    permissions: ['view-analytics'],
    addedDate: '2023-10-18',
    lastActive: '2024-12-08',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p6',
    name: 'James Brown',
    email: 'james@visiondesk.com',
    role: 'editor',
    permissions: ['upload-videos', 'edit-videos'],
    addedDate: '2023-11-22',
    lastActive: '2024-12-05',
    status: 'inactive',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p7',
    name: 'Lisa Anderson',
    email: 'lisa@visiondesk.com',
    role: 'manager',
    permissions: ['upload-videos', 'edit-videos', 'view-analytics'],
    addedDate: '2023-12-14',
    lastActive: '2024-12-03',
    status: 'active',
    avatar: '/api/placeholder/40/40'
  },
  {
    id: 'p8',
    name: 'Robert Taylor',
    email: 'robert@visiondesk.com',
    role: 'viewer',
    permissions: ['view-analytics'],
    addedDate: '2024-01-09',
    lastActive: '2024-12-01',
    status: 'pending',
    avatar: '/api/placeholder/40/40'
  }
];

const initialRoles: Role[] = [
  {
    id: 'r1',
    name: 'Owner',
    description: 'Full access to all features and settings',
    permissions: ['full-access', 'manage-users', 'manage-content', 'view-analytics', 'monetization'],
    color: 'bg-purple-100 text-purple-800'
  },
  {
    id: 'r2',
    name: 'Admin',
    description: 'Manage content, users, and settings',
    permissions: ['manage-content', 'view-analytics', 'moderate-comments', 'manage-users'],
    color: 'bg-blue-100 text-blue-800'
  },
  {
    id: 'r3',
    name: 'Manager',
    description: 'Upload, edit, and manage content',
    permissions: ['upload-videos', 'edit-videos', 'view-analytics', 'moderate-comments'],
    color: 'bg-green-100 text-green-800'
  },
  {
    id: 'r4',
    name: 'Editor',
    description: 'Upload and edit videos',
    permissions: ['upload-videos', 'edit-videos'],
    color: 'bg-yellow-100 text-yellow-800'
  },
  {
    id: 'r5',
    name: 'Viewer',
    description: 'View analytics and reports',
    permissions: ['view-analytics'],
    color: 'bg-gray-100 text-gray-800'
  }
];

const PermissionsPage = () => {
  const [permissions, setPermissions] = useState<Permission[]>(initialPermissions);
  const [roles, setRoles] = useState<Role[]>(initialRoles);
  const [activeTab, setActiveTab] = useState<'users' | 'roles' | 'permissions'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showAddUserForm, setShowAddUserForm] = useState(false);
  const [showEditRoleForm, setShowEditRoleForm] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: 'viewer',
    permissions: [] as string[]
  });
  const [newRole, setNewRole] = useState({
    name: '',
    description: '',
    permissions: [] as string[]
  });

  const filteredPermissions = permissions.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const activeUsers = permissions.filter(u => u.status === 'active').length;
  const inactiveUsers = permissions.filter(u => u.status === 'inactive').length;
  const pendingUsers = permissions.filter(u => u.status === 'pending').length;

  const roleCounts = {
    owner: permissions.filter(u => u.role === 'owner').length,
    admin: permissions.filter(u => u.role === 'admin').length,
    manager: permissions.filter(u => u.role === 'manager').length,
    editor: permissions.filter(u => u.role === 'editor').length,
    viewer: permissions.filter(u => u.role === 'viewer').length
  };

  const addNewUser = () => {
    if (newUser.name.trim() !== '' && newUser.email.trim() !== '') {
      const newPermission: Permission = {
        id: `p${permissions.length + 1}`,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role as any,
        permissions: roles.find(r => r.name.toLowerCase() === newUser.role)?.permissions || [],
        addedDate: new Date().toISOString().split('T')[0],
        lastActive: new Date().toISOString().split('T')[0],
        status: 'pending',
        avatar: '/api/placeholder/40/40'
      };
      setPermissions([...permissions, newPermission]);
      setNewUser({ name: '', email: '', role: 'viewer', permissions: [] });
      setShowAddUserForm(false);
    }
  };

  const removeUser = (id: string) => {
    setPermissions(permissions.filter(user => user.id !== id));
  };

  const changeUserRole = (id: string, newRole: string) => {
    setPermissions(permissions.map(user => 
      user.id === id 
        ? { 
            ...user, 
            role: newRole as any,
            permissions: roles.find(r => r.name.toLowerCase() === newRole)?.permissions || []
          } 
        : user
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'owner': return 'bg-purple-100 text-purple-800';
      case 'admin': return 'bg-blue-100 text-blue-800';
      case 'manager': return 'bg-green-100 text-green-800';
      case 'editor': return 'bg-yellow-100 text-yellow-800';
      case 'viewer': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const roleOptions = [
    { value: 'all', label: 'All Roles' },
    { value: 'owner', label: 'Owner' },
    { value: 'admin', label: 'Admin' },
    { value: 'manager', label: 'Manager' },
    { value: 'editor', label: 'Editor' },
    { value: 'viewer', label: 'Viewer' }
  ];

  const statusOptions = [
    { value: 'all', label: 'All Status' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'pending', label: 'Pending' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Permissions</h1>
              <p className="text-gray-600 mt-2">Manage users, roles, and permissions</p>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{permissions.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <Check className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-bold text-gray-900">{activeUsers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">{pendingUsers}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Shield className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Roles</p>
                <p className="text-2xl font-bold text-gray-900">{roles.length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('users')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'users'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Users className="h-4 w-4 mr-2" />
                  Users ({permissions.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('roles')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'roles'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Shield className="h-4 w-4 mr-2" />
                  Roles ({roles.length})
                </div>
              </button>
              <button
                onClick={() => setActiveTab('permissions')}
                className={`py-4 px-6 text-center border-b-2 font-medium text-sm ${
                  activeTab === 'permissions'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Permissions
                </div>
              </button>
            </nav>
          </div>
        </div>

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
                  <div className="flex flex-col sm:flex-row gap-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <input
                        type="text"
                        placeholder="Search users..."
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
                  <button 
                    onClick={() => setShowAddUserForm(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add User
                  </button>
                </div>
                
                {showAddUserForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                          type="text"
                          value={newUser.name}
                          onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Alex Johnson"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input
                          type="email"
                          value={newUser.email}
                          onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., alex@visiondesk.com"
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                      <select
                        value={newUser.role}
                        onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="viewer">Viewer</option>
                        <option value="editor">Editor</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                        <option value="owner">Owner</option>
                      </select>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => setShowAddUserForm(false)}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={addNewUser}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Add User
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          User
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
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
                      {filteredPermissions.map((user) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <img 
                                src={user.avatar} 
                                alt={user.name} 
                                className="w-10 h-10 rounded-full"
                              />
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${getRoleColor(user.role)}`}>
                              {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(user.status)}`}>
                              {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.lastActive}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex items-center space-x-2">
                              <select
                                value={user.role}
                                onChange={(e) => changeUserRole(user.id, e.target.value)}
                                className="px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              >
                                <option value="viewer">Viewer</option>
                                <option value="editor">Editor</option>
                                <option value="manager">Manager</option>
                                <option value="admin">Admin</option>
                                <option value="owner">Owner</option>
                              </select>
                              <button 
                                onClick={() => removeUser(user.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              <button className="text-blue-600 hover:text-blue-900">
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
                {filteredPermissions.length === 0 && (
                  <div className="p-12 text-center">
                    <Users className="h-12 w-12 text-gray-400 mx-auto" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No users found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {searchTerm || filterRole !== 'all' || filterStatus !== 'all'
                        ? 'Try adjusting your search or filter to find what you\'re looking for.'
                        : 'There are currently no users to display.'}
                    </p>
                    <div className="mt-6">
                      <button 
                        onClick={() => setShowAddUserForm(true)}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add User
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Role Distribution</h2>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Owner</span>
                      <span className="text-sm font-medium text-gray-700">{roleCounts.owner}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ width: `${(roleCounts.owner / permissions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Admin</span>
                      <span className="text-sm font-medium text-gray-700">{roleCounts.admin}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(roleCounts.admin / permissions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Manager</span>
                      <span className="text-sm font-medium text-gray-700">{roleCounts.manager}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(roleCounts.manager / permissions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Editor</span>
                      <span className="text-sm font-medium text-gray-700">{roleCounts.editor}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-yellow-600 h-2 rounded-full" 
                        style={{ width: `${(roleCounts.editor / permissions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">Viewer</span>
                      <span className="text-sm font-medium text-gray-700">{roleCounts.viewer}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-gray-600 h-2 rounded-full" 
                        style={{ width: `${(roleCounts.viewer / permissions.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">User Status</h2>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Active</span>
                    <span className="font-medium">{activeUsers}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Pending</span>
                    <span className="font-medium">{pendingUsers}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Inactive</span>
                    <span className="font-medium">{inactiveUsers}</span>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
                <div className="space-y-3">
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Invite Multiple Users</span>
                      <User className="h-4 w-4" />
                    </div>
                  </button>
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Export User List</span>
                      <User className="h-4 w-4" />
                    </div>
                  </button>
                  <button className="w-full px-4 py-2 bg-gray-100 text-gray-800 rounded-lg hover:bg-gray-200 text-left">
                    <div className="flex justify-between items-center">
                      <span>Review Permissions</span>
                      <Shield className="h-4 w-4" />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Roles Tab */}
        {activeTab === 'roles' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">User Roles</h2>
                  <button 
                    onClick={() => setShowEditRoleForm(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Role
                  </button>
                </div>
                
                {showEditRoleForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <div className="grid grid-cols-1 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Role Name</label>
                        <input
                          type="text"
                          value={newRole.name}
                          onChange={(e) => setNewRole({...newRole, name: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Content Manager"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                          value={newRole.description}
                          onChange={(e) => setNewRole({...newRole, description: e.target.value})}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="e.g., Can manage content and moderate comments"
                          rows={2}
                        />
                      </div>
                    </div>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Permissions</label>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {['upload-videos', 'edit-videos', 'view-analytics', 'moderate-comments', 'manage-users', 'manage-content', 'monetization', 'full-access'].map((perm) => (
                          <div key={perm} className="flex items-center">
                            <input
                              type="checkbox"
                              checked={newRole.permissions.includes(perm)}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setNewRole({
                                    ...newRole,
                                    permissions: [...newRole.permissions, perm]
                                  });
                                } else {
                                  setNewRole({
                                    ...newRole,
                                    permissions: newRole.permissions.filter(p => p !== perm)
                                  });
                                }
                              }}
                              className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                            />
                            <label className="ml-2 block text-sm text-gray-700 capitalize">
                              {perm.replace('-', ' ')}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button 
                        onClick={() => setShowEditRoleForm(false)}
                        className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                      >
                        Cancel
                      </button>
                      <button 
                        onClick={() => {
                          // Add new role logic would go here
                          setNewRole({ name: '', description: '', permissions: [] });
                          setShowEditRoleForm(false);
                        }}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                      >
                        Create Role
                      </button>
                    </div>
                  </div>
                )}
                
                <div className="space-y-4">
                  {roles.map((role) => (
                    <div key={role.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center">
                            <h3 className="text-lg font-medium text-gray-900">{role.name}</h3>
                            <span className={`ml-2 px-2 py-1 text-xs rounded-full ${role.color}`}>
                              {permissions.filter(u => u.role === role.name.toLowerCase()).length} users
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">{role.description}</p>
                        </div>
                        <button className="text-blue-600 hover:text-blue-900">
                          <Edit className="h-5 w-5" />
                        </button>
                      </div>
                      
                      <div className="mt-4">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Permissions:</h4>
                        <div className="flex flex-wrap gap-2">
                          {role.permissions.map((perm, idx) => (
                            <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                              {perm.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Role Permissions</h2>
                
                <div className="space-y-4">
                  {roles.map((role) => (
                    <div key={role.id} className="border rounded-lg p-3">
                      <h3 className="font-medium text-gray-900">{role.name}</h3>
                      <div className="mt-2 space-y-1">
                        {role.permissions.map((perm, idx) => (
                          <div key={idx} className="flex items-center text-sm text-gray-600">
                            <Check className="h-4 w-4 text-green-500 mr-2" />
                            <span>{perm.replace('-', ' ')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Role Guidelines</h2>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Assign roles based on user responsibilities</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Review permissions regularly</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Use the principle of least privilege</span>
                  </li>
                  <li className="flex items-start">
                    <Check className="h-4 w-4 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                    <span>Document role changes for audit purposes</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Permissions Tab */}
        {activeTab === 'permissions' && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Permission Matrix</h2>
            
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Permission
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Owner
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Admin
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Manager
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Editor
                    </th>
                    <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Viewer
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {['upload-videos', 'edit-videos', 'view-analytics', 'moderate-comments', 'manage-users', 'manage-content', 'monetization', 'full-access'].map((perm) => (
                    <tr key={perm}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 capitalize">
                        {perm.replace('-', ' ')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {roles[0].permissions.includes(perm) ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {roles[1].permissions.includes(perm) ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {roles[2].permissions.includes(perm) ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {roles[3].permissions.includes(perm) ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-red-600 mx-auto" />
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        {roles[4].permissions.includes(perm) ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-red-600 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PermissionsPage;