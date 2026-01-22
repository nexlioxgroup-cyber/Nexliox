'use client';

import React from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award } from 'lucide-react';

// Mock data for answer requests
const mockAnswerRequests = [
  {
    id: '1',
    question: 'What are the best practices for React performance optimization?',
    author: 'React Developer',
    topic: 'React (Software)',
    requestedBy: 'Senior Dev',
    timestamp: '5 hours ago',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance. What techniques do you recommend?',
  },
  {
    id: '2',
    question: 'How does machine learning differ from traditional programming?',
    author: 'AI Enthusiast',
    topic: 'Machine Learning',
    requestedBy: 'ML Student',
    timestamp: '2 hours ago',
    content: 'I\'m new to machine learning and I\'m trying to understand the fundamental differences between ML and traditional programming approaches.',
  },
  {
    id: '3',
    question: 'What are the key principles of good UI/UX design?',
    author: 'Design Guru',
    topic: 'User Experience',
    requestedBy: 'UI Beginner',
    timestamp: '1 day ago',
    content: 'I\'m starting my journey in UI/UX design. What are the most important principles I should focus on learning first?',
  },
];

const AnswerRequestsPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Answer Requests</h1>
        <p className="text-gray-600">Questions that have been requested for your expertise</p>
      </div>

      {/* Answer Requests Feed */}
      <div className="space-y-6">
        {mockAnswerRequests.map(request => (
          <div key={request.id} className="bg-white border border-gray-300 rounded-lg overflow-hidden">
            {/* Question Header */}
            <div className="p-4 border-b border-gray-300">
              <div className="flex items-center text-sm text-gray-500 mb-2">
                <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                  {request.topic}
                </span>
                <span className="mx-1">•</span>
                <span>Requested by</span>
                <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                  {request.requestedBy}
                </span>
                <span className="mx-1">{request.timestamp}</span>
              </div>
              
              <h3 className="text-lg font-bold text-gray-900 mb-2">{request.question}</h3>
              
              <p className="text-gray-700 mb-3">{request.content}</p>
              
              <div className="flex items-center space-x-4 text-gray-500">
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <ThumbsUp className="h-5 w-5" />
                  <span>Upvote</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <MessageCircle className="h-5 w-5" />
                  <span>Answer</span>
                </button>
                <button className="flex items-center space-x-1 hover:text-blue-600">
                  <Share className="h-5 w-5" />
                  <span>Share</span>
                </button>
                <button className="p-1 hover:bg-gray-100 rounded">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Requests
        </button>
      </div>
    </div>
  );
};

export default AnswerRequestsPage;