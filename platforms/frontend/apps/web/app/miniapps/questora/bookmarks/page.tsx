'use client';

import React, { useState } from 'react';
import { Bookmark, ThumbsUp, MessageCircle, Share, MoreHorizontal, User, Eye, Clock, TrendingUp, Award } from 'lucide-react';

// Mock data for bookmarked questions
const mockBookmarks = [
  {
    id: '1',
    question: 'What are the best practices for React performance optimization?',
    author: 'React Developer',
    topic: 'React (Software)',
    answers: 12,
    upvotes: 245,
    views: 12400,
    timestamp: '5 hours ago',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance. What techniques do you recommend?',
  },
  {
    id: '2',
    question: 'How does machine learning differ from traditional programming?',
    author: 'AI Enthusiast',
    topic: 'Machine Learning',
    answers: 8,
    upvotes: 189,
    views: 8700,
    timestamp: '2 hours ago',
    content: 'I\'m new to machine learning and I\'m trying to understand the fundamental differences between ML and traditional programming approaches.',
  },
  {
    id: '3',
    question: 'What are the key principles of good UI/UX design?',
    author: 'Design Guru',
    topic: 'User Experience',
    answers: 15,
    upvotes: 320,
    views: 15600,
    timestamp: '1 day ago',
    content: 'I\'m starting my journey in UI/UX design. What are the most important principles I should focus on learning first?',
  },
  {
    id: '4',
    question: 'Is it worth learning TypeScript in 2024?',
    author: 'Junior Developer',
    topic: 'TypeScript',
    answers: 24,
    upvotes: 412,
    views: 21300,
    timestamp: '3 hours ago',
    content: 'I\'m considering whether to invest time in learning TypeScript. What are the advantages and disadvantages compared to plain JavaScript?',
  },
];

const BookmarksPage = () => {
  const [bookmarks, setBookmarks] = useState(mockBookmarks);

  const handleRemoveBookmark = (questionId: string) => {
    setBookmarks(bookmarks.filter(question => question.id !== questionId));
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Bookmarks</h1>
        <p className="text-gray-600">Questions you saved to read later</p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-12">
          <Bookmark className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No bookmarks yet</h3>
          <p className="text-gray-500">Save questions to read later by clicking the bookmark icon</p>
        </div>
      ) : (
        <>
          {/* Bookmarks Feed */}
          <div className="space-y-6">
            {bookmarks.map(question => (
              <div key={question.id} className="bg-white border border-gray-300 rounded-lg overflow-hidden">
                {/* Question Header */}
                <div className="p-4 border-b border-gray-300">
                  <div className="flex items-center text-sm text-gray-500 mb-2">
                    <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                      {question.topic}
                    </span>
                    <span className="mx-1">•</span>
                    <span>Asked by</span>
                    <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                      {question.author}
                    </span>
                    <span className="mx-1">{question.timestamp}</span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{question.question}</h3>
                  
                  <p className="text-gray-700 mb-3">{question.content}</p>
                  
                  <div className="flex items-center space-x-4 text-gray-500">
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <ThumbsUp className="h-5 w-5" />
                      <span>{question.upvotes} upvotes</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <MessageCircle className="h-5 w-5" />
                      <span>{question.answers} answers</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-blue-600">
                      <Eye className="h-5 w-5" />
                      <span>{question.views} views</span>
                    </button>
                    <button 
                      className="flex items-center space-x-1 hover:text-blue-600"
                      onClick={() => handleRemoveBookmark(question.id)}
                    >
                      <Bookmark className="h-5 w-5 text-blue-600 fill-current" />
                      <span>Saved</span>
                    </button>
                    <button className="p-1 hover:bg-gray-100 rounded">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>

                {/* Top Answer Preview */}
                <div className="p-4 bg-gray-50 border-t border-gray-300">
                  <div className="flex items-start">
                    <img 
                      src="https://via.placeholder.com/32x32/10b981/ffffff?text=AD" 
                      alt="Answerer Avatar" 
                      className="w-8 h-8 rounded-full mr-3"
                    />
                    <div className="flex-1">
                      <div className="flex items-center text-sm text-gray-500 mb-1">
                        <span className="font-medium text-gray-900 mr-2">Senior Developer</span>
                        <span className="flex items-center">
                          <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                          <span className="text-green-600">Top Writer</span>
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm line-clamp-2">
                        The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing state structure to avoid unnecessary re-renders, and using virtualization for large lists. Additionally, consider using React DevTools Profiler to identify performance bottlenecks in your application.
                      </p>
                      <div className="flex items-center mt-2">
                        <button className="text-blue-600 text-sm font-medium hover:underline">
                          {question.answers > 1 ? `View all ${question.answers} answers` : 'View answer'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Load More Button */}
          <div className="mt-8 flex justify-center">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
              Load More Bookmarks
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default BookmarksPage;