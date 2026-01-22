'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, UserPlus, Settings, Award, Eye, Clock, Users, TrendingUp } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  username: 'hivesphere_user',
  fullName: 'Alex Johnson',
  about: 'Software engineer | Tech enthusiast | Love sharing knowledge and learning from the community',
  karma: 12450,
  postKarma: 8950,
  commentKarma: 3500,
  joinedDate: 'March 2020',
  verified: true,
};

// Mock data for user posts
const mockPosts = [
  { 
    id: '1', 
    title: 'What are your thoughts on the new JavaScript features in ES2024?',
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
    title: 'My 6-month journey learning to code - finally got my first developer job!',
    community: 'r/cscareerquestions',
    upvotes: 3200,
    comments: 156,
    awards: 18,
    timestamp: '1 hour ago',
    content: 'Just wanted to share my excitement. After months of studying and building projects, I finally landed my first job as a software developer. Any advice for someone starting their journey?',
    userVote: 'down',
  },
  { 
    id: '3', 
    title: 'What are some underrated programming languages worth learning in 2024?',
    community: 'r/programming',
    upvotes: 1200,
    comments: 342,
    awards: 5,
    timestamp: '3 hours ago',
    content: 'I\'m looking to expand my skillset. Any recommendations for languages that might be worth learning?',
    userVote: null,
  },
];

const HiveSphereProfilePage = () => {
  const [user] = useState(userProfile);
  const [posts, setPosts] = useState(mockPosts);
  const [activeTab, setActiveTab] = useState('posts');
  const [isFollowing, setIsFollowing] = useState(false);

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
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center p-6 border-b border-gray-300">
        <div className="flex-shrink-0 mb-4 md:mb-0 md:mr-6">
          <img 
            src="https://via.placeholder.com/150x150/6366f1/ffffff?text=AJ" 
            alt={user.fullName} 
            className="w-32 h-32 rounded-full"
          />
        </div>
        
        <div className="flex-1 w-full">
          <div className="flex flex-col md:flex-row md:items-center mb-4">
            <h1 className="text-2xl font-light mr-6 mb-2 md:mb-0">u/{user.username}</h1>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                className={`px-6 py-1.5 rounded border font-medium ${
                  isFollowing 
                    ? 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="p-1.5 rounded border border-gray-300 hover:bg-gray-50">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex space-x-8 mb-4">
            <div>
              <span className="font-semibold text-gray-900">{user.karma.toLocaleString()}</span> karma
            </div>
            <div>
              <span className="font-semibold text-gray-900">{user.postKarma.toLocaleString()}</span> post karma
            </div>
            <div>
              <span className="font-semibold text-gray-900">{user.commentKarma.toLocaleString()}</span> comment karma
            </div>
          </div>
          
          {/* User Info */}
          <div className="text-gray-700">
            <p className="mb-2">{user.about}</p>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-2" />
              <span>Joined {user.joinedDate}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-300">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'posts'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Posts
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'comments'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Comments
        </button>
        <button
          onClick={() => setActiveTab('saved')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'saved'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Saved
        </button>
      </div>
      
      {/* Posts List */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {posts.map(post => (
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
                      u/{user.username}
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
      )}
    </div>
  );
};

export default HiveSphereProfilePage;