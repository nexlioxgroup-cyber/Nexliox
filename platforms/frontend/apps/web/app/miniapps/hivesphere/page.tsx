'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, User, Award, Eye, Clock } from 'lucide-react';

// Mock data for posts
const mockPosts = [
  {
    id: '1',
    title: 'What is the most interesting thing you learned this week?',
    author: 'u/curious_mind',
    community: 'r/AskReddit',
    upvotes: 2450,
    comments: 432,
    awards: 12,
    timestamp: '4 hours ago',
    content: 'Just curious to know what interesting facts or insights you all discovered recently. Share away!',
    userVote: null, // null = no vote, 'up' = upvoted, 'down' = downvoted
  },
  {
    id: '2',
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
    id: '5',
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

const HiveSphereHomePage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [sortBy, setSortBy] = useState('Hot');

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    setPosts(posts.map(post => {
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

  return (
    <div className="p-4 max-w-4xl mx-auto">
      {/* Sort Options */}
      <div className="flex space-x-2 mb-6 overflow-x-auto pb-2">
        {['Hot', 'New', 'Top', 'Rising', 'Controversial'].map((option) => (
          <button
            key={option}
            onClick={() => setSortBy(option)}
            className={`px-4 py-2 rounded-full whitespace-nowrap ${
              sortBy === option
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      <div className="space-y-4">
        {posts.map((post) => (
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
          Load More Posts
        </button>
      </div>
    </div>
  );
};

export default HiveSphereHomePage;