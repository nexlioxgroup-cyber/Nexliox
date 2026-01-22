'use client';

import React, { useState } from 'react';
import { BookOpen, Edit3, Clock, User, Search, FileText, Users, TrendingUp } from 'lucide-react';

// Mock data for subreddit
const mockSubreddit = {
  name: 'technology',
  title: 'r/technology',
  description: 'A community for discussing technology news, innovations, and developments.',
  members: 5423000,
  activeUsers: 18500,
  icon: 'https://via.placeholder.com/100x100/6366f1/ffffff?text=T',
};

// Mock data for wiki pages
const mockWikiPages = [
  {
    id: 'welcome',
    title: 'Welcome to r/technology',
    content: 'This is the main page for the technology subreddit. Here you will find all the information you need to know about our community.',
    lastEditedBy: 'u/moderator1',
    lastEditedAt: '2023-11-15T10:30:00Z',
    revision: 12,
  },
  {
    id: 'faq',
    title: 'Frequently Asked Questions',
    content: 'Find answers to common questions about the technology subreddit, its rules, and how to participate effectively.',
    lastEditedBy: 'u/moderator2',
    lastEditedAt: '2023-10-22T14:45:00Z',
    revision: 8,
  },
  {
    id: 'rules',
    title: 'Detailed Rules',
    content: 'Comprehensive explanation of all community rules with examples and guidelines for compliance.',
    lastEditedBy: 'u/moderator3',
    lastEditedAt: '2023-09-30T09:15:00Z',
    revision: 5,
  },
  {
    id: 'resources',
    title: 'Helpful Resources',
    content: 'Curated list of useful websites, tools, and resources related to technology discussions.',
    lastEditedBy: 'u/moderator1',
    lastEditedAt: '2023-08-18T16:20:00Z',
    revision: 3,
  },
  {
    id: 'events',
    title: 'Community Events',
    content: 'Information about upcoming tech events, AMAs, and community meetups organized by our members.',
    lastEditedBy: 'u/moderator2',
    lastEditedAt: '2023-07-05T11:30:00Z',
    revision: 7,
  },
];

const mockWikiContent = {
  welcome: `# Welcome to r/technology

Welcome to our technology subreddit! This community is dedicated to discussing all things technology-related, from the latest news to in-depth analysis.

## What We Discuss
- Latest technology news and announcements
- Software development and programming
- Hardware reviews and discussions
- Tech industry trends and analysis
- AI and machine learning advancements

## Guidelines
Please remember to keep discussions civil and on-topic. Personal attacks are not tolerated, and all posts should be relevant to technology.

## Getting Started
- Read our [detailed rules](/miniapps/hivesphere/wiki/rules)
- Check out our [FAQ](/miniapps/hivesphere/wiki/faq) for common questions
- Explore our [resources](/miniapps/hivesphere/wiki/resources) page for helpful links

Thank you for being part of our community!`,
  
  faq: `# Frequently Asked Questions

## How do I post in this subreddit?
Simply click the "Create Post" button at the top of the page and follow the prompts.

## What types of posts are allowed?
Posts should be related to technology. This includes news, discussions, questions, and resources related to tech.

## Are self-promotional posts allowed?
Self-promotion is allowed if it's relevant and valuable to the community. Please use the weekly self-promotion thread when available.

## How do I report inappropriate content?
Use the report button on any post or comment that violates our rules.

## Can I share job opportunities?
Yes, we have a weekly job posting thread. Please don't post job opportunities outside of that thread.`,
};

