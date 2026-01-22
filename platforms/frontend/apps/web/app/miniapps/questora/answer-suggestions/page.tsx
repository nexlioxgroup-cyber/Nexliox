'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Check, Copy, Link as LinkIcon } from 'lucide-react';

// Mock data for question
const mockQuestion = {
  id: '1',
  question: 'What are the best practices for React performance optimization?',
  author: 'React Developer',
  topic: 'React (Software)',
  answers: 12,
  upvotes: 245,
  views: 12400,
  timestamp: '5 hours ago',
  content: 'I\'ve been working with React for a while now and I\'m looking for the latest best practices for optimizing performance. What techniques do you recommend?',
};

// Mock data for answer suggestions
const mockAnswerSuggestions = [
  {
    id: '1',
    author: 'Senior React Developer',
    content: `The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing bundle size, using virtualization for large lists, and profiling with React DevTools Profiler.

Here are some key techniques:

1. **React.memo()**: Prevents re-rendering of functional components when props remain the same.
2. **useCallback()**: Memoizes functions to prevent unnecessary re-renders of child components.
3. **useMemo()**: Memoizes expensive calculations to avoid recomputing on every render.
4. **Code Splitting**: Use React.lazy() and Suspense for dynamic imports.
5. **Virtualization**: For large lists, render only visible items using libraries like react-window.
6. **Profiler**: Use React DevTools Profiler to identify performance bottlenecks.`,
    upvotes: 189,
    comments: 12,
    timestamp: '3 hours ago',
    isVerified: true,
    badges: ['Top Writer', 'Expert'],
  },
  {
    id: '2',
    author: 'Frontend Performance Expert',
    content: `React performance optimization is crucial for creating smooth user experiences. Key techniques include:

- Implementing React.memo() for components that render frequently with the same props
- Using useMemo() for expensive calculations
- Implementing useCallback() for functions passed as props
- Code splitting with React.lazy() and Suspense
- Using React DevTools Profiler to identify performance bottlenecks
- Optimizing bundle size with tree shaking
- Using virtualization for large lists with libraries like react-window`,
    upvotes: 156,
    comments: 8,
    timestamp: '4 hours ago',
    isVerified: true,
    badges: ['Top Writer'],
  },
  {
    id: '3',
    author: 'React Core Team Member',
    content: `From my experience on the React core team, here are the most impactful performance optimizations:

1. **Bundle Splitting**: Split your application into smaller chunks that can be loaded on demand
2. **Component Memoization**: Use React.memo() judiciously, only for components that render frequently with the same props
3. **Hook Optimization**: Use useMemo() and useCallback() to prevent unnecessary re-renders
4. **Server Components**: Consider using React Server Components for data fetching
5. **Suspense**: Implement Suspense boundaries for better loading states
6. **Profiler**: Use React DevTools Profiler to identify actual bottlenecks`,
    upvotes: 210,
    comments: 15,
    timestamp: '2 hours ago',
    isVerified: true,
    badges: ['Top Writer', 'Verified'],
  },
];

const AnswerSuggestionsPage = () => {
  const [suggestionUpvotes, setSuggestionUpvotes] = useState<Record<string, boolean>>(
    mockAnswerSuggestions.reduce((acc, suggestion) => ({ ...acc, [suggestion.id]: false }), {})
  );
  const [selectedSuggestion, setSelectedSuggestion] = useState<string | null>(null);

  const handleSuggestionUpvote = (suggestionId: string) => {
    setSuggestionUpvotes(prev => ({
      ...prev,
      [suggestionId]: !prev[suggestionId]
    }));
  };

  const handleSelectSuggestion = (suggestionId: string) => {
    setSelectedSuggestion(suggestionId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Question Section */}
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

        {/* Answer Suggestions Section */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Answer Suggestions</h2>
          <p className="text-gray-600 mb-6">Here are some suggestions for your answer. Select one to use as your answer or create your own.</p>
          
          <div className="space-y-6">
            {mockAnswerSuggestions.map((suggestion) => (
              <div 
                key={suggestion.id} 
                className={`border rounded-xl p-6 ${selectedSuggestion === suggestion.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="flex items-center space-x-2">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="font-semibold text-gray-900">{suggestion.author}</span>
                      {suggestion.isVerified && (
                        <Check className="h-4 w-4 text-blue-600" />
                      )}
                    </div>
                    <div className="flex space-x-1">
                      {suggestion.badges.map((badge, index) => (
                        <span key={index} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                          {badge}
                        </span>
                      ))}
                    </div>
                    <span className="text-gray-500">·</span>
                    <span className="text-gray-500 text-sm">{suggestion.timestamp}</span>
                  </div>
                  <button 
                    onClick={() => handleSelectSuggestion(suggestion.id)}
                    className={`px-4 py-2 rounded-lg font-medium ${
                      selectedSuggestion === suggestion.id 
                        ? 'bg-blue-600 text-white' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {selectedSuggestion === suggestion.id ? 'Selected' : 'Select'}
                  </button>
                </div>
                
                <div className="prose max-w-none mb-4">
                  {suggestion.content.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="mb-4 text-gray-700">
                      {paragraph}
                    </p>
                  ))}
                </div>
                
                <div className="flex items-center space-x-6 text-gray-500">
                  <button
                    onClick={() => handleSuggestionUpvote(suggestion.id)}
                    className={`flex items-center space-x-1 ${suggestionUpvotes[suggestion.id] ? 'text-blue-600' : 'hover:text-blue-600'}`}
                  >
                    <ThumbsUp className="h-5 w-5" />
                    <span>{suggestion.upvotes}</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <MessageCircle className="h-5 w-5" />
                    <span>{suggestion.comments} comments</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <Share className="h-5 w-5" />
                    <span>Share</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <Bookmark className="h-5 w-5" />
                    <span>Save</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-4">
          <button
            onClick={() => {
              if (selectedSuggestion) {
                // In a real app, this would submit the selected answer
                console.log('Submitting answer:', selectedSuggestion);
              } else {
                // In a real app, this would create a new answer
                console.log('Creating new answer');
              }
            }}
            className={`px-6 py-3 rounded-lg font-medium ${
              selectedSuggestion 
                ? 'bg-blue-600 text-white hover:bg-blue-700' 
                : 'bg-gray-200 text-gray-500 cursor-not-allowed'
            }`}
            disabled={!selectedSuggestion}
          >
            {selectedSuggestion ? 'Submit Selected Answer' : 'Select an Answer First'}
          </button>
          <button
            onClick={() => {
              // In a real app, this would take the user to create their own answer
              console.log('Creating custom answer');
            }}
            className="px-6 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50"
          >
            Create Your Own Answer
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnswerSuggestionsPage;