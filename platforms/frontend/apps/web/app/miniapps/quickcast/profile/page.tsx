'use client';

import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, Share, MoreHorizontal, UserPlus, Settings, Calendar, MapPin, Link, Users } from 'lucide-react';

// Define TypeScript interfaces
interface User {
  id: string;
  username: string;
  fullName: string;
  bio: string;
  website: string;
  posts: number;
  followers: number;
  following: number;
  verified: boolean;
  location?: string;
  joinDate?: string;
}

interface Post {
  id: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  reposts: number;
  userLiked: boolean;
  userReposted: boolean;
  userBookmarked: boolean;
}

const QuickCastProfilePage = () => {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'posts' | 'replies' | 'media' | 'likes'>('posts');
  const [isFollowing, setIsFollowing] = useState(false);
  
  // Mock API call to fetch user data
  useEffect(() => {
    const fetchUserData = async () => {
      setLoading(true);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock user data
      const mockUser: User = {
        id: '1',
        username: 'quickcast_user',
        fullName: 'Alex Johnson',
        bio: 'Tech enthusiast | Sharing thoughts on web development | Building the future one micro-post at a time',
        website: 'https://alexjohnson.dev',
        posts: 128,
        followers: 24500,
        following: 562,
        verified: true,
        location: 'San Francisco, CA',
        joinDate: 'Joined May 2020',
      };
      
      // Mock posts data
      const mockPosts: Post[] = [
        { 
          id: '1', 
          content: 'Just finished reading an amazing article about React patterns. The new server components are game changers!',
          timestamp: '2 hours ago',
          likes: 124,
          comments: 32,
          reposts: 8,
          userLiked: false,
          userReposted: false,
          userBookmarked: false,
        },
        { 
          id: '2', 
          content: 'What do you think about the new Next.js features? I\'m particularly excited about the app router.',
          timestamp: '4 hours ago',
          likes: 89,
          comments: 24,
          reposts: 5,
          userLiked: true,
          userReposted: false,
          userBookmarked: true,
        },
        { 
          id: '3', 
          content: 'Just released a new feature in our app. The response has been incredible so far!',
          timestamp: '1 day ago',
          likes: 210,
          comments: 45,
          reposts: 12,
          userLiked: false,
          userReposted: true,
          userBookmarked: false,
        },
        { 
          id: '4', 
          content: 'The new QuickCast ephemeral stories feature is really innovative. It creates a sense of urgency and FOMO that increases engagement significantly.',
          timestamp: '2 days ago',
          likes: 342,
          comments: 67,
          reposts: 23,
          userLiked: true,
          userReposted: false,
          userBookmarked: true,
        },
      ];
      
      setUser(mockUser);
      setPosts(mockPosts);
      setLoading(false);
    };
    
    fetchUserData();
  }, []);

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newLikes = post.userLiked ? post.likes - 1 : post.likes + 1;
        return { ...post, likes: newLikes, userLiked: !post.userLiked };
      }
      return post;
    }));
  };

  const handleRepost = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newReposts = post.userReposted ? post.reposts - 1 : post.reposts + 1;
        return { ...post, reposts: newReposts, userReposted: !post.userReposted };
      }
      return post;
    }));
  };

  if (loading || !user) {
    return (
      <div className="max-w-2xl mx-auto flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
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
            <h1 className="text-2xl font-light mr-6 mb-2 md:mb-0">{user.username}</h1>
            <div className="flex space-x-3">
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                aria-pressed={isFollowing}
                aria-label={isFollowing ? 'Unfollow user' : 'Follow user'}
                className={`px-6 py-1.5 rounded border font-medium ${
                  isFollowing 
                    ? 'bg-white text-gray-900 border-gray-300 hover:bg-gray-50' 
                    : 'bg-black text-white hover:bg-gray-800'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="p-1.5 rounded border border-gray-300 hover:bg-gray-50" aria-label="More actions">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
          {/* Stats */}
          <div className="flex space-x-8 mb-4">
            <div>
              <span className="font-semibold">{user.posts}</span> posts
            </div>
            <div>
              <span className="font-semibold">{user.followers.toLocaleString()}</span> followers
            </div>
            <div>
              <span className="font-semibold">{user.following}</span> following
            </div>
          </div>
          
          {/* User Info */}
          <div>
            <h2 className="font-semibold text-lg">{user.fullName} {user.verified && '✓'}</h2>
            <p className="text-gray-700 my-2">{user.bio}</p>
            <div className="flex flex-wrap gap-2 mt-2 text-gray-600">
              {user.location && (
                <span className="flex items-center">
                  <MapPin className="h-4 w-4 mr-1" />
                  {user.location}
                </span>
              )}
              <span className="flex items-center text-blue-600">
                <Link className="h-4 w-4 mr-1" />
                <a href={`https://${user.website}`} target="_blank" rel="noopener noreferrer">
                  {user.website}
                </a>
              </span>
              {user.joinDate && (
                <span className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {user.joinDate}
                </span>
              )}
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
          onClick={() => setActiveTab('replies')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'replies'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Replies
        </button>
        <button
          onClick={() => setActiveTab('media')}
          className={`flex-1 flex items-center justify-center py-4 px-1 text-sm font-medium ${
            activeTab === 'media'
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Media
        </button>
      </div>
      
      {/* Content based on active tab */}
      {(activeTab === 'posts' || activeTab === 'replies') && (
        <div className="divide-y divide-gray-200">
          {posts.map(post => (
            <div key={post.id} className="p-4 hover:bg-gray-50">
              <div className="flex">
                <img 
                  src="https://via.placeholder.com/40x40/6366f1/ffffff?text=AJ" 
                  alt={user.fullName} 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div className="flex-1">
                  <div className="flex items-center">
                    <span className="font-semibold">{user.fullName}</span>
                    <span className="mx-1">•</span>
                    <span className="text-gray-500">{post.timestamp}</span>
                  </div>
                  
                  <p className="mt-1 text-gray-900">{post.content}</p>
                  
                  <div className="flex mt-3 space-x-4 text-gray-500">
                    <button className="flex items-center space-x-1 hover:text-blue-500">
                      <MessageCircle className="h-5 w-5" />
                      <span>{post.comments}</span>
                    </button>
                    <button 
                      onClick={() => handleRepost(post.id)}
                      className={`flex items-center space-x-1 ${
                        post.userReposted ? 'text-green-500' : 'hover:text-green-500'
                      }`}
                    >
                      <Share className="h-5 w-5" />
                      <span>{post.reposts}</span>
                    </button>
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center space-x-1 ${
                        post.userLiked ? 'text-red-500' : 'hover:text-red-500'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${post.userLiked ? 'fill-current' : ''}`} />
                      <span>{post.likes}</span>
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
      
      {activeTab === 'media' && (
        <div className="p-4">
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="aspect-square relative">
                <img 
                  src={`https://via.placeholder.com/300x300/6366f1/ffffff?text=M${item}`} 
                  alt={`Media ${item}`} 
                  className="w-full h-full object-cover rounded"
                />
              </div>
            ))}
          </div>
        </div>
      )}
      
      {activeTab === 'likes' && (
        <div className="p-4 text-center text-gray-500">
          No liked posts to show
        </div>
      )}
    </div>
  );
};

export default QuickCastProfilePage;