'use client';

import React, { useState } from 'react';
import { MessageCircle, ArrowUp, ArrowDown, Share, Bookmark, MoreHorizontal, UserPlus, Settings, Award, Eye, Clock, Users, TrendingUp } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  username: 'other_user',
  fullName: 'Jane Smith',
  about: 'Digital artist | Photography enthusiast | Sharing my creative journey with the community',
  karma: 8750,
  postKarma: 5250,
  commentKarma: 3500,
  joinedDate: 'June 2021',
  verified: false,
};

// Mock data for user posts
const mockPosts = [
  { 
    id: '1', 
    title: 'My latest digital art piece - feedback welcome!',
    community: 'r/digitalart',
    upvotes: 1450,
    comments: 232,
    awards: 8,
    timestamp: '2 hours ago',
    content: 'Just finished this new piece after a week of work. Would love to hear your thoughts and any suggestions for improvement!',
    userVote: null,
  },
  { 
    id: '2', 
    title: 'Tips for beginners in digital art',
    community: 'r/ArtFundamentals',
    upvotes: 2200,
    comments: 156,
    awards: 12,
    timestamp: '1 day ago',
    content: 'After several years of digital art, I wanted to share some tips that would have helped me when I was starting out. What advice would you add?',
    userVote: 'up',
  },
  { 
    id: '3', 
    title: 'Color theory in digital painting',
    community: 'r/ColorPalettes',
    upvotes: 900,
    comments: 87,
    awards: 3,
    timestamp: '3 days ago',
    content: 'I\'ve been experimenting with different color palettes lately and wanted to share some insights on how color theory applies to digital painting.',
    userVote: null,
  },
];

const HiveSphereOtherUserProfilePage = ({ params }: { params: { id: string } }) => {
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
            src="https://via.placeholder.com/150x150/8b5cf6/ffffff?text=JS" 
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
                <MessageCircle className="h-5 w-5" />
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

export default HiveSphereOtherUserProfilePage;