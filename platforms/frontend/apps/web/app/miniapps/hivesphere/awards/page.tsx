'use client';

import React, { useState } from 'react';
import { Award, Heart, MessageCircle, Share, Bookmark, Users, TrendingUp, Crown, Star, Sparkles, Gift, Zap, Coffee, ThumbsUp, ThumbsDown } from 'lucide-react';

// Mock data for awards
const mockAwards = [
  {
    id: 'a1',
    name: 'Helpful',
    description: 'Awarded for providing helpful information',
    icon: '💡',
    cost: 100,
    givenCount: 1500,
    color: 'bg-blue-100',
  },
  {
    id: 'a2',
    name: 'Insightful',
    description: 'Awarded for thoughtful and deep insights',
    icon: '🧠',
    cost: 150,
    givenCount: 890,
    color: 'bg-purple-100',
  },
  {
    id: 'a3',
    name: 'Thoughtful',
    description: 'Awarded for considerate and reflective posts',
    icon: '💭',
    cost: 120,
    givenCount: 720,
    color: 'bg-green-100',
  },
  {
    id: 'a4',
    name: 'Funny',
    description: 'Awarded for humor and entertainment',
    icon: '😂',
    cost: 80,
    givenCount: 2100,
    color: 'bg-yellow-100',
  },
  {
    id: 'a5',
    name: 'Controversial',
    description: 'Awarded for sparking important debates',
    icon: '🔥',
    cost: 100,
    givenCount: 540,
    color: 'bg-red-100',
  },
  {
    id: 'a6',
    name: 'Giver',
    description: 'Awarded for being generous with awards',
    icon: '🎁',
    cost: 200,
    givenCount: 320,
    color: 'bg-pink-100',
  },
];

// Mock data for user's awarded content
const mockAwardedContent = [
  {
    id: 'p1',
    type: 'post',
    title: 'What is the most interesting thing you learned this week?',
    author: 'u/curious_mind',
    community: 'r/AskReddit',
    awardsReceived: [
      { awardId: 'a1', count: 5 },
      { awardId: 'a2', count: 3 },
      { awardId: 'a4', count: 2 },
    ],
    totalAwards: 10,
    upvotes: 2450,
    comments: 432,
  },
  {
    id: 'c1',
    type: 'comment',
    content: 'I learned that honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly good to eat.',
    author: 'u/first_commenter',
    awardsReceived: [
      { awardId: 'a1', count: 2 },
      { awardId: 'a3', count: 1 },
    ],
    totalAwards: 3,
  },
];

const AwardsPage = () => {
  const [activeTab, setActiveTab] = useState('browse');
  const [selectedAward, setSelectedAward] = useState<string | null>(null);

  const selectedAwardDetails = mockAwards.find(award => award.id === selectedAward) || mockAwards[0];

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center">
          <Award className="h-6 w-6 mr-2 text-yellow-500" />
          Awards & Reactions
        </h1>
        <p className="text-gray-600">Give recognition to quality content and interactions</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setActiveTab('browse')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'browse'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Browse Awards
        </button>
        <button
          onClick={() => setActiveTab('received')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'received'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          My Awards
        </button>
        <button
          onClick={() => setActiveTab('given')}
          className={`px-4 py-2 font-medium ${
            activeTab === 'given'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Given Awards
        </button>
      </div>

      {activeTab === 'browse' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Awards List */}
          <div className="lg:col-span-2">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Available Awards</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mockAwards.map((award) => (
                <div 
                  key={award.id}
                  className={`border rounded-lg p-4 cursor-pointer hover:shadow-md ${
                    selectedAward === award.id ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
                  }`}
                  onClick={() => setSelectedAward(award.id)}
                >
                  <div className="flex items-center">
                    <div className={`${award.color} w-12 h-12 rounded-full flex items-center justify-center text-xl mr-3`}>
                      {award.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{award.name}</h3>
                      <p className="text-sm text-gray-600">{award.description}</p>
                      <div className="flex items-center mt-2">
                        <span className="text-sm font-medium text-gray-900">{award.cost} Coins</span>
                        <span className="text-sm text-gray-500 ml-2">•</span>
                        <span className="text-sm text-gray-500 ml-2">{award.givenCount} given</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Award Details */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Award Details</h2>
            <div className="bg-white border border-gray-300 rounded-lg p-4">
              <div className="flex flex-col items-center text-center">
                <div className={`${selectedAwardDetails.color} w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-3`}>
                  {selectedAwardDetails.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900">{selectedAwardDetails.name}</h3>
                <p className="text-gray-600 mt-2">{selectedAwardDetails.description}</p>
                <div className="mt-4 w-full">
                  <div className="flex justify-between text-sm mb-1">
                    <span>Cost</span>
                    <span className="font-medium">{selectedAwardDetails.cost} Coins</span>
                  </div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Given</span>
                    <span>{selectedAwardDetails.givenCount} times</span>
                  </div>
                </div>
                <button className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium">
                  Give Award
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  You have 2,450 Coins available
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'received' ? (
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Content Awarded to Me</h2>
          <div className="space-y-4">
            {mockAwardedContent.map((content) => (
              <div key={content.id} className="bg-white border border-gray-300 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div>
                    {content.type === 'post' ? (
                      <h3 className="font-medium text-gray-900">{content.title}</h3>
                    ) : (
                      <p className="text-gray-900">{content.content}</p>
                    )}
                    <p className="text-sm text-gray-600 mt-1">
                      {content.community ? `in ${content.community}` : `by ${content.author}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{content.totalAwards} awards</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                </div>
                
                <div className="mt-3 flex flex-wrap gap-2">
                  {content.awardsReceived.map((awardRec) => {
                    const award = mockAwards.find(a => a.id === awardRec.awardId);
                    return award ? (
                      <div key={`${content.id}-${award.id}`} className="flex items-center bg-gray-100 rounded-full px-3 py-1">
                        <span className="mr-2">{award.icon}</span>
                        <span className="text-sm font-medium">{awardRec.count}</span>
                      </div>
                    ) : null;
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <h2 className="text-lg font-medium text-gray-900 mb-4">Awards I've Given</h2>
          <div className="bg-white border border-gray-300 rounded-lg p-4 text-center">
            <Award className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <h3 className="font-medium text-gray-900">No awards given yet</h3>
            <p className="text-gray-600 mt-1">
              Start giving awards to recognize quality content and contributions
            </p>
            <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded font-medium">
              Browse Content
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AwardsPage;