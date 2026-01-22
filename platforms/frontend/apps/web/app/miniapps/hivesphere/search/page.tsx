'use client';

import React, { useState } from 'react';
import { Search, Filter, MessageCircle, ArrowUp, ArrowDown, Award, User, Users, TrendingUp } from 'lucide-react';

// Define types for search results
interface PostResult {
  id: string;
  type: 'post';
  title: string;
  author: string;
  community: string;
  upvotes: number;
  comments: number;
  awards: number;
  timestamp: string;
  content: string;
  userVote: 'up' | 'down' | null;
}

interface CommunityResult {
  id: string;
  type: 'community';
  name: string;
  members: number;
  description: string;
}

interface UserResult {
  id: string;
  type: 'user';
  username: string;
  fullName: string;
  karma: number;
  about: string;
}

// Mock data for search results
const mockSearchResults: (PostResult | CommunityResult | UserResult)[] = [
  {
    id: '1',
    type: 'post' as const,
    title: 'What is the most interesting thing you learned this week?',
    author: 'u/curious_mind',
    community: 'r/AskReddit',
    upvotes: 2450,
    comments: 432,
    awards: 12,
    timestamp: '4 hours ago',
    content: 'Just curious to know what interesting facts or insights you all discovered recently. Share away!',
    userVote: null,
  },
  {
    id: '2',
    type: 'post' as const,
    title: 'Show off your workspace setup!',
    author: 'u/tech_enthusiast',
    community: 'r/buildapc',
    upvotes: 1890,
    comments: 210,
    awards: 8,
    timestamp: '2 hours ago',
    content: 'I just upgraded my desk and wanted to share the new setup. What does yours look like?',
    userVote: 'up',
  },
  {
    id: '3',
    type: 'post' as const,
    title: 'TIL that honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly good to eat.',
    author: 'u/todayilearned',
    community: 'r/todayilearned',
    upvotes: 15600,
    comments: 876,
    awards: 45,
    timestamp: '6 hours ago',
    content: 'Found this fascinating fact while reading about ancient preservation methods.',
    userVote: null,
  },
  {
    id: '4',
    type: 'community' as const,
    name: 'r/technology',
    members: 5423000,
    description: 'A community for discussing technology news, innovations, and developments.',
  },
  {
    id: '5',
    type: 'post' as const,
    title: 'My 6-month journey learning to code - finally got my first developer job!',
    author: 'u/new_dev',
    community: 'r/cscareerquestions',
    upvotes: 3200,
    comments: 156,
    awards: 18,
    timestamp: '1 hour ago',
    content: 'Just wanted to share my excitement. After months of studying and building projects, I finally landed my first job as a software developer. Any advice for someone starting their journey?',
    userVote: 'down',
  },
  {
    id: '6',
    type: 'user' as const,
    username: 'u/programming_guru',
    fullName: 'Alex Johnson',
    karma: 24500,
    about: 'Senior software engineer with 10+ years of experience. Love sharing knowledge.',
  },
  {
    id: '7',
    type: 'post' as const,
    title: 'What are some underrated programming languages worth learning in 2024?',
    author: 'u/coding_novice',
    community: 'r/programming',
    upvotes: 1200,
    comments: 342,
    awards: 5,
    timestamp: '3 hours ago',
    content: 'I\'m looking to expand my skillset. Any recommendations for languages that might be worth learning?',
    userVote: null,
  },
];

