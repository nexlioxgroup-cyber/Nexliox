'use client';

import React, { useState } from 'react';
import { Gift, Users, Calendar, Search, Plus, Edit, Trash2, Heart, Package, MapPin, Star, DollarSign, Filter, FileText, User, Settings } from 'lucide-react';

interface RegistryItem {
  id: string;
  name: string;
  price: number;
  category: string;
  status: 'available' | 'purchased' | 'reserved';
  image: string;
  priority: 'high' | 'medium' | 'low';
  notes?: string;
}

interface Registry {
  id: string;
  title: string;
  description: string;
  eventDate: string;
  owner: string;
  items: RegistryItem[];
  privacy: 'public' | 'private' | 'friends';
  createdAt: string;
}

const RegistryPage = () => {
  const [registries, setRegistries] = useState<Registry[]>([
    {
      id: '1',
      title: 'Wedding Registry',
      description: 'For our special day on June 15, 2024',
      eventDate: '2024-06-15',
      owner: 'John & Jane Smith',
      items: [
        {
          id: '101',
          name: 'Kitchen Aid Stand Mixer',
          price: 279.99,
          category: 'Kitchen',
          status: 'available',
          image: '/api/placeholder/100/100',
          priority: 'high'
        },
        {
          id: '102',
          name: 'Luxury Bedding Set',
          price: 199.99,
          category: 'Home',
          status: 'reserved',
          image: '/api/placeholder/100/100',
          priority: 'medium'
        }
      ],
      privacy: 'public',
      createdAt: '2023-12-01'
    },
    {
      id: '2',
      title: 'Baby Shower Registry',
      description: 'For our little one arriving in July',
      eventDate: '2024-07-20',
      owner: 'Sarah Johnson',
      items: [
        {
          id: '201',
          name: 'Stroller',
          price: 349.99,
          category: 'Baby',
          status: 'purchased',
          image: '/api/placeholder/100/100',
          priority: 'high'
        }
      ],
      privacy: 'friends',
      createdAt: '2024-01-10'
    }
  ]);

  const [activeRegistry, setActiveRegistry] = useState<Registry | null>(registries[0]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showItemForm, setShowItemForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const [newRegistry, setNewRegistry] = useState({
    title: '',
    description: '',
    eventDate: '',
    privacy: 'public' as 'public' | 'private' | 'friends'
  });

  const [newItem, setNewItem] = useState({
    name: '',
    price: 0,
    category: '',
    priority: 'medium' as 'high' | 'medium' | 'low',
    notes: ''
  });

  const handleCreateRegistry = () => {
    if (newRegistry.title && newRegistry.eventDate) {
      const registry: Registry = {
        id: (registries.length + 1).toString(),
        title: newRegistry.title,
        description: newRegistry.description,
        eventDate: newRegistry.eventDate,
        owner: 'Current User',
        items: [],
        privacy: newRegistry.privacy,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setRegistries([...registries, registry]);
      setNewRegistry({
        title: '',
        description: '',
        eventDate: '',
        privacy: 'public'
      });
      setShowCreateForm(false);
    }
  };

  const handleAddItem = () => {
    if (newItem.name && newItem.price > 0 && activeRegistry) {
      const item: RegistryItem = {
        id: (activeRegistry.items.length + 1).toString(),
        name: newItem.name,
        price: newItem.price,
        category: newItem.category,
        status: 'available',
        image: '/api/placeholder/100/100',
        priority: newItem.priority,
        notes: newItem.notes
      };
      
      const updatedRegistries = registries.map(reg => 
        reg.id === activeRegistry.id 
          ? { ...reg, items: [...reg.items, item] } 
          : reg
      );
      
      setRegistries(updatedRegistries);
      setActiveRegistry(updatedRegistries.find(reg => reg.id === activeRegistry.id) || null);
      setNewItem({
        name: '',
        price: 0,
        category: '',
        priority: 'medium',
        notes: ''
      });
      setShowItemForm(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-800';
      case 'purchased': return 'bg-gray-100 text-gray-800';
      case 'reserved': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredItems = activeRegistry?.items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || item.category.toLowerCase() === filterCategory.toLowerCase();
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    
    return matchesSearch && matchesCategory && matchesStatus;
  }) || [];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Registries</h1>
              <p className="text-gray-600 mt-2">Create and manage your gift registries</p>
            </div>
            <button 
              onClick={() => setShowCreateForm(true)}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
            >
              <Plus className="h-5 w-5" />
              <span>Create Registry</span>
            </button>
          </div>
        </div>

        {/* Registry Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex overflow-x-auto -mb-px">
              {registries.map((registry) => (
                <button
                  key={registry.id}
                  onClick={() => setActiveRegistry(registry)}
                  className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                    activeRegistry?.id === registry.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {registry.title}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {activeRegistry && (
          <>
            {/* Registry Header */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{activeRegistry.title}</h2>
                  <p className="text-gray-600 mt-1">{activeRegistry.description}</p>
                  <div className="flex items-center mt-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    <span>Event Date: {new Date(activeRegistry.eventDate).toLocaleDateString()}</span>
                    <Users className="h-4 w-4 ml-4 mr-1" />
                    <span>Owner: {activeRegistry.owner}</span>
                  </div>
                </div>
                <div className="mt-4 md:mt-0 flex items-center space-x-4">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    activeRegistry.privacy === 'public' 
                      ? 'bg-green-100 text-green-800' 
                      : activeRegistry.privacy === 'private' 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-blue-100 text-blue-800'
                  }`}>
                    {activeRegistry.privacy.charAt(0).toUpperCase() + activeRegistry.privacy.slice(1)}
                  </span>
                  <button className="flex items-center text-blue-600 hover:text-blue-800">
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </button>
                </div>
              </div>
            </div>

            {/* Registry Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-blue-100 mr-4">
                    <Package className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{activeRegistry.items.length}</p>
                    <p className="text-gray-500 text-sm">Total Items</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-green-100 mr-4">
                    <DollarSign className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      ${activeRegistry.items.reduce((sum, item) => sum + item.price, 0).toFixed(2)}
                    </p>
                    <p className="text-gray-500 text-sm">Total Value</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-yellow-100 mr-4">
                    <Heart className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {activeRegistry.items.filter(item => item.status === 'purchased').length}
                    </p>
                    <p className="text-gray-500 text-sm">Purchased</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="p-3 rounded-full bg-purple-100 mr-4">
                    <Star className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {activeRegistry.items.filter(item => item.status === 'available').length}
                    </p>
                    <p className="text-gray-500 text-sm">Available</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            <div className="bg-white rounded-lg shadow p-4 mb-6 flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
              <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                </div>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="kitchen">Kitchen</option>
                  <option value="home">Home</option>
                  <option value="baby">Baby</option>
                  <option value="electronics">Electronics</option>
                  <option value="other">Other</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="available">Available</option>
                  <option value="purchased">Purchased</option>
                  <option value="reserved">Reserved</option>
                </select>
              </div>
              <button 
                onClick={() => setShowItemForm(true)}
                className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                <Plus className="h-5 w-5" />
                <span>Add Item</span>
              </button>
            </div>

            {/* Registry Items */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Item</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredItems.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10 bg-gray-200 rounded-md flex items-center justify-center">
                            <Package className="h-6 w-6 text-gray-500" />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{item.name}</div>
                            <div className="text-sm text-gray-500">ID: {item.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        ${item.price.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {item.category}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(item.status)}`}>
                          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getPriorityColor(item.priority)}`}>
                          {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-3">
                          <button className="text-blue-600 hover:text-blue-900">
                            <Edit className="h-5 w-5" />
                          </button>
                          <button className="text-red-600 hover:text-red-900">
                            <Trash2 className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {/* Create Registry Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Create New Registry</h3>
                  <button 
                    onClick={() => setShowCreateForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Registry Title</label>
                    <input
                      type="text"
                      value={newRegistry.title}
                      onChange={(e) => setNewRegistry({...newRegistry, title: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Wedding Registry"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={newRegistry.description}
                      onChange={(e) => setNewRegistry({...newRegistry, description: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Describe your registry"
                      rows={3}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Event Date</label>
                    <input
                      type="date"
                      value={newRegistry.eventDate}
                      onChange={(e) => setNewRegistry({...newRegistry, eventDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Privacy Setting</label>
                    <select
                      value={newRegistry.privacy}
                      onChange={(e) => setNewRegistry({...newRegistry, privacy: e.target.value as 'public' | 'private' | 'friends'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="public">Public</option>
                      <option value="friends">Friends Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateRegistry}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Create Registry
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Item Modal */}
        {showItemForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Add Item to Registry</h3>
                  <button 
                    onClick={() => setShowItemForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                    <input
                      type="text"
                      value={newItem.name}
                      onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Kitchen Aid Stand Mixer"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                    <input
                      type="number"
                      value={newItem.price || ''}
                      onChange={(e) => setNewItem({...newItem, price: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="0.00"
                      step="0.01"
                      min="0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={newItem.category}
                      onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Kitchen, Home, Baby"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                    <select
                      value={newItem.priority}
                      onChange={(e) => setNewItem({...newItem, priority: e.target.value as 'high' | 'medium' | 'low'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Notes (Optional)</label>
                    <textarea
                      value={newItem.notes}
                      onChange={(e) => setNewItem({...newItem, notes: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Additional details about this item"
                      rows={2}
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowItemForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddItem}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Add Item
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RegistryPage;