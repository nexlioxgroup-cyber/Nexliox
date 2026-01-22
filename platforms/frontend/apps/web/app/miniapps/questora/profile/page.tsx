'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Bookmark, MoreHorizontal, User, Eye, Clock, TrendingUp, Award, Hash, Users, BookOpen, Globe, Mail, MapPin } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  username: 'questora_user',
  fullName: 'Alex Johnson',
  bio: 'Software engineer | Tech enthusiast | Answering questions about web development and modern JavaScript',
  answers: 128,
  questions: 45,
  upvotes: 24500,
  followers: 12450,
  following: 562,
  topWriter: true,
  location: 'San Francisco, CA',
  joinedDate: 'March 2020',
  verified: true,
};

// Mock data for user questions
const mockQuestions = [
  { 
    id: '1', 
    question: 'What are the best practices for React performance optimization?',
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
    question: 'Is it worth learning TypeScript in 2024?',
    topic: 'TypeScript',
    answers: 24,
    upvotes: 412,
    views: 21300,
    timestamp: '3 hours ago',
    content: 'I\'m considering whether to invest time in learning TypeScript. What are the advantages and disadvantages compared to plain JavaScript?',
    userUpvoted: false,
  },
];

// Mock data for user answers
const mockAnswers = [
  { 
    id: '1', 
    question: 'What are the best practices for React performance optimization?',
    topic: 'React (Software)',
    upvotes: 245,
    timestamp: '5 hours ago',
    content: 'The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately, code splitting with React.lazy(), optimizing state structure to avoid unnecessary re-renders, and using virtualization for large lists. Additionally, consider using React DevTools Profiler to identify performance bottlenecks in your application.',
    userUpvoted: false,
  },
  { 
    id: '2', 
    question: 'How does machine learning differ from traditional programming?',
    topic: 'Machine Learning',
    upvotes: 189,
    timestamp: '2 hours ago',
    content: 'Machine learning differs from traditional programming in that instead of explicitly programming rules, you provide data and let the algorithm learn patterns from that data. In traditional programming, you input rules and data to get answers. In machine learning, you input data and answers to get rules.',
    userUpvoted: true,
  },
];

