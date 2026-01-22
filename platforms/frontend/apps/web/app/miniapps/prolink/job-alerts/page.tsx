'use client';

import React, { useState } from 'react';
import { Search, Bell, Filter, Plus, Edit, Trash2, Eye, X, Check, AlertTriangle, Calendar, Clock, TrendingUp, BarChart3 } from 'lucide-react';

// Mock data for job alerts
const mockJobAlerts = [
  {
    id: 1,
    title: 'React Developer Positions',
    criteria: 'React, TypeScript, Senior level',
    location: 'San Francisco, CA',
    frequency: 'Daily',
    active: true,
    lastSent: '2024-12-15',
    jobsMatched: 12,
    status: 'Active',
  },
  {
    id: 2,
    title: 'Product Manager Roles',
    criteria: 'Product Management, Mid-Senior level',
    location: 'New York, NY',
    frequency: 'Weekly',
    active: true,
    lastSent: '2024-12-12',
    jobsMatched: 8,
    status: 'Active',
  },
  {
    id: 3,
    title: 'Remote Tech Jobs',
    criteria: 'Remote, Technology, Full-time',
    location: 'Any',
    frequency: 'Bi-weekly',
    active: false,
    lastSent: '2024-11-30',
    jobsMatched: 24,
    status: 'Paused',
  },
  {
    id: 4,
    title: 'Data Science Opportunities',
    criteria: 'Python, Machine Learning, AI',
    location: 'Seattle, WA',
    frequency: 'Weekly',
    active: true,
    lastSent: '2024-12-14',
    jobsMatched: 15,
    status: 'Active',
  },
  {
    id: 5,
    title: 'UX Design Positions',
    criteria: 'Figma, UI/UX, Design Systems',
    location: 'Austin, TX',
    frequency: 'Daily',
    active: false,
    lastSent: '2024-12-01',
    jobsMatched: 6,
    status: 'Paused',
  },
];

const mockRecommendedAlerts = [
  {
    id: 1,
    title: 'Full-stack Developer',
    criteria: 'React, Node.js, TypeScript',
    jobsAvailable: 32,
    matchPercentage: 92,
  },
  {
    id: 2,
    title: 'DevOps Engineer',
    criteria: 'AWS, Docker, Kubernetes',
    jobsAvailable: 28,
    matchPercentage: 88,
  },
  {
    id: 3,
    title: 'Senior Product Manager',
    criteria: 'Product Strategy, Agile, Analytics',
    jobsAvailable: 18,
    matchPercentage: 85,
  },
];

