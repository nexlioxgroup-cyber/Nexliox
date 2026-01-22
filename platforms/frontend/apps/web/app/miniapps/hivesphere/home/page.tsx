'use client';

import { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, Bookmark, User, Users, TrendingUp, Clock, ChevronUp, ChevronDown, MoreHorizontal } from 'lucide-react';
import PostItem from './components/PostItem';
import Sidebar from './components/Sidebar';
import { Post, handleVote, handleSave } from './utils/votingUtils';

// Mock data for posts
const mockPosts: Post[] = [
  {
    id: '1',
    title: 'What are your thoughts on the new React features?',
    content: 'Just watched the latest React conference and I\'m excited about the new concurrent features. What do you think?',
    author: 'u/react_dev',
    subreddit: 'r/reactjs',
    timestamp: '3 hours ago',
    upvotes: 245,
    downvotes: 12,
    comments: 89,
    awards: 3,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '2',
    title: 'Showcase Sunday - What are you working on this week?',
    content: 'I finished my first Next.js project this week. It\'s a simple task management app with authentication.',
    author: 'u/nextjs_newbie',
    subreddit: 'r/webdev',
    timestamp: '5 hours ago',
    upvotes: 189,
    downvotes: 5,
    comments: 124,
    awards: 1,
    isUpvoted: true,
    isDownvoted: false,
    isSaved: true,
  },
  {
    id: '3',
    title: 'Hiring thread - Post your open positions here',
    content: 'We\'re looking for a senior React developer with experience in TypeScript. Remote positions available.',
    author: 'u/hiring_manager',
    subreddit: 'r/jobs',
    timestamp: '7 hours ago',
    upvotes: 156,
    downvotes: 3,
    comments: 42,
    awards: 0,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
  {
    id: '4',
    title: 'Weekly discussion - What\'s everyone learning this week?',
    content: 'I\'m diving deep into GraphQL and trying to understand how it compares to REST for my current project.',
    author: 'u/learning_coder',
    subreddit: 'r/learnprogramming',
    timestamp: '1 day ago',
    upvotes: 312,
    downvotes: 8,
    comments: 210,
    awards: 5,
    isUpvoted: false,
    isDownvoted: false,
    isSaved: false,
  },
];

const HiveSphereHomePage = () => {
  const [posts, setPosts] = useState<Post[]>(mockPosts);
  const [activeTab, setActiveTab] = useState<'best' | 'hot' | 'new'>('hot');
  const [sortBy, setSortBy] = useState<'hot' | 'top' | 'new'>('hot');

  const handleVoteWithUpdate = (id: string, type: 'up' | 'down') => {
    setPosts(handleVote(posts, id, type));
  };

  const handleSaveWithUpdate = (id: string) => {
    setPosts(handleSave(posts, id));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="px-4 py-3 flex items-center">
            <div className="flex space-x-1 bg-gray-200 rounded-full p-1">
              {(['best', 'hot', 'new'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1 rounded-full text-sm font-medium ${
                    activeTab === tab
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <div className="ml-4 flex items-center space-x-4">
              <span className="text-gray-500">•</span>
              <div className="flex space-x-2">
                {(['hot', 'top', 'new'] as const).map((option) => (
                  <button
                    key={option}
                    onClick={() => setSortBy(option)}
                    className={`px-3 py-1 rounded-full text-xs ${
                      sortBy === option
                        ? 'bg-gray-800 text-white'
                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    }`}
                  >
                    {option.charAt(0).toUpperCase() + option.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </header>

        <div className="flex">
          {/* Main Content */}
          <main className="flex-1 min-w-0">
            <div className="divide-y divide-gray-300">
              {posts.map((post) => (
                <PostItem 
                  key={post.id} 
                  post={post} 
                  onVote={handleVoteWithUpdate} 
                  onSave={handleSaveWithUpdate} 
                />
              ))}
            </div>
          </main>

          <Sidebar />
        </div>
      </div>
    </div>
  );
};

export default HiveSphereHomePage;