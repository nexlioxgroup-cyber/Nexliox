'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, TrendingUp, Users, Award, Eye, Clock, Hash } from 'lucide-react';

// Mock data for posts
const mockPosts = [
  {
    id: '1',
    title: 'What are your thoughts on the new JavaScript features in ES2024?',
    author: 'u/js_dev',
    community: 'r/javascript',
    upvotes: 2450,
    comments: 432,
    awards: 12,
    timestamp: '4 hours ago',
    content: 'Just curious to know what everyone thinks about the latest JavaScript features announced for ES2024. Which one are you most excited about?',
    userVote: null,
  },
  {
    id: '2',
    title: 'Show off your home office setup!',
    author: 'u/work_from_home',
    community: 'r/homeoffice',
    upvotes: 1890,
    comments: 210,
    awards: 8,
    timestamp: '2 hours ago',
    content: 'I just finished setting up my new home office. What does yours look like?',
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

const communities = [
  { name: 'r/programming', members: '2.1m', icon: '👨‍💻' },
  { name: 'r/javascript', members: '1.8m', icon: '⚡' },
  { name: 'r/reactjs', members: '1.2m', icon: '⚛️' },
  { name: 'r/webdev', members: '950k', icon: '🌐' },
  { name: 'r/AskReddit', members: '35.2m', icon: '❓' },
  { name: 'r/funny', members: '38.7m', icon: '😂' },
  { name: 'r/todayilearned', members: '28.9m', icon: '🧠' },
  { name: 'r/science', members: '23.4m', icon: '🔬' },
];

const HiveSphereExplorePage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [sortBy, setSortBy] = useState('Top');
  const [activeTab, setActiveTab] = useState('Posts');

  const handleVote = (postId: string, voteType: 'up' | 'down') => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        if (post.userVote === voteType) {
          return {
            ...post,
            upvotes: voteType === 'up' ? post.upvotes - 1 : post.upvotes + 1,
            userVote: null
          };
        }
        if (post.userVote && post.userVote !== voteType) {
          return {
            ...post,
            upvotes: voteType === 'up' ? post.upvotes + 2 : post.upvotes - 2,
            userVote: voteType
          };
        }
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
    <div className="flex max-w-6xl mx-auto">
      {/* Left Sidebar - Communities */}
      <div className="w-1/4 pr-4 hidden md:block">
        <div className="bg-white rounded-lg border border-gray-300 p-4 mb-4">
          <h3 className="font-bold text-lg mb-3">Popular Communities</h3>
          <div className="space-y-3">
            {communities.map((community, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                    <span>{community.icon}</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">{community.name}</div>
                    <div className="text-xs text-gray-500">{community.members} members</div>
                  </div>
                </div>
                <button className="text-blue-600 hover:underline text-sm font-medium">
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1">
        {/* Tabs */}
        <div className="flex border-b border-gray-300 mb-4">
          <button
            onClick={() => setActiveTab('Posts')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'Posts'
                ? 'border-b-2 border-blue-500 text-blue-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Posts
          </button>
          <button
            onClick={() => setActiveTab('Communities')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'Communities'
                ? 'border-b-2 border-blue-500 text-blue-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Communities
          </button>
        </div>

        {/* Sort Options */}
        {activeTab === 'Posts' && (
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
        )}

        {/* Content */}
        {activeTab === 'Posts' ? (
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
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {communities.map((community, index) => (
              <div key={index} className="bg-white rounded-lg border border-gray-300 p-4">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center mr-4">
                    <span className="text-xl">{community.icon}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{community.name}</h3>
                    <p className="text-gray-500">{community.members} members</p>
                  </div>
                  <button className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-full text-sm font-medium">
                    Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Load More Button */}
        {activeTab === 'Posts' && (
          <div className="mt-8 flex justify-center">
            <button className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-full font-medium transition-colors">
              Load More Posts
            </button>
          </div>
        )}
      </div>

      {/* Right Sidebar - Trending */}
      <div className="w-1/4 pl-4 hidden lg:block">
        <div className="bg-white rounded-lg border border-gray-300 p-4 mb-4">
          <h3 className="font-bold text-lg mb-3">Trending</h3>
          <div className="space-y-3">
            <div>
              <div className="font-medium text-gray-900">#JavaScript</div>
              <div className="text-sm text-gray-500">25.6K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#AI</div>
              <div className="text-sm text-gray-500">42.1K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#RemoteWork</div>
              <div className="text-sm text-gray-500">18.9K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#Leadership</div>
              <div className="text-sm text-gray-500">31.4K posts</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereExplorePage;