'use client';

import React, { useState } from 'react';
import { FileText, Edit3, Trash2, Clock, MessageCircle, ThumbsUp, MoreHorizontal } from 'lucide-react';

// Mock data for draft questions/answers
const mockDrafts = [
  {
    id: '1',
    type: 'question',
    title: 'What are the best practices for React performance optimization?',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
    lastEdited: '2 hours ago',
    wordCount: 120,
  },
  {
    id: '2',
    type: 'answer',
    title: 'Response to "How does machine learning differ from traditional programming?"',
    content: 'Machine learning differs from traditional programming in that instead of explicitly programming rules, we provide data and let the algorithm learn patterns...',
    lastEdited: '5 hours ago',
    wordCount: 340,
  },
  {
    id: '3',
    type: 'question',
    title: 'Best resources for learning TypeScript in 2024?',
    content: 'I\'m considering whether to invest time in learning TypeScript. What are the best resources for beginners?',
    lastEdited: '1 day ago',
    wordCount: 80,
  },
];

const DraftsPage = () => {
  const [drafts, setDrafts] = useState(mockDrafts);

  const handleDeleteDraft = (draftId: string) => {
    setDrafts(drafts.filter(draft => draft.id !== draftId));
  };

  const handleEditDraft = (draftId: string) => {
    // In a real app, this would navigate to the editor
    console.log(`Editing draft: ${draftId}`);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Drafts</h1>
        <p className="text-gray-600">Questions and answers you started but haven't published yet</p>
      </div>

      {drafts.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No drafts yet</h3>
          <p className="text-gray-500">Your saved drafts will appear here</p>
        </div>
      ) : (
        <>
          {/* Drafts List */}
          <div className="space-y-4">
            {drafts.map(draft => (
              <div key={draft.id} className="bg-white border border-gray-300 rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center mb-2">
                      <FileText className="h-5 w-5 text-blue-600 mr-2" />
                      <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {draft.type === 'question' ? 'Question Draft' : 'Answer Draft'}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{draft.title}</h3>
                    
                    <p className="text-gray-700 mb-3 line-clamp-2">{draft.content}</p>
                    
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="h-4 w-4 mr-1" />
                      <span>Edited {draft.lastEdited}</span>
                      <span className="mx-2">•</span>
                      <span>{draft.wordCount} words</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button 
                      onClick={() => handleEditDraft(draft.id)}
                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full"
                    >
                      <Edit3 className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          <div className="mt-8 flex justify-center">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
              Load More Drafts
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default DraftsPage;