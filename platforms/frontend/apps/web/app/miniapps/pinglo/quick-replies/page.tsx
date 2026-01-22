'use client';

import React, { useState } from 'react';
import { 
  Reply, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  Filter, 
  MessageCircle, 
  Clock,
  User,
  Settings
} from 'lucide-react';

type QuickReply = {
  id: string;
  name: string;
  content: string;
  category: string;
  createdAt: string;
  updatedAt: string;
  usageCount: number;
};

const QuickRepliesPage = () => {
  const [replies, setReplies] = useState<QuickReply[]>([
    {
      id: '1',
      name: 'Thanks for your message!',
      content: 'Thanks for your message! I\'ll get back to you as soon as possible.',
      category: 'Greetings',
      createdAt: '2024-01-10',
      updatedAt: '2024-01-10',
      usageCount: 42
    },
    {
      id: '2',
      name: 'Currently unavailable',
      content: 'I\'m currently unavailable but will respond when I can. Thanks for your patience!',
      category: 'Availability',
      createdAt: '2024-01-08',
      updatedAt: '2024-01-08',
      usageCount: 28
    },
    {
      id: '3',
      name: 'Business hours',
      content: 'Our business hours are 9 AM to 5 PM, Monday to Friday. We\'ll respond during these times.',
      category: 'Business',
      createdAt: '2024-01-05',
      updatedAt: '2024-01-05',
      usageCount: 15
    },
    {
      id: '4',
      name: 'Out of office',
      content: 'I\'m currently out of the office and will respond when I return.',
      category: 'Availability',
      createdAt: '2024-01-01',
      updatedAt: '2024-01-01',
      usageCount: 35
    }
  ]);

  const [categories] = useState(['All', 'Greetings', 'Availability', 'Business', 'Support', 'Personal']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newReply, setNewReply] = useState({ name: '', content: '', category: 'Greetings' });

  const filteredReplies = replies.filter(reply => {
    const matchesSearch = reply.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          reply.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || reply.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleAddReply = () => {
    if (newReply.name && newReply.content) {
      const reply: QuickReply = {
        id: `qr${Date.now()}`,
        name: newReply.name,
        content: newReply.content,
        category: newReply.category,
        createdAt: new Date().toISOString().split('T')[0],
        updatedAt: new Date().toISOString().split('T')[0],
        usageCount: 0
      };
      setReplies([reply, ...replies]);
      setNewReply({ name: '', content: '', category: 'Greetings' });
      setShowAddModal(false);
    }
  };

  const handleDeleteReply = (id: string) => {
    if (window.confirm('Are you sure you want to delete this quick reply?')) {
      setReplies(replies.filter(reply => reply.id !== id));
    }
  };

  const totalReplies = replies.length;
  const totalUsage = replies.reduce((sum, reply) => sum + reply.usageCount, 0);
  const avgUsage = totalReplies > 0 ? Math.round(totalUsage / totalReplies) : 0;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full mr-4">
              <Reply className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Quick Replies</h1>
              <p className="text-gray-600 mt-2">
                Create and manage quick replies for faster messaging
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <MessageCircle className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Quick Replies</p>
                <p className="text-2xl font-semibold text-gray-900">{totalReplies}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Clock className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Usage</p>
                <p className="text-2xl font-semibold text-gray-900">{totalUsage}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <User className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Usage</p>
                <p className="text-2xl font-semibold text-gray-900">{avgUsage}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search quick replies..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 w-full md:w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              </div>
              
              <div className="flex space-x-2">
                {categories.map((category) => (
                  <button
                    key={category}
                    className={`px-4 py-2 rounded-lg text-sm font-medium ${
                      activeCategory === category
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add Quick Reply
            </button>
          </div>
        </div>

        {/* Quick Replies List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="divide-y divide-gray-200">
            {filteredReplies.length > 0 ? (
              filteredReplies.map((reply) => (
                <div key={reply.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center mb-2">
                        <h3 className="font-semibold text-gray-900">{reply.name}</h3>
                        <span className="ml-3 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {reply.category}
                        </span>
                      </div>
                      <p className="text-gray-700 mb-3">{reply.content}</p>
                      <div className="flex items-center text-sm text-gray-500">
                        <span>Created: {reply.createdAt}</span>
                        <span className="mx-2">•</span>
                        <span>Used: {reply.usageCount} times</span>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button className="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteReply(reply.id)}
                        className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <Reply className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">No quick replies</h3>
                <p className="mt-1 text-sm text-gray-500">
                  {searchQuery
                    ? "No quick replies match your search criteria."
                    : "Get started by creating a new quick reply."}
                </p>
                <div className="mt-6">
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    Create Quick Reply
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Tips for Quick Replies</h3>
          <ul className="text-blue-800 space-y-1">
            <li>• Use quick replies to respond to common messages quickly</li>
            <li>• Organize replies by category for easier management</li>
            <li>• Personalize your replies to maintain a natural conversation flow</li>
            <li>• Review usage statistics to see which replies are most effective</li>
          </ul>
        </div>
      </div>

      {/* Add Quick Reply Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Create Quick Reply</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter a name for this reply"
                  value={newReply.name}
                  onChange={(e) => setNewReply({...newReply, name: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
                <textarea
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  placeholder="Enter your quick reply content"
                  value={newReply.content}
                  onChange={(e) => setNewReply({...newReply, content: e.target.value})}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  value={newReply.category}
                  onChange={(e) => setNewReply({...newReply, category: e.target.value})}
                >
                  <option value="Greetings">Greetings</option>
                  <option value="Availability">Availability</option>
                  <option value="Business">Business</option>
                  <option value="Support">Support</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>
            </div>
            
            <div className="mt-6 flex justify-end space-x-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleAddReply}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickRepliesPage;