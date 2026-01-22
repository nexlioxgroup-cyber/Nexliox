'use client';

import React, { useState } from 'react';
import { ArrowUp, ArrowDown, MessageCircle, Share, Bookmark, MoreHorizontal, User, ExternalLink, Copy, Flag } from 'lucide-react';

// Mock data for crossposted content
const mockCrossposts = [
  {
    id: '1',
    title: 'Original Post: What is the most interesting thing you learned this week?',
    sourceCommunity: 'r/AskReddit',
    crosspostedTo: ['r/technology', 'r/programming', 'r/learnprogramming'],
    author: 'u/curious_mind',
    upvotes: 2450,
    comments: 432,
    awards: 12,
    timestamp: '4 hours ago',
    content: 'Just curious to know what interesting facts or insights you all discovered recently. Share away!',
    userVote: null,
  },
  {
    id: '2',
    title: 'Crosspost: Show off your workspace setup!',
    sourceCommunity: 'r/buildapc',
    crosspostedTo: ['r/InteriorDesign', 'r/workspaces'],
    author: 'u/tech_enthusiast',
    upvotes: 1890,
    comments: 210,
    awards: 8,
    timestamp: '2 hours ago',
    content: 'I just upgraded my desk and wanted to share the new setup. What does yours look like?',
    userVote: 'up',
  },
  {
    id: '3',
    title: 'Repost: TIL that honey never spoils',
    sourceCommunity: 'r/todayilearned',
    crosspostedTo: ['r/science', 'r/chemistry', 'r/foodscience'],
    author: 'u/todayilearned',
    upvotes: 15600,
    comments: 876,
    awards: 45,
    timestamp: '6 hours ago',
    content: 'Found this fascinating fact while reading about ancient preservation methods.',
    userVote: null,
  },
];

const CrosspostViewPage = () => {
  const [crossposts, setCrossposts] = useState(mockCrossposts);
  const [showCrosspostDetails, setShowCrosspostDetails] = useState<string | null>(null);

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    setCrossposts(crossposts.map(post => {
      if (post.id === postId) {
        // If user is toggling the same vote, remove it
        if (post.userVote === voteType) {
          return {
            ...post,
            upvotes: voteType === 'up' ? post.upvotes - 1 : post.upvotes + 1,
            userVote: null
          };
        }
        // If user is changing vote
        if (post.userVote && post.userVote !== voteType) {
          return {
            ...post,
            upvotes: voteType === 'up' ? post.upvotes + 2 : post.upvotes - 2,
            userVote: voteType
          };
        }
        // If user is casting new vote
        return {
          ...post,
          upvotes: voteType === 'up' ? post.upvotes + 1 : post.upvotes - 1,
          userVote: voteType
        };
      }
      return post;
    }));
  };

  const toggleCrosspostDetails = (postId: string) => {
    setShowCrosspostDetails(showCrosspostDetails === postId ? null : postId);
  };

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Crossposts</h1>
        <p className="text-gray-600">Posts that have been crossposted to multiple communities</p>
      </div>

      <div className="space-y-4">
        {crossposts.map((post) => (
          <div key={post.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
            <div className="flex">
              {/* Voting Section */}
              <div className="flex flex-col items-center p-2 bg-gray-50">
                <button 
                  onClick={() => handleVote(post.id, 'up')}
                  className={`p-1 rounded ${
                    post.userVote === 'up' 
                      ? 'text-orange-500' 
                      : 'text-gray-400 hover:text-orange-500'
                  }`}
                >
                  <ArrowUp className="h-6 w-6" />
                </button>
                <span className={`text-sm font-medium ${
                  post.userVote === 'up' ? 'text-orange-500' : 
                  post.userVote === 'down' ? 'text-blue-500' : 'text-gray-700'
                }`}>
                  {post.upvotes.toLocaleString()}
                </span>
                <button 
                  onClick={() => handleVote(post.id, 'down')}
                  className={`p-1 rounded ${
                    post.userVote === 'down' 
                      ? 'text-blue-500' 
                      : 'text-gray-400 hover:text-blue-500'
                  }`}
                >
                  <ArrowDown className="h-6 w-6" />
                </button>
              </div>

              {/* Post Content */}
              <div className="flex-1 p-3">
                <div className="flex items-center text-sm text-gray-500 mb-1">
                  <span className="font-medium text-blue-600 hover:underline cursor-pointer">
                    {post.sourceCommunity}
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
                        <Flag className="h-4 w-4 text-yellow-500" />
                        <span className="ml-1">{post.awards}</span>
                      </div>
                    </>
                  )}
                </div>
                
                <h3 className="text-lg font-medium text-gray-900 mb-2">{post.title}</h3>
                
                {post.content && (
                  <p className="text-gray-700 mb-3">{post.content}</p>
                )}
                
                {/* Crosspost indicator */}
                <div className="mb-3 p-2 bg-blue-50 rounded border border-blue-200">
                  <div className="flex items-center text-blue-700 mb-1">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    <span className="font-medium">Crossposted to:</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {post.crosspostedTo.map((community, index) => (
                      <span 
                        key={index} 
                        className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full"
                      >
                        {community}
                      </span>
                    ))}
                  </div>
                  
                  <button 
                    onClick={() => toggleCrosspostDetails(post.id)}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-800 underline"
                  >
                    {showCrosspostDetails === post.id ? 'Hide details' : 'Show details'}
                  </button>
                  
                  {showCrosspostDetails === post.id && (
                    <div className="mt-2 text-sm text-gray-600">
                      <p>Original post was crossposted to {post.crosspostedTo.length} communities.</p>
                      <p className="mt-1">Crossposting helps reach broader audiences interested in related topics.</p>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-4 text-gray-500">
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <MessageCircle className="h-5 w-5" />
                    <span>{post.comments} comments</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <Share className="h-5 w-5" />
                    <span>Share</span>
                  </button>
                  <button className="flex items-center space-x-1 hover:bg-gray-100 p-1 rounded">
                    <Bookmark className="h-5 w-5" />
                    <span>Save</span>
                  </button>
                  <button className="p-1 hover:bg-gray-100 rounded">
                    <MoreHorizontal className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Load More Button */}
      <div className="mt-8 flex justify-center">
        <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full font-medium transition-colors">
          Load More Crossposts
        </button>
      </div>
    </div>
  );
};

export default CrosspostViewPage;