'use client';

import React from 'react';
import { Shield, Users, Clock, MessageCircle } from 'lucide-react';

// Mock data for subreddit rules
const mockSubreddit = {
  name: 'technology',
  title: 'r/technology',
  description: 'A community for discussing technology news, innovations, and developments.',
  members: 5423000,
  activeUsers: 18500,
  icon: 'https://via.placeholder.com/100x100/6366f1/ffffff?text=T',
};

const mockRules = [
  {
    id: 1,
    title: 'No personal attacks',
    description: 'Keep discussions civil and respectful. Personal attacks, harassment, and hate speech are not allowed.',
    createdBy: 'u/moderator1',
    createdAt: '2020-03-15',
    priority: 1,
  },
  {
    id: 2,
    title: 'No spam or self-promotion',
    description: 'Don\'t post promotional content, advertisements, or excessive self-promotion without prior approval.',
    createdBy: 'u/moderator2',
    createdAt: '2020-03-15',
    priority: 2,
  },
  {
    id: 3,
    title: 'Stay on topic',
    description: 'Keep posts relevant to technology. Off-topic posts will be removed.',
    createdBy: 'u/moderator1',
    createdAt: '2020-03-15',
    priority: 3,
  },
  {
    id: 4,
    title: 'No doxxing or revealing personal information',
    description: 'Do not share private information about other users or individuals without their consent.',
    createdBy: 'u/moderator3',
    createdAt: '2021-07-22',
    priority: 4,
  },
  {
    id: 5,
    title: 'No illegal content',
    description: 'Do not post content that promotes illegal activities or violates laws.',
    createdBy: 'u/moderator2',
    createdAt: '2021-07-22',
    priority: 5,
  },
];

const SubredditRulesPage = () => {
  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Subreddit Header */}
      <div className="flex items-center mb-6">
        <img 
          src={mockSubreddit.icon} 
          alt={mockSubreddit.name}
          className="w-12 h-12 rounded-full mr-3"
        />
        <div>
          <h1 className="text-xl font-bold">{mockSubreddit.title}</h1>
          <p className="text-gray-600">{mockSubreddit.description}</p>
        </div>
      </div>

      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Community Rules</h1>
        <p className="text-gray-600">Guidelines that apply to this community</p>
      </div>

      {/* Rules List */}
      <div className="space-y-4">
        {mockRules.map((rule) => (
          <div key={rule.id} className="bg-white rounded-lg border border-gray-300 p-4">
            <div className="flex items-start">
              <div className="bg-blue-100 text-blue-800 rounded-full w-8 h-8 flex items-center justify-center mr-3 flex-shrink-0">
                {rule.priority}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h2 className="text-lg font-medium text-gray-900">{rule.title}</h2>
                  <span className="text-sm text-gray-500">#{rule.priority}</span>
                </div>
                <p className="text-gray-700 mt-2">{rule.description}</p>
                
                <div className="flex items-center text-sm text-gray-500 mt-3">
                  <span className="flex items-center mr-4">
                    <Users className="h-4 w-4 mr-1" />
                    Created by {rule.createdBy}
                  </span>
                  <span className="flex items-center">
                    <Clock className="h-4 w-4 mr-1" />
                    {new Date(rule.createdAt).toLocaleDateString('en-US', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Information */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-medium text-blue-800 flex items-center">
          <Shield className="h-5 w-5 mr-2" />
          About Community Rules
        </h3>
        <p className="text-blue-700 mt-2">
          Community rules are established by moderators to maintain a positive environment. 
          Violating these rules may result in your content being removed or account being banned.
        </p>
        <div className="mt-3">
          <button className="text-blue-700 font-medium hover:underline">
            Report rule violation
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubredditRulesPage;