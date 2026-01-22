'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Hash, Users, BookOpen, Globe } from 'lucide-react';

// Mock data for questions
const mockQuestions = [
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
    userUpvoted: false,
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
    userUpvoted: true,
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
    userUpvoted: false,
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
    userUpvoted: false,
  },
  {
    id: '5',
    question: 'How can I improve my problem-solving skills as a developer?',
    author: 'Code Learner',
    topic: 'Software Development',
    answers: 9,
    upvotes: 156,
    views: 9800,
    timestamp: '6 hours ago',
    content: 'I often get stuck when facing complex problems. What strategies can I use to improve my problem-solving abilities?',
    userUpvoted: false,
  },
];

const topics = [
  { name: 'Technology', questions: '2.1M', icon: '💻' },
  { name: 'Science', questions: '850K', icon: '🔬' },
  { name: 'Business', questions: '1.2M', icon: '💼' },
  { name: 'Health', questions: '650K', icon: '🏥' },
  { name: 'Education', questions: '1.8M', icon: '📚' },
  { name: 'Sports', questions: '920K', icon: '⚽' },
  { name: 'Entertainment', questions: '1.5M', icon: '🎬' },
  { name: 'Politics', questions: '750K', icon: '🏛️' },
];

const QuestoraExplorePage = () => {
  const [questions, setQuestions] = useState(mockQuestions);
  const [sortBy, setSortBy] = useState('Most Recent');
  const [activeTab, setActiveTab] = useState('Questions');

  const handleUpvote = (questionId: string) => {
    setQuestions(questions.map(question => {
      if (question.id === questionId) {
        const newUpvotes = question.userUpvoted ? question.upvotes - 1 : question.upvotes + 1;
        return {
          ...question,
          upvotes: newUpvotes,
          userUpvoted: !question.userUpvoted
        };
      }
      return question;
    }));
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-4">
        <button
          onClick={() => setActiveTab('Questions')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'Questions'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Questions
        </button>
        <button
          onClick={() => setActiveTab('Topics')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'Topics'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Topics
        </button>
      </div>

      {/* Sort Options */}
      {activeTab === 'Questions' && (
        <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
          {['Most Recent', 'Most Votes', 'Most Answers', 'Most Views', 'Following'].map((option) => (
            <button
              key={option}
              onClick={() => setSortBy(option)}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                sortBy === option
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {activeTab === 'Questions' ? (
        <div className="space-y-6">
          {questions.map(question => (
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
                  <button 
                    onClick={() => handleUpvote(question.id)}
                    className={`flex items-center space-x-1 ${
                      question.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                    }`}
                  >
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
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <Share className="h-5 w-5" />
                    <span>Share</span>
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
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {topics.map((topic, index) => (
            <div key={index} className="bg-white border border-gray-300 rounded-lg p-4 flex items-center">
              <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-4 text-xl">
                {topic.icon}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">{topic.name}</h3>
                <p className="text-gray-500">{topic.questions} questions</p>
              </div>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium">
                Follow
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Load More Button */}
      {activeTab === 'Questions' && (
        <div className="mt-8 flex justify-center">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-full font-medium transition-colors">
            Load More Questions
          </button>
        </div>
      )}
    </div>
  );
};

export default QuestoraExplorePage;