const SearchResultsPage = () => {
  const [searchResults] = useState<(PostResult | CommunityResult | UserResult)[]>(mockSearchResults);
  const [searchQuery, setSearchQuery] = useState('programming');
  const [activeFilter, setActiveFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');

  const filteredResults = searchResults.filter(result => {
    if (activeFilter === 'all') return true;
    return result.type === activeFilter;
  });

  const posts = filteredResults.filter((r): r is PostResult => r.type === 'post');
  const communities = filteredResults.filter((r): r is CommunityResult => r.type === 'community');
  const users = filteredResults.filter((r): r is UserResult => r.type === 'user');

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Search Header */}
      <div className="mb-6">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-100 text-gray-900 rounded-full py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            placeholder="Search HiveSphere..."
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex border-b border-gray-300 mb-6">
        <button
          onClick={() => setActiveFilter('all')}
          className={`px-4 py-2 font-medium ${
            activeFilter === 'all'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setActiveFilter('post')}
          className={`px-4 py-2 font-medium ${
            activeFilter === 'post'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Posts
        </button>
        <button
          onClick={() => setActiveFilter('community')}
          className={`px-4 py-2 font-medium ${
            activeFilter === 'community'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Communities
        </button>
        <button
          onClick={() => setActiveFilter('user')}
          className={`px-4 py-2 font-medium ${
            activeFilter === 'user'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Users
        </button>
      </div>

      {/* Sort Options */}
      <div className="flex justify-between items-center mb-6">
        <div className="text-sm text-gray-600">
          {filteredResults.length} results for "{searchQuery}"
        </div>
        <div className="flex items-center">
          <span className="mr-2 text-gray-600">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-white border border-gray-300 rounded py-1 px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="relevance">Relevance</option>
            <option value="top">Top</option>
            <option value="new">New</option>
            <option value="hot">Hot</option>
          </select>
        </div>
      </div>

      {/* Search Results */}
      <div className="space-y-4">
        {activeFilter === 'all' || activeFilter === 'post' ? (
          <>
            {posts.map((post) => (
              <div key={post.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                <div className="flex">
                  {/* Voting Section */}
                  <div className="flex flex-col items-center p-2 bg-gray-50">
                    <button className={`p-1 rounded ${
                      post.userVote === 'up' 
                        ? 'text-orange-500' 
                        : 'text-gray-400 hover:text-orange-500'
                    }`}>
                      <ArrowUp className="h-6 w-6" />
                    </button>
                    <span className={`text-sm font-medium ${
                      post.userVote === 'up' ? 'text-orange-500' : 
                      post.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
                    }`}>
                      {post.upvotes.toLocaleString()}
                    </span>
                    <button className={`p-1 rounded ${
                      post.userVote === 'down' 
                        ? 'text-blue-500' 
                        : 'text-gray-400 hover:text-blue-500'
                    }`}>
                      <ArrowDown className="h-6 w-6" />
                    </button>
                  </div>

                  {/* Post Content */}
                  <div className="flex-1 p-3">
                    <div className="flex items-center text-sm text-gray-500 mb-1">
                      <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                        {post.community}
                      </span>
                      <span className="mx-1">•</span>
                      <span>Posted by</span>
                      <span className="mx-1 font-medium text-gray-600 hover:underline cursor-pointer">
                        {post.author}
                      </span>
                      <span className="mx-1">{post.timestamp}</span>
                      {post.awards > 0 && (
                        <>
                          <span className="mx-1">•</span>
                          <div className="flex items-center">
                            <Award className="h-4 w-4 text-yellow-500" />
                            <span className="ml-1">{post.awards}</span>
                          </div>
                        </>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{post.title}</h3>
                    
                    {post.content && (
                      <p className="text-gray-700 mb-3">{post.content}</p>
                    )}
                    
                    <div className="flex items-center space-x-4 text-gray-500">
                      <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                        <MessageCircle className="h-5 w-5" />
                        <span>{post.comments} comments</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : null}

        {activeFilter === 'all' || activeFilter === 'community' ? (
          <>
            {communities.map((community) => (
              <div key={community.id} className="bg-white rounded-lg border border-gray-300 p-4">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-3" />
                  <div>
                    <h3 className="font-medium text-gray-900">r/{community.name}</h3>
                    <p className="text-sm text-gray-600">{community.members.toLocaleString()} members</p>
                    <p className="text-sm text-gray-700 mt-1">{community.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : null}

        {activeFilter === 'all' || activeFilter === 'user' ? (
          <>
            {users.map((user) => (
              <div key={user.id} className="bg-white rounded-lg border border-gray-300 p-4">
                <div className="flex items-center">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-3" />
                  <div>
                    <h3 className="font-medium text-gray-900">{user.username}</h3>
                    <p className="text-sm text-gray-600">{user.fullName}</p>
                    <p className="text-sm text-gray-600">{user.karma.toLocaleString()} karma</p>
                    <p className="text-sm text-gray-700 mt-1">{user.about}</p>
                  </div>
                </div>
              </div>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
};

export default SearchResultsPage;