const QuestoraProfilePage = () => {
  const [user] = useState(userProfile);
  const [questions, setQuestions] = useState(mockQuestions);
  const [answers, setAnswers] = useState(mockAnswers);
  const [activeTab, setActiveTab] = useState('questions');
  const [isFollowing, setIsFollowing] = useState(false);

  const handleUpvote = (type: 'question' | 'answer', id: string) => {
    if (type === 'question') {
      setQuestions(questions.map(question => {
        if (question.id === id) {
          const newUpvotes = question.userUpvoted ? question.upvotes - 1 : question.upvotes + 1;
          return {
            ...question,
            upvotes: newUpvotes,
            userUpvoted: !question.userUpvoted
          };
        }
        return question;
      }));
    } else {
      setAnswers(answers.map(answer => {
        if (answer.id === id) {
          const newUpvotes = answer.userUpvoted ? answer.upvotes - 1 : answer.upvotes + 1;
          return {
            ...answer,
            upvotes: newUpvotes,
            userUpvoted: !answer.userUpvoted
          };
        }
        return answer;
      }));
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-lg border border-gray-300 mb-6">
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center">
            <img 
              src="https://via.placeholder.com/150x150/6366f1/ffffff?text=AJ" 
              alt={user.fullName} 
              className="w-32 h-32 rounded-full mb-4 md:mb-0"
            />
            
            <div className="flex-1 ml-0 md:ml-6">
              <div className="flex flex-col md:flex-row md:items-center mb-2">
                <h1 className="text-2xl font-bold mr-4">{user.fullName}</h1>
                <div className="flex items-center mb-2 md:mb-0">
                  {user.topWriter && (
                    <span className="bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded mr-2 flex items-center">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Top Writer
                    </span>
                  )}
                  {user.verified && (
                    <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2 py-1 rounded flex items-center">
                      ✓ Verified
                    </span>
                  )}
                </div>
              </div>
              
              <p className="text-gray-600 mb-2">{user.bio}</p>
              
              <div className="flex flex-wrap items-center text-sm text-gray-500 mb-4">
                <span className="flex items-center mr-4 mb-1 md:mb-0">
                  <MapPin className="h-4 w-4 mr-1" />
                  {user.location}
                </span>
                <span className="mr-4">Joined {user.joinedDate}</span>
              </div>
              
              <div className="flex space-x-3">
                <button 
                  onClick={() => setIsFollowing(!isFollowing)}
                  className={`px-6 py-2 rounded-full font-medium ${
                    isFollowing 
                      ? 'bg-white border border-gray-300 text-gray-800 hover:bg-gray-50' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
                <button className="px-6 py-2 rounded-full font-medium bg-white border border-gray-300 text-gray-800 hover:bg-gray-50">
                  Message
                </button>
                <button className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-50">
                  <MoreHorizontal className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex border-t border-gray-200 pt-4 mt-4">
            <div className="mr-8">
              <span className="font-bold text-gray-900">{user.questions}</span>
              <span className="text-gray-500 ml-1">questions</span>
            </div>
            <div className="mr-8">
              <span className="font-bold text-gray-900">{user.answers}</span>
              <span className="text-gray-500 ml-1">answers</span>
            </div>
            <div className="mr-8">
              <span className="font-bold text-gray-900">{user.upvotes}</span>
              <span className="text-gray-500 ml-1">upvotes</span>
            </div>
            <div className="mr-8">
              <span className="font-bold text-gray-900">{user.followers}</span>
              <span className="text-gray-500 ml-1">followers</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setActiveTab('questions')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'questions'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Questions
        </button>
        <button
          onClick={() => setActiveTab('answers')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'answers'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Answers
        </button>
        <button
          onClick={() => setActiveTab('posts')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'posts'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Posts
        </button>
        <button
          onClick={() => setActiveTab('spaces')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'spaces'
              ? 'border-b-2 border-blue-500 text-blue-500'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Spaces
        </button>
      </div>
      
      {/* Content */}
      {activeTab === 'questions' && (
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
                    {user.fullName}
                  </span>
                  <span className="mx-1">{question.timestamp}</span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 mb-2">{question.question}</h3>
                
                <p className="text-gray-700 mb-3">{question.content}</p>
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button 
                    onClick={() => handleUpvote('question', question.id)}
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
                      <span className="font-medium text-gray-900 mr-2">Another User</span>
                      <span className="flex items-center">
                        <TrendingUp className="h-4 w-4 mr-1 text-green-500" />
                        <span className="text-green-600">Top Writer</span>
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm line-clamp-2">
                      The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately...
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
      )}
      
      {activeTab === 'answers' && (
        <div className="space-y-6">
          {answers.map(answer => (
            <div key={answer.id} className="bg-white border border-gray-300 rounded-lg overflow-hidden">
              {/* Answer Header */}
              <div className="p-4 border-b border-gray-300">
                <div className="flex items-center text-sm text-gray-500 mb-2">
                  <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                    {answer.topic}
                  </span>
                  <span className="mx-1">•</span>
                  <span>Answered to</span>
                  <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                    {answer.question}
                  </span>
                  <span className="mx-1">{answer.timestamp}</span>
                </div>
                
                <p className="text-gray-700 mb-3">{answer.content}</p>
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button 
                    onClick={() => handleUpvote('answer', answer.id)}
                    className={`flex items-center space-x-1 ${
                      answer.userUpvoted ? 'text-blue-600' : 'hover:text-blue-600'
                    }`}
                  >
                    <ThumbsUp className="h-5 w-5" />
                    <span>{answer.upvotes} upvotes</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <MessageCircle className="h-5 w-5" />
                    <span>Comments</span>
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
      )}
    </div>
  );
};

export default QuestoraProfilePage;