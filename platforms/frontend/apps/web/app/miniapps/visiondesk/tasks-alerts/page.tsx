'use client';

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Clock, Calendar, Bell, Settings, Filter, Search, Check, MoreVertical, TrendingUp, TrendingDown, BarChart3, Users, Video, DollarSign, Shield, Activity } from 'lucide-react';

const TasksAlerts = () => {
  const [activeTab, setActiveTab] = useState('tasks');
  const [selectedTasks, setSelectedTasks] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPriority, setFilterPriority] = useState('all');

  // Mock data for tasks
  const tasks = [
    {
      id: 1,
      title: 'Review new video upload',
      description: 'New video "React Best Practices" requires review before publishing',
      dueDate: 'Today',
      priority: 'high',
      status: 'pending',
      category: 'content',
      assignee: 'You',
      progress: 0
    },
    {
      id: 2,
      title: 'Update channel branding',
      description: 'New logo and banner need to be uploaded for holiday season',
      dueDate: 'Tomorrow',
      priority: 'medium',
      status: 'in-progress',
      category: 'branding',
      assignee: 'You',
      progress: 60
    },
    {
      id: 3,
      title: 'Resolve copyright claim',
      description: 'Video flagged for copyright - review and respond within 3 days',
      dueDate: '2 days',
      priority: 'critical',
      status: 'pending',
      category: 'policy',
      assignee: 'You',
      progress: 0
    },
    {
      id: 4,
      title: 'Optimize video thumbnail',
      description: 'Thumbnail for "JavaScript Tips" has low click-through rate',
      dueDate: '3 days',
      priority: 'low',
      status: 'pending',
      category: 'optimization',
      assignee: 'Manager',
      progress: 0
    },
    {
      id: 5,
      title: 'Plan monthly content calendar',
      description: 'Create content schedule for next month based on analytics',
      dueDate: '1 week',
      priority: 'medium',
      status: 'pending',
      category: 'planning',
      assignee: 'Editor',
      progress: 25
    },
    {
      id: 6,
      title: 'Review community guidelines',
      description: 'Update community guidelines to reflect new policies',
      dueDate: '1 week',
      priority: 'low',
      status: 'completed',
      category: 'policy',
      assignee: 'Admin',
      progress: 100
    }
  ];

  // Mock data for alerts
  const alerts = [
    {
      id: 1,
      title: 'Ad revenue decreased',
      description: 'Your ad revenue dropped by 15% this week compared to last week',
      time: '2 hours ago',
      priority: 'high',
      category: 'revenue',
      read: false
    },
    {
      id: 2,
      title: 'New subscriber milestone',
      description: 'Your channel reached 10,000 subscribers! Congratulations',
      time: '1 day ago',
      priority: 'low',
      category: 'engagement',
      read: true
    },
    {
      id: 3,
      title: 'Video trending',
      description: 'Your video "Learn React in 1 Hour" is trending in your region',
      time: '2 days ago',
      priority: 'medium',
      category: 'content',
      read: true
    },
    {
      id: 4,
      title: 'Account security alert',
      description: 'Unusual login activity detected from a new location',
      time: '3 days ago',
      priority: 'critical',
      category: 'security',
      read: false
    },
    {
      id: 5,
      title: 'Monetization eligibility',
      description: 'Your channel is now eligible for additional monetization features',
      time: '1 week ago',
      priority: 'medium',
      category: 'monetization',
      read: true
    }
  ];

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'all' || task.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          alert.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = filterPriority === 'all' || alert.priority === filterPriority;
    return matchesSearch && matchesPriority;
  });

  const handleSelectAll = () => {
    if (activeTab === 'tasks') {
      if (selectedTasks.length === filteredTasks.length) {
        setSelectedTasks([]);
      } else {
        setSelectedTasks(filteredTasks.map(t => t.id));
      }
    }
  };

  const handleSelectTask = (id: number) => {
    if (selectedTasks.includes(id)) {
      setSelectedTasks(selectedTasks.filter(taskId => taskId !== id));
    } else {
      setSelectedTasks([...selectedTasks, id]);
    }
  };

  const markAsCompleted = () => {
    console.log('Marking tasks as completed:', selectedTasks);
    setSelectedTasks([]);
  };

  const markAlertAsRead = (id: number) => {
    console.log('Marking alert as read:', id);
  };

  const markAllAlertsAsRead = () => {
    console.log('Marking all alerts as read');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'content': return Video;
      case 'branding': return Activity;
      case 'policy': return Shield;
      case 'optimization': return BarChart3;
      case 'planning': return Calendar;
      case 'revenue': return DollarSign;
      case 'engagement': return Users;
      case 'security': return Shield;
      case 'monetization': return DollarSign;
      default: return AlertTriangle;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <AlertTriangle className="mr-3 text-blue-600" size={32} />
            Tasks & Alerts
          </h1>
          <p className="text-gray-600 mt-2">Manage your important tasks and system alerts</p>
        </div>

        {/* Action Bar */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search tasks and alerts..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <select 
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterPriority}
                onChange={(e) => setFilterPriority(e.target.value)}
              >
                <option value="all">All Priorities</option>
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex space-x-2">
              {activeTab === 'tasks' && (
                <button 
                  onClick={markAsCompleted}
                  disabled={selectedTasks.length === 0}
                  className={`flex items-center px-3 py-2 rounded-lg ${selectedTasks.length === 0 ? 'bg-gray-100 text-gray-400' : 'bg-green-100 text-green-700 hover:bg-green-200'}`}
                >
                  <Check size={18} className="mr-1" />
                  Mark Complete
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'tasks'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('tasks')}
          >
            Tasks {tasks.length > 0 && <span className="ml-1 bg-gray-200 text-gray-700 rounded-full px-2 py-0.5 text-xs">{tasks.length}</span>}
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'alerts'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('alerts')}
          >
            Alerts {alerts.filter(a => !a.read).length > 0 && <span className="ml-1 bg-red-100 text-red-800 rounded-full px-2 py-0.5 text-xs">{alerts.filter(a => !a.read).length} new</span>}
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          {activeTab === 'tasks' ? (
            <div>
              {filteredTasks.length === 0 ? (
                <div className="p-12 text-center">
                  <CheckCircle className="mx-auto text-gray-400" size={48} />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No tasks</h3>
                  <p className="mt-2 text-gray-500">You don't have any tasks to show</p>
                </div>
              ) : (
                <div>
                  {/* Header Row */}
                  <div className="flex items-center p-4 border-b border-gray-200">
                    <div className="flex items-center mr-4">
                      <input
                        type="checkbox"
                        checked={selectedTasks.length === filteredTasks.length && filteredTasks.length > 0}
                        onChange={handleSelectAll}
                        className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex-1 font-medium text-gray-900">Tasks</div>
                    <div className="w-32 text-right text-sm text-gray-500">Due Date</div>
                    <div className="w-32 text-right text-sm text-gray-500">Progress</div>
                  </div>

                  {/* Task Items */}
                  <div className="divide-y divide-gray-200">
                    {filteredTasks.map((task) => {
                      const IconComponent = getCategoryIcon(task.category);
                      return (
                        <div 
                          key={task.id}
                          className={`p-4 hover:bg-gray-50 ${task.status === 'completed' ? 'bg-green-50' : ''}`}
                        >
                          <div className="flex">
                            <div className="flex items-start mr-4">
                              <input
                                type="checkbox"
                                checked={selectedTasks.includes(task.id)}
                                onChange={() => handleSelectTask(task.id)}
                                className="mt-1 h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                              />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-start">
                                <div className={`p-2 rounded-lg mr-3 ${
                                  task.priority === 'critical' ? 'bg-red-100 text-red-600' :
                                  task.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                                  task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                                  'bg-blue-100 text-blue-600'
                                }`}>
                                  <IconComponent size={20} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <h3 className={`text-sm font-medium ${task.status === 'completed' ? 'text-green-800 line-through' : 'text-gray-900'}`}>
                                      {task.title}
                                    </h3>
                                    <div className="flex items-center space-x-2">
                                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                                        {task.priority}
                                      </span>
                                      <button className="text-gray-400 hover:text-gray-600">
                                        <MoreVertical size={16} />
                                      </button>
                                    </div>
                                  </div>
                                  <p className="mt-1 text-sm text-gray-600">{task.description}</p>
                                  <div className="mt-2 flex items-center text-xs text-gray-500">
                                    <span>Assignee: {task.assignee}</span>
                                    <span className="mx-2">•</span>
                                    <span>Category: {task.category}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="w-32 text-right">
                              <div className="text-sm font-medium text-gray-900">{task.dueDate}</div>
                              <div className="text-xs text-gray-500">
                                {task.status === 'completed' ? 'Completed' : 
                                 task.status === 'in-progress' ? 'In Progress' : 'Pending'}
                              </div>
                            </div>
                            <div className="w-32">
                              <div className="flex items-center justify-end">
                                <div className="w-16 mr-2">
                                  <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div 
                                      className={`h-2 rounded-full ${
                                        task.progress === 100 ? 'bg-green-600' : 
                                        task.progress > 50 ? 'bg-blue-600' : 
                                        task.progress > 0 ? 'bg-yellow-500' : 'bg-gray-300'
                                      }`} 
                                      style={{ width: `${task.progress}%` }}
                                    ></div>
                                  </div>
                                </div>
                                <span className="text-sm text-gray-700">{task.progress}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Alerts Tab
            <div>
              {filteredAlerts.length === 0 ? (
                <div className="p-12 text-center">
                  <Bell className="mx-auto text-gray-400" size={48} />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No alerts</h3>
                  <p className="mt-2 text-gray-500">You don't have any alerts to show</p>
                </div>
              ) : (
                <div>
                  {/* Header Row */}
                  <div className="flex items-center p-4 border-b border-gray-200">
                    <div className="flex-1 font-medium text-gray-900">Alerts</div>
                    <button 
                      onClick={markAllAlertsAsRead}
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      Mark all as read
                    </button>
                  </div>

                  {/* Alert Items */}
                  <div className="divide-y divide-gray-200">
                    {filteredAlerts.map((alert) => {
                      const IconComponent = getCategoryIcon(alert.category);
                      return (
                        <div 
                          key={alert.id}
                          className={`p-4 hover:bg-gray-50 ${!alert.read ? 'bg-blue-50' : ''}`}
                        >
                          <div className="flex">
                            <div className={`p-2 rounded-lg mr-3 ${
                              alert.priority === 'critical' ? 'bg-red-100 text-red-600' :
                              alert.priority === 'high' ? 'bg-orange-100 text-orange-600' :
                              alert.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                              'bg-blue-100 text-blue-600'
                            }`}>
                              <IconComponent size={20} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <h3 className={`text-sm font-medium ${!alert.read ? 'text-gray-900' : 'text-gray-700'}`}>
                                  {alert.title}
                                </h3>
                                <div className="flex items-center space-x-2">
                                  <span className="text-xs text-gray-500">{alert.time}</span>
                                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(alert.priority)}`}>
                                    {alert.priority}
                                  </span>
                                  <button 
                                    onClick={() => markAlertAsRead(alert.id)}
                                    className="text-gray-400 hover:text-gray-600"
                                  >
                                    <MoreVertical size={16} />
                                  </button>
                                </div>
                              </div>
                              <p className="mt-1 text-sm text-gray-600">{alert.description}</p>
                              <div className="mt-2 flex items-center">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  alert.category === 'revenue' ? 'bg-green-100 text-green-800' :
                                  alert.category === 'engagement' ? 'bg-purple-100 text-purple-800' :
                                  alert.category === 'content' ? 'bg-indigo-100 text-indigo-800' :
                                  alert.category === 'security' ? 'bg-red-100 text-red-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}>
                                  {alert.category}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Clock className="text-blue-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Pending Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'pending').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="text-green-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Completed Tasks</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.status === 'completed').length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <AlertTriangle className="text-yellow-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{alerts.filter(a => !a.read).length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <TrendingUp className="text-red-600" size={24} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Critical Issues</p>
                <p className="text-2xl font-bold text-gray-900">{tasks.filter(t => t.priority === 'critical').length + alerts.filter(a => a.priority === 'critical').length}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TasksAlerts;