export default function ProLinkJobAlertsPage() {
  const [jobAlerts, setJobAlerts] = useState(mockJobAlerts);
  const [recommendedAlerts] = useState(mockRecommendedAlerts);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [frequencyFilter, setFrequencyFilter] = useState('All');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAlert, setEditingAlert] = useState<any>(null);
  const [newAlert, setNewAlert] = useState({
    title: '',
    criteria: '',
    location: '',
    frequency: 'Daily',
    active: true,
  });

  const toggleAlertStatus = (alertId: number) => {
    setJobAlerts(jobAlerts.map(alert => 
      alert.id === alertId ? { ...alert, active: !alert.active, status: !alert.active ? 'Active' : 'Paused' } : alert
    ));
  };

  const deleteAlert = (alertId: number) => {
    setJobAlerts(jobAlerts.filter(alert => alert.id !== alertId));
  };

  const createAlert = () => {
    if (newAlert.title && newAlert.criteria) {
      const alert = {
        id: jobAlerts.length + 1,
        ...newAlert,
        lastSent: new Date().toISOString().split('T')[0],
        jobsMatched: 0,
        status: newAlert.active ? 'Active' : 'Paused',
      };
      setJobAlerts([alert, ...jobAlerts]);
      setNewAlert({
        title: '',
        criteria: '',
        location: '',
        frequency: 'Daily',
        active: true,
      });
      setShowCreateModal(false);
    }
  };

  const updateAlert = () => {
    if (editingAlert && editingAlert.title && editingAlert.criteria) {
      setJobAlerts(jobAlerts.map(alert => 
        alert.id === editingAlert.id ? editingAlert : alert
      ));
      setShowEditModal(false);
      setEditingAlert(null);
    }
  };

  const filteredAlerts = jobAlerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          alert.criteria.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          alert.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || alert.status === statusFilter;
    const matchesFrequency = frequencyFilter === 'All' || alert.frequency === frequencyFilter;
    
    return matchesSearch && matchesStatus && matchesFrequency;
  });

  const openEditModal = (alert: any) => {
    setEditingAlert({ ...alert });
    setShowEditModal(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Job Alerts</h1>
          <p className="text-gray-600 mt-2">Manage your job alerts and get notified about new opportunities</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main content */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
                <div className="relative mb-4 md:mb-0">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search job alerts..."
                    className="w-full md:w-80 pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600">Status:</span>
                    <select 
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                    >
                      <option value="All">All</option>
                      <option value="Active">Active</option>
                      <option value="Paused">Paused</option>
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-600">Frequency:</span>
                    <select 
                      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={frequencyFilter}
                      onChange={(e) => setFrequencyFilter(e.target.value)}
                    >
                      <option value="All">All</option>
                      <option value="Daily">Daily</option>
                      <option value="Weekly">Weekly</option>
                      <option value="Bi-weekly">Bi-weekly</option>
                      <option value="Monthly">Monthly</option>
                    </select>
                  </div>
                  
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Create Alert
                  </button>
                </div>
              </div>
              
              <div className="text-gray-600 mb-6">
                Showing {filteredAlerts.length} job alerts
              </div>
              
              {filteredAlerts.length === 0 ? (
                <div className="text-center py-12">
                  <Bell className="w-16 h-16 text-gray-300 mx-auto" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No job alerts yet</h3>
                  <p className="mt-1 text-gray-500">Create your first job alert to get notified about new opportunities that match your criteria.</p>
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
                  >
                    Create Your First Alert
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredAlerts.map(alert => (
                    <div key={alert.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex justify-between">
                        <div>
                          <div className="flex items-center">
                            <h3 className="font-semibold text-lg">{alert.title}</h3>
                            <span className={`ml-3 px-3 py-1 rounded-full text-sm ${
                              alert.status === 'Active' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {alert.status}
                            </span>
                          </div>
                          <p className="text-gray-600 mt-1">{alert.criteria}</p>
                          <div className="flex items-center mt-3 text-gray-600">
                            <span className="mr-4">📍 {alert.location}</span>
                            <span className="mr-4">📅 {alert.frequency}</span>
                            <span>📊 {alert.jobsMatched} jobs matched</span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button 
                            onClick={() => toggleAlertStatus(alert.id)}
                            className={`px-4 py-2 rounded-lg font-medium ${
                              alert.active 
                                ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                                : 'bg-blue-600 text-white hover:bg-blue-700'
                            }`}
                          >
                            {alert.active ? 'Pause' : 'Activate'}
                          </button>
                          <button 
                            onClick={() => openEditModal(alert)}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                          >
                            <Edit className="w-5 h-5" />
                          </button>
                          <button 
                            onClick={() => deleteAlert(alert.id)}
                            className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-100">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span className="mr-4">Last sent: {alert.lastSent}</span>
                          <Clock className="w-4 h-4 mr-1" />
                          <span>Created: {new Date(alert.lastSent).toLocaleDateString()}</span>
                        </div>
                        <button className="text-blue-600 hover:text-blue-800 font-medium flex items-center">
                          <Eye className="w-4 h-4 mr-1" />
                          View matching jobs
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {filteredAlerts.length > 0 && (
                <div className="flex justify-center mt-8">
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">1</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">2</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">3</button>
                    <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">Next</button>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
                Recommended Alerts
              </h2>
              <div className="space-y-4">
                {recommendedAlerts.map(alert => (
                  <div key={alert.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                    <h3 className="font-medium">{alert.title}</h3>
                    <p className="text-gray-600 text-sm mt-1">{alert.criteria}</p>
                    <div className="flex justify-between items-center mt-3">
                      <span className="text-sm text-gray-600">{alert.jobsAvailable} jobs available</span>
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                        {alert.matchPercentage}% match
                      </span>
                    </div>
                    <button className="w-full mt-3 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm">
                      Create Alert
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Alert Statistics
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Alerts</span>
                  <span className="font-semibold">{jobAlerts.filter(a => a.active).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Paused Alerts</span>
                  <span className="font-semibold">{jobAlerts.filter(a => !a.active).length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Jobs Found</span>
                  <span className="font-semibold">{jobAlerts.reduce((sum, alert) => sum + alert.jobsMatched, 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg. Jobs per Alert</span>
                  <span className="font-semibold">
                    {jobAlerts.length > 0 
                      ? Math.round(jobAlerts.reduce((sum, alert) => sum + alert.jobsMatched, 0) / jobAlerts.length) 
                      : 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Create Alert Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Create Job Alert</h2>
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alert Title</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., React Developer Positions"
                    value={newAlert.title}
                    onChange={(e) => setNewAlert({...newAlert, title: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Criteria</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., React, TypeScript, Senior level"
                    value={newAlert.criteria}
                    onChange={(e) => setNewAlert({...newAlert, criteria: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., San Francisco, CA or Remote"
                    value={newAlert.location}
                    onChange={(e) => setNewAlert({...newAlert, location: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alert Frequency</label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newAlert.frequency}
                    onChange={(e) => setNewAlert({...newAlert, frequency: e.target.value})}
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Bi-weekly">Bi-weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="active"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    checked={newAlert.active}
                    onChange={(e) => setNewAlert({...newAlert, active: e.target.checked})}
                  />
                  <label htmlFor="active" className="ml-2 block text-sm text-gray-900">
                    Activate this alert
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button 
                  onClick={createAlert}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Alert Modal */}
      {showEditModal && editingAlert && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-semibold">Edit Job Alert</h2>
                <button 
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alert Title</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editingAlert.title}
                    onChange={(e) => setEditingAlert({...editingAlert, title: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Job Criteria</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editingAlert.criteria}
                    onChange={(e) => setEditingAlert({...editingAlert, criteria: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editingAlert.location}
                    onChange={(e) => setEditingAlert({...editingAlert, location: e.target.value})}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Alert Frequency</label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={editingAlert.frequency}
                    onChange={(e) => setEditingAlert({...editingAlert, frequency: e.target.value})}
                  >
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Bi-weekly">Bi-weekly</option>
                    <option value="Monthly">Monthly</option>
                  </select>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="edit-active"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    checked={editingAlert.active}
                    onChange={(e) => setEditingAlert({...editingAlert, active: e.target.checked})}
                  />
                  <label htmlFor="edit-active" className="ml-2 block text-sm text-gray-900">
                    Activate this alert
                  </label>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-8">
                <button 
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button 
                  onClick={updateAlert}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Alert
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}