const SubredditWikiPage = () => {
  const [selectedPage, setSelectedPage] = useState('welcome');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('view');

  const selectedWikiPage = mockWikiPages.find(page => page.id === selectedPage) || mockWikiPages[0];
  const content = mockWikiContent[selectedPage as keyof typeof mockWikiContent] || selectedWikiPage.content;

  const filteredPages = mockWikiPages.filter(page => 
    page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    page.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-4">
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

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-1/4">
          <div className="bg-white rounded-lg border border-gray-300 p-4 sticky top-4">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
              <BookOpen className="h-5 w-5 mr-2" />
              Wiki Pages
            </h2>
            
            <div className="relative mb-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search wiki..."
                className="w-full bg-gray-100 text-gray-900 rounded py-2 px-3 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredPages.map((page) => (
                <button
                  key={page.id}
                  onClick={() => setSelectedPage(page.id)}
                  className={`w-full text-left p-2 rounded ${
                    selectedPage === page.id
                      ? 'bg-blue-100 text-blue-800 font-medium'
                      : 'hover:bg-gray-100'
                  }`}
                >
                  <div className="font-medium">{page.title}</div>
                  <div className="text-xs text-gray-500 truncate">{page.content.substring(0, 60)}...</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
          <div className="bg-white rounded-lg border border-gray-300 overflow-hidden">
            {/* Page Header */}
            <div className="border-b border-gray-300 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{selectedWikiPage.title}</h1>
                  <div className="flex items-center text-sm text-gray-500 mt-1">
                    <span className="flex items-center mr-4">
                      <User className="h-4 w-4 mr-1" />
                      Last edited by {selectedWikiPage.lastEditedBy}
                    </span>
                    <span className="flex items-center mr-4">
                      <Clock className="h-4 w-4 mr-1" />
                      {formatDate(selectedWikiPage.lastEditedAt)}
                    </span>
                    <span className="flex items-center">
                      Revision #{selectedWikiPage.revision}
                    </span>
                  </div>
                </div>
                <button className="flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm">
                  <Edit3 className="h-4 w-4 mr-1" />
                  Edit
                </button>
              </div>
              
              {/* Tabs */}
              <div className="flex border-b border-gray-200 mt-4">
                <button
                  onClick={() => setActiveTab('view')}
                  className={`py-2 px-4 font-medium ${
                    activeTab === 'view'
                      ? 'text-gray-900 border-b-2 border-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  View
                </button>
                <button
                  onClick={() => setActiveTab('history')}
                  className={`py-2 px-4 font-medium ${
                    activeTab === 'history'
                      ? 'text-gray-900 border-b-2 border-gray-900'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  History
                </button>
              </div>
            </div>
            
            {/* Page Content */}
            <div className="p-6">
              {activeTab === 'view' ? (
                <div className="prose max-w-none">
                  {content.split('\n').map((line, index) => {
                    if (line.startsWith('# ')) {
                      return <h1 key={index} className="text-2xl font-bold text-gray-900 mb-4">{line.substring(2)}</h1>;
                    } else if (line.startsWith('## ')) {
                      return <h2 key={index} className="text-xl font-bold text-gray-900 mt-6 mb-3">{line.substring(3)}</h2>;
                    } else if (line.startsWith('### ')) {
                      return <h3 key={index} className="text-lg font-bold text-gray-900 mt-4 mb-2">{line.substring(4)}</h3>;
                    } else if (line.trim() === '') {
                      return <div key={index} className="mb-4"></div>;
                    } else {
                      return <p key={index} className="mb-3 text-gray-700">{line}</p>;
                    }
                  })}
                </div>
              ) : (
                <div>
                  <h3 className="font-bold text-lg mb-4">Revision History</h3>
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((rev) => (
                      <div key={rev} className="border-b border-gray-200 pb-4">
                        <div className="flex justify-between">
                          <div>
                            <span className="font-medium">Revision #{selectedWikiPage.revision - rev + 1}</span>
                            <span className="text-gray-500 ml-2">by {selectedWikiPage.lastEditedBy}</span>
                          </div>
                          <span className="text-gray-500">{formatDate(selectedWikiPage.lastEditedAt)}</span>
                        </div>
                        <p className="text-gray-600 mt-2">Minor edit: Updated guidelines</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Additional Info */}
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-medium text-blue-800 flex items-center">
              <BookOpen className="h-5 w-5 mr-2" />
              About the Wiki
            </h3>
            <p className="text-blue-700 mt-2">
              This wiki is a collaborative space where community members can contribute information 
              about the subreddit, its rules, and related topics. Anyone can edit wiki pages, 
              but changes are subject to moderator approval.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubredditWikiPage;