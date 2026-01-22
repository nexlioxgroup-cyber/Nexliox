'use client';

import React, { useState } from 'react';
import { FileText, Edit3, Trash2, Clock, MessageCircle, ThumbsUp, MoreHorizontal, Search, Filter, Plus, Share, Bookmark, User, Eye } from 'lucide-react';

// Mock data for draft questions/answers
const mockDrafts = [
  {
    id: '1',
    type: 'question',
    title: 'What are the best practices for React performance optimization?',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
    lastEdited: '2 hours ago',
    wordCount: 120,
    upvotes: 0,
    answers: 0,
    views: 0,
    isFollowing: false,
  },
  {
    id: '2',
    type: 'answer',
    title: 'Response to "How does machine learning differ from traditional programming?"',
    content: 'Machine learning differs from traditional programming in that instead of explicitly programming rules, we provide data and let the algorithm learn patterns...',
    lastEdited: '5 hours ago',
    wordCount: 340,
    upvotes: 0,
    answers: 0,
    views: 0,
    isFollowing: false,
  },
  {
    id: '3',
    type: 'question',
    title: 'Best resources for learning TypeScript in 2024?',
    content: 'I\'m looking for the most up-to-date resources for learning TypeScript. What would you recommend?',
    lastEdited: '1 day ago',
    wordCount: 85,
    upvotes: 0,
    answers: 0,
    views: 0,
    isFollowing: false,
  },
  {
    id: '4',
    type: 'article',
    title: 'The Future of Web Development: Trends to Watch in 2024',
    content: 'Web development continues to evolve at a rapid pace. Here are the trends that will shape the industry in 2024...',
    lastEdited: '3 days ago',
    wordCount: 1200,
    upvotes: 0,
    answers: 0,
    views: 0,
    isFollowing: false,
  },
];

const DraftManagementPage = () => {
  const [drafts, setDrafts] = useState(mockDrafts);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filter drafts based on selected filter and search query
  const filteredDrafts = drafts.filter(draft => {
    const matchesFilter = filter === 'all' || draft.type === filter;
    const matchesSearch = draft.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          draft.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDeleteDraft = (id: string) => {
    setDrafts(drafts.filter(draft => draft.id !== id));
  };

  const handleEditDraft = (id: string) => {
    // In a real app, this would navigate to the editor
    console.log(`Editing draft: ${id}`);
  };

  const handlePublishDraft = (id: string) => {
    // In a real app, this would publish the draft
    console.log(`Publishing draft: ${id}`);
    alert(`Draft published successfully!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Draft Management</h1>
          <p className="text-gray-600 mt-2">Manage your saved drafts and continue where you left off</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search drafts..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="flex space-x-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="all">All Types</option>
                <option value="question">Questions</option>
                <option value="answer">Answers</option>
                <option value="article">Articles</option>
              </select>
              
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 flex items-center">
                <Plus className="h-4 w-4 mr-1" />
                New Draft
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {filteredDrafts.length > 0 ? (
              filteredDrafts.map((draft) => (
                <div key={draft.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          draft.type === 'question' 
                            ? 'bg-blue-100 text-blue-800' 
                            : draft.type === 'answer'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}>
                          {draft.type.charAt(0).toUpperCase() + draft.type.slice(1)}
                        </span>
                        <span className="text-xs text-gray-500">{draft.wordCount} words</span>
                        <span className="text-xs text-gray-500 flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {draft.lastEdited}
                        </span>
                      </div>
                      
                      <h3 className="font-semibold text-gray-900 mb-2">{draft.title}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{draft.content}</p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <ThumbsUp className="h-4 w-4 mr-1" />
                          {draft.upvotes}
                        </span>
                        <span className="flex items-center">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          {draft.answers}
                        </span>
                        <span className="flex items-center">
                          <Eye className="h-4 w-4 mr-1" />
                          {draft.views}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button 
                        onClick={() => handleEditDraft(draft.id)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Edit3 className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => handlePublishDraft(draft.id)}
                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg"
                      >
                        <Share className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => handleDeleteDraft(draft.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-1">No drafts found</h3>
                <p className="text-gray-500">You don't have any saved drafts.</p>
                <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700">
                  Create New Draft
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Draft Management Tips</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <FileText className="h-5 w-5 text-blue-600 mr-2" />
                <h3 className="font-medium text-gray-900">Auto-Save</h3>
              </div>
              <p className="text-sm text-gray-600">Your drafts are automatically saved as you type</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Clock className="h-5 w-5 text-green-600 mr-2" />
                <h3 className="font-medium text-gray-900">Time Stamps</h3>
              </div>
              <p className="text-sm text-gray-600">Know when you last edited each draft</p>
            </div>
            <div className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center mb-2">
                <Share className="h-5 w-5 text-purple-600 mr-2" />
                <h3 className="font-medium text-gray-900">Publish Anytime</h3>
              </div>
              <p className="text-sm text-gray-600">Publish your drafts whenever you're ready</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DraftManagementPage;