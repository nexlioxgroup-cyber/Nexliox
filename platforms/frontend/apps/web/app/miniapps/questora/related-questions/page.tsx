'use client';

import React from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Hash, Search } from 'lucide-react';

// Mock data for related questions
const mockRelatedQuestions = [
  {
    id: '1',
    question: 'What are the best practices for React performance optimization?',
    author: 'React Developer',
    topic: 'React (Software)',
    answers: 12,
    upvotes: 245,
    views: 12400,
    timestamp: '5 hours ago',
    content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance...',
  },
  {
    id: '2',
    question: 'How to optimize React component rendering?',
    author: 'Frontend Expert',
    topic: 'React (Software)',
    answers: 8,
    upvotes: 189,
    views: 8700,
    timestamp: '2 hours ago',
    content: 'I\'m working on a large React application and experiencing performance issues. What are the best techniques to optimize component rendering?',
  },
  {
    id: '3',
    question: 'React.memo vs useMemo vs useCallback - when to use each?',
    author: 'React Specialist',
    topic: 'React (Software)',
    answers: 15,
    upvotes: 156,
    views: 9200,
    timestamp: '1 day ago',
    content: 'I\'m confused about when to use React.memo, useMemo, and useCallback. Can someone explain the differences and use cases?',
  },
  {
    id: '4',
    question: 'What are the common React performance bottlenecks?',
    author: 'Senior Developer',
    topic: 'React (Software)',
    answers: 6,
    upvotes: 124,
    views: 6500,
    timestamp: '3 days ago',
    content: 'I\'m trying to identify performance bottlenecks in my React app. What are the most common issues to look out for?',
  },
  {
    id: '5',
    question: 'How to implement code splitting in React?',
    author: 'React Enthusiast',
    topic: 'React (Software)',
    answers: 10,
    upvotes: 98,
    views: 5400,
    timestamp: '4 days ago',
    content: 'I want to improve my React app\'s initial load time. How do I implement code splitting effectively?',
  },
  {
    id: '6',
    question: 'React Server Components vs Client Components performance',
    author: 'React Core Team Member',
    topic: 'React (Software)',
    answers: 7,
    upvotes: 210,
    views: 11200,
    timestamp: '1 week ago',
    content: 'With the introduction of React Server Components, how do they compare to Client Components in terms of performance?',
  },
];

const mockQuestion = {
  id: '0',
  question: 'What are the best practices for React performance optimization?',
  author: 'React Developer',
  topic: 'React (Software)',
  answers: 12,
  upvotes: 245,
  views: 12400,
  timestamp: '5 hours ago',
  content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance. What techniques do you recommend?',
};

const RelatedQuestionsPage = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Original Question */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <User className="h-5 w-5 text-gray-400" />
            <span className="font-semibold text-gray-900">{mockQuestion.author}</span>
            <span className="text-gray-500">·</span>
            <span className="text-gray-500 text-sm">{mockQuestion.timestamp}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-4">{mockQuestion.question}</h1>
          <p className="text-gray-700 mb-4">{mockQuestion.content}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="flex items-center space-x-1">
              <MessageCircle className="h-4 w-4" />
              <span>{mockQuestion.answers} answers</span>
            </span>
            <span className="flex items-center space-x-1">
              <Eye className="h-4 w-4" />
              <span>{mockQuestion.views} views</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>#{mockQuestion.topic}</span>
            </span>
          </div>
        </div>

        {/* Related Questions */}
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Related Questions</h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Search related questions..."
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
          </div>
          
          <div className="space-y-6">
            {mockRelatedQuestions.map((question) => (
              <div key={question.id} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                <div className="flex items-start space-x-4">
                  <div className="flex flex-col items-center">
                    <ThumbsUp className="h-5 w-5 text-gray-400" />
                    <span className="text-sm font-medium mt-1">{question.upvotes}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="font-semibold text-gray-900">{question.author}</span>
                      <span className="text-gray-500">·</span>
                      <span className="text-gray-500 text-sm">{question.timestamp}</span>
                    </div>
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{question.question}</h3>
                    <p className="text-gray-700 mb-4">{question.content}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center space-x-1">
                        <MessageCircle className="h-4 w-4" />
                        <span>{question.answers} answers</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Eye className="h-4 w-4" />
                        <span>{question.views} views</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <span>#{question.topic}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 flex justify-center">
            <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50">
              Load More Related Questions
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelatedQuestionsPage;