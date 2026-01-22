'use client';

import React, { useState } from 'react';
import { User, Users, MessageCircle, ThumbsUp, Award, Settings, Edit3, Mail, Link as LinkIcon, MapPin, Calendar, TrendingUp, BookOpen, Hash } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  id: '1',
  name: 'React Developer',
  username: 'reactdev',
  bio: 'Senior Frontend Engineer | React Specialist | Open Source Contributor | Building the web of tomorrow',
  location: 'San Francisco, CA',
  website: 'https://reactdev.dev',
  joinDate: 'Joined March 2020',
  followers: 1245,
  following: 890,
  answers: 320,
  questions: 45,
  upvotes: 12400,
  topWriter: true,
  badges: ['Top Writer 2023', 'Helpful', 'Verified'],
  topics: ['React (Software)', 'JavaScript', 'Frontend Development', 'TypeScript'],
};

// Mock data for user's answers
const userAnswers = [
  {
    id: '1',
    question: 'What are the best practices for React performance optimization?',
    content: 'The best practices for React performance optimization include using React.memo() for component memoization, implementing useCallback() and useMemo() hooks appropriately...',
    upvotes: 189,
    answers: 12,
    timestamp: '5 hours ago',
  },
  {
    id: '2',
    question: 'How does machine learning differ from traditional programming?',
    content: 'Machine learning differs from traditional programming in that instead of explicitly programming rules, we provide data and let the algorithm learn patterns...',
    upvotes: 120,
    answers: 8,
    timestamp: '2 days ago',
  },
];

// Mock data for user's questions
const userQuestions = [
  {
    id: '1',
    question: 'What are the new features in React 19?',
    content: 'I\'m curious about the new features that are coming in React 19. What improvements can we expect?',
    upvotes: 45,
    answers: 8,
    timestamp: '1 week ago',
  },
];

const OwnProfilePage = () => {
  const [activeTab, setActiveTab] = useState('answers');
  const [isFollowing, setIsFollowing] = useState(false);

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Profile Header */}
      <div className="bg-white border border-gray-300 rounded-lg p-6 mb-6">
        <div className="flex flex-col md:flex-row">
          <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
            <img 
              src="https://via.placeholder.com/120x120/6366f1/ffffff?text=RD" 
              alt="Profile Avatar" 
              className="w-30 h-30 rounded-full"
            />
          </div>
          
          <div className="flex-1">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center">
                  <h1 className="text-2xl font-bold text-gray-900">{userProfile.name}</h1>
                  {userProfile.topWriter && (
                    <span className="ml-2 flex items-center bg-green-100 text-green-800 text-xs font-medium px-2 py-1 rounded-full">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Top Writer
                    </span>
                  )}
                </div>
                <p className="text-gray-600">@{userProfile.username}</p>
              </div>
              
              <div className="flex space-x-3 mt-4 md:mt-0">
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100">
                  <Mail className="h-4 w-4 mr-1" />
                  <span>Message</span>
                </button>
                <button className="flex items-center px-4 py-2 border border-gray-300 rounded-full text-gray-700 hover:bg-gray-100">
                  <Settings className="h-4 w-4 mr-1" />
                  <span>Edit Profile</span>
                </button>
              </div>
            </div>
            
            <p className="text-gray-700 mt-4">{userProfile.bio}</p>
            
            <div className="flex flex-wrap items-center text-sm text-gray-500 mt-4 space-x-4">
              <div className="flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                <span>{userProfile.location}</span>
              </div>
              <div className="flex items-center">
                <LinkIcon className="h-4 w-4 mr-1" />
                <a href={userProfile.website} className="text-blue-600 hover:underline">{userProfile.website}</a>
              </div>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                <span>{userProfile.joinDate}</span>
              </div>
            </div>
            
            <div className="flex items-center text-sm text-gray-500 mt-4 space-x-6">
              <span className="font-medium text-gray-900">{userProfile.answers}</span>
              <span>Answers</span>
              <span className="font-medium text-gray-900">{userProfile.questions}</span>
              <span>Questions</span>
              <span className="font-medium text-gray-900">{userProfile.upvotes}</span>
              <span>Upvotes</span>
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-3">Badges</h3>
        <div className="flex flex-wrap gap-2">
          {userProfile.badges.map((badge, index) => (
            <span 
              key={index} 
              className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm"
            >
              <Award className="h-3 w-3 mr-1" />
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* Topics Followed */}
      <div className="mb-6">
        <h3 className="text-lg font-bold text-gray-900 mb-3">Topics</h3>
        <div className="flex flex-wrap gap-2">
          {userProfile.topics.map((topic, index) => (
            <span 
              key={index} 
              className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-800 text-sm"
            >
              <Hash className="h-3 w-3 mr-1" />
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* Profile Tabs */}
      <div className="border-b border-gray-300 mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'answers', label: 'Answers', count: userProfile.answers, icon: MessageCircle },
            { id: 'questions', label: 'Questions', count: userProfile.questions, icon: BookOpen },
            { id: 'posts', label: 'Posts', count: 0, icon: BookOpen },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
              <span className="ml-2 bg-gray-100 text-gray-800 text-xs font-medium px-2 py-0.5 rounded-full">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'answers' && (
          <div className="space-y-6">
            {userAnswers.map(answer => (
              <div key={answer.id} className="bg-white border border-gray-300 rounded-lg p-4">
                <h3 className="font-bold text-gray-900 mb-2">{answer.question}</h3>
                <p className="text-gray-700 mb-3 line-clamp-2">{answer.content}</p>
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{answer.upvotes} upvotes</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <MessageCircle className="h-4 w-4" />
                    <span>{answer.answers} answers</span>
                  </button>
                  <span className="text-sm">{answer.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {activeTab === 'questions' && (
          <div className="space-y-6">
            {userQuestions.map(question => (
              <div key={question.id} className="bg-white border border-gray-300 rounded-lg p-4">
                <h3 className="font-bold text-gray-900 mb-2">{question.question}</h3>
                <p className="text-gray-700 mb-3 line-clamp-2">{question.content}</p>
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <ThumbsUp className="h-4 w-4" />
                    <span>{question.upvotes} upvotes</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:text-blue-600">
                    <MessageCircle className="h-4 w-4" />
                    <span>{question.answers} answers</span>
                  </button>
                  <span className="text-sm">{question.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default OwnProfilePage;