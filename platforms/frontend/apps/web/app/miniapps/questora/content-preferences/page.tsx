'use client';

import React, { useState } from 'react';
import { Filter, BookOpen, MessageCircle, ThumbsUp, Eye, TrendingUp, Award, Hash, Users, Settings, Star } from 'lucide-react';

const ContentPreferencesPage = () => {
  const [preferences, setPreferences] = useState({
    showMatureContent: false,
    hideLowQuality: true,
    showTopWriterAnswers: true,
    showAnswerPreviews: true,
    defaultSort: 'most_upvoted',
    showRelatedQuestions: true,
    showAnswerSuggestions: true,
    showTopicSuggestion: true,
    hideSponsored: false,
    showReadingTime: true,
    showAuthorBadges: true,
    showAnswerStats: true,
    filterAnswersBy: 'all',
    hideAnswersFrom: [],
  });

  const [blockedTopics, setBlockedTopics] = useState<string[]>(['Politics', 'Controversial Topic']);
  const [followedTopics, setFollowedTopics] = useState<string[]>(['React (Software)', 'Machine Learning', 'JavaScript']);

  const handlePreferenceChange = (key: keyof typeof preferences, value: any) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const togglePreference = (key: keyof typeof preferences) => {
    setPreferences(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleTopic = (topic: string) => {
    if (blockedTopics.includes(topic)) {
      setBlockedTopics(blockedTopics.filter(t => t !== topic));
    } else {
      setBlockedTopics([...blockedTopics, topic]);
    }
  };

  const availableTopics = [
    'React (Software)', 'Machine Learning', 'JavaScript', 'TypeScript', 
    'Python', 'Web Development', 'Frontend Development', 'Backend Development',
    'Artificial Intelligence', 'Data Science', 'Mobile Development', 'DevOps',
    'UI/UX Design', 'Product Management', 'Politics', 'Sports', 'Entertainment'
  ];

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Content Preferences</h1>
        <p className="text-gray-600">Customize how content appears in your feed</p>
      </div>

      <div className="space-y-6">
        {/* Content Filtering */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Content Filtering
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Mature Content</h3>
                <p className="text-sm text-gray-500">Display content that may contain sensitive topics</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Hide Low-Quality Content</h3>
                <p className="text-sm text-gray-500">Filter out content with low engagement or poor quality</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Top Writer Answers</h3>
                <p className="text-sm text-gray-500">Highlight answers from verified Top Writers</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Hide Sponsored Content</h3>
                <p className="text-sm text-gray-500">Don't show sponsored questions or answers</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-gray-200">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Answer Display */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <MessageCircle className="h-5 w-5 mr-2" />
            Answer Display
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Answer Previews</h3>
                <p className="text-sm text-gray-500">Display preview text for answers in the feed</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Reading Time</h3>
                <p className="text-sm text-gray-500">Display estimated reading time for answers</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Author Badges</h3>
                <p className="text-sm text-gray-500">Display badges like Top Writer, Verified, etc.</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Answer Stats</h3>
                <p className="text-sm text-gray-500">Display upvotes, comments, and view counts</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Sort Order</label>
              <select 
                value={preferences.defaultSort}
                onChange={(e) => handlePreferenceChange('defaultSort', e.target.value)}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
              >
                <option value="most_upvoted">Most Upvoted</option>
                <option value="most_recent">Most Recent</option>
                <option value="most_comments">Most Comments</option>
                <option value="most_views">Most Views</option>
              </select>
            </div>
          </div>
        </div>

        {/* Content Suggestions */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Star className="h-5 w-5 mr-2" />
            Content Suggestions
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Related Questions</h3>
                <p className="text-sm text-gray-500">Display related questions based on your activity</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Answer Suggestions</h3>
                <p className="text-sm text-gray-500">Get suggestions for answers you might want to write</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900">Show Topic Suggestions</h3>
                <p className="text-sm text-gray-500">Get suggestions for topics you might want to follow</p>
              </div>
              <div className="relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none bg-blue-600">
                <span className="sr-only">Enable</span>
                <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200 translate-x-0"></span>
              </div>
            </div>
          </div>
        </div>

        {/* Blocked Topics */}
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <Hash className="h-5 w-5 mr-2" />
            Blocked Topics
          </h2>
          
          <div className="mb-4">
            <h3 className="font-medium text-gray-900 mb-2">Topics you've blocked:</h3>
            <div className="flex flex-wrap gap-2">
              {blockedTopics.map(topic => (
                <span 
                  key={topic} 
                  className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm"
                >
                  {topic}
                  <button 
                    onClick={() => toggleTopic(topic)}
                    className="ml-2 text-red-800 hover:text-red-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Available Topics:</h3>
            <div className="flex flex-wrap gap-2">
              {availableTopics
                .filter(topic => !blockedTopics.includes(topic))
                .map(topic => (
                  <button
                    key={topic}
                    onClick={() => toggleTopic(topic)}
                    className="px-3 py-1 rounded-full text-sm bg-gray-200 text-gray-700 hover:bg-gray-300"
                  >
                    {topic}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentPreferencesPage;