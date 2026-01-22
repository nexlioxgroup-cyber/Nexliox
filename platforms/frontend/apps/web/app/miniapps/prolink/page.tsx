'use client';

import React, { useState } from 'react';
import { Heart, MessageCircle, Share, Send, MoreHorizontal, User, Briefcase, Building, Users, Calendar } from 'lucide-react';

// Mock data for the feed
const mockPosts = [
  {
    id: 1,
    author: {
      name: 'John Smith',
      title: 'Senior Software Engineer at TechCorp',
      avatar: '/placeholder-avatar.jpg',
      time: '2h',
    },
    content: 'Just launched a new feature that improved our app performance by 40%! Excited to see how it impacts user engagement.',
    likes: 24,
    comments: 5,
    shares: 2,
    liked: false,
  },
  {
    id: 2,
    author: {
      name: 'Sarah Johnson',
      title: 'Product Manager at InnovateX',
      avatar: '/placeholder-avatar.jpg',
      time: '4h',
    },
    content: 'Interesting article about the future of AI in business operations. The integration of machine learning models into everyday workflows is becoming more seamless.',
    image: '/placeholder-image.jpg',
    likes: 128,
    comments: 23,
    shares: 12,
    liked: true,
  },
  {
    id: 3,
    author: {
      name: 'Michael Chen',
      title: 'CTO at StartupHub',
      avatar: '/placeholder-avatar.jpg',
      time: '6h',
    },
    content: 'Our team just reached a major milestone - 1M users! Grateful for the support from our community and excited for what\'s ahead.',
    likes: 342,
    comments: 42,
    shares: 31,
    liked: false,
  },
];

const mockConnections = [
  { id: 1, name: 'Alex Thompson', title: 'UX Designer' },
  { id: 2, name: 'Maria Rodriguez', title: 'Marketing Director' },
  { id: 3, name: 'David Wilson', title: 'Data Scientist' },
];

const mockTrending = [
  { id: 1, title: '#TechInnovation', posts: '24.5K' },
  { id: 2, title: '#Leadership', posts: '18.2K' },
  { id: 3, title: '#StartupLife', posts: '15.7K' },
];

export default function ProLinkHomePage() {
  const [posts, setPosts] = useState(mockPosts);
  const [newPost, setNewPost] = useState('');

  const handleLike = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } 
        : post
    ));
  };

  const handleShare = (postId: number) => {
    // Share functionality would go here
    console.log(`Shared post ${postId}`);
  };

  const handleComment = (postId: number) => {
    // Comment functionality would go here
    console.log(`Commented on post ${postId}`);
  };

  const handlePostSubmit = () => {
    if (newPost.trim()) {
      const newPostObj = {
        id: posts.length + 1,
        author: {
          name: 'Current User',
          title: 'Your Title Here',
          avatar: '/placeholder-avatar.jpg',
          time: 'Just now',
        },
        content: newPost,
        likes: 0,
        comments: 0,
        shares: 0,
        liked: false,
      };
      setPosts([newPostObj, ...posts]);
      setNewPost('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left sidebar - Profile and connections */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex items-center space-x-3">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                <div>
                  <h3 className="font-semibold">Your Name</h3>
                  <p className="text-gray-600 text-sm">Your Title</p>
                  <p className="text-gray-500 text-sm">View profile</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-semibold mb-3">Connections</h3>
              <div className="space-y-3">
                {mockConnections.map(connection => (
                  <div key={connection.id} className="flex items-center space-x-3">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                    <div>
                      <p className="font-medium">{connection.name}</p>
                      <p className="text-gray-600 text-sm">{connection.title}</p>
                    </div>
                  </div>
                ))}
              </div>
              <button className="mt-3 text-blue-600 text-sm font-medium hover:underline">
                See all connections
              </button>
            </div>
          </div>

          {/* Main feed */}
          <div className="lg:col-span-6 space-y-6">
            {/* Create post */}
            <div className="bg-white rounded-lg shadow p-4">
              <div className="flex space-x-3">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="Start a post"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={newPost}
                    onChange={(e) => setNewPost(e.target.value)}
                  />
                  <div className="flex justify-between items-center mt-3">
                    <div className="flex space-x-4">
                      <button className="flex items-center space-x-1 text-gray-600 hover:bg-gray-100 p-2 rounded-lg">
                        <User className="w-5 h-5" />
                        <span>Photo</span>
                      </button>
                      <button className="flex items-center space-x-1 text-gray-600 hover:bg-gray-100 p-2 rounded-lg">
                        <Briefcase className="w-5 h-5" />
                        <span>Job</span>
                      </button>
                      <button className="flex items-center space-x-1 text-gray-600 hover:bg-gray-100 p-2 rounded-lg">
                        <Building className="w-5 h-5" />
                        <span>Company</span>
                      </button>
                    </div>
                    <button 
                      onClick={handlePostSubmit}
                      disabled={!newPost.trim()}
                      className={`px-4 py-2 rounded-lg font-medium ${
                        newPost.trim() 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Post
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Feed posts */}
            {posts.map(post => (
              <div key={post.id} className="bg-white rounded-lg shadow">
                <div className="p-4">
                  <div className="flex justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                      <div>
                        <h3 className="font-semibold">{post.author.name}</h3>
                        <p className="text-gray-600 text-sm">{post.author.title}</p>
                        <p className="text-gray-500 text-xs">{post.author.time}</p>
                      </div>
                    </div>
                    <button className="text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                      <MoreHorizontal className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="mt-3">
                    <p>{post.content}</p>
                  </div>
                </div>
                
                {post.image && (
                  <div className="bg-gray-200 border-2 border-dashed w-full h-64" />
                )}
                
                <div className="p-4 border-t border-gray-200">
                  <div className="flex justify-between text-gray-600">
                    <div className="flex items-center space-x-1">
                      <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                        <Heart className="w-3 h-3 text-white" fill="currentColor" />
                      </div>
                      <span className="text-sm">{post.likes}</span>
                    </div>
                    <div className="flex space-x-4">
                      <button 
                        onClick={() => handleComment(post.id)}
                        className="flex items-center space-x-1 hover:bg-gray-100 p-2 rounded-lg"
                      >
                        <MessageCircle className="w-5 h-5" />
                        <span className="text-sm">{post.comments}</span>
                      </button>
                      <button 
                        onClick={() => handleShare(post.id)}
                        className="flex items-center space-x-1 hover:bg-gray-100 p-2 rounded-lg"
                      >
                        <Share className="w-5 h-5" />
                        <span className="text-sm">{post.shares}</span>
                      </button>
                      <button 
                        onClick={() => handleLike(post.id)}
                        className={`flex items-center space-x-1 p-2 rounded-lg ${
                          post.liked ? 'text-blue-600' : 'hover:bg-gray-100'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${post.liked ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right sidebar - Trending and events */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-semibold mb-3">Trending Topics</h3>
              <div className="space-y-3">
                {mockTrending.map(topic => (
                  <div key={topic.id} className="flex justify-between items-center hover:bg-gray-100 p-2 rounded-lg cursor-pointer">
                    <span className="font-medium">{topic.title}</span>
                    <span className="text-gray-600 text-sm">{topic.posts} posts</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-semibold mb-3">Events for you</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Calendar className="w-8 h-8 text-blue-600 mt-1" />
                  <div>
                    <p className="font-medium">Tech Conference 2024</p>
                    <p className="text-gray-600 text-sm">Tomorrow • 7:00 PM</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Calendar className="w-8 h-8 text-blue-600 mt-1" />
                  <div>
                    <p className="font-medium">Networking Meetup</p>
                    <p className="text-gray-600 text-sm">Dec 15 • 6:00 PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-semibold mb-3">Follow Hashtags</h3>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">#Technology</span>
                  <button className="text-blue-600 text-sm font-medium">Follow</button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">#Business</span>
                  <button className="text-blue-600 text-sm font-medium">Follow</button>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">#Innovation</span>
                  <button className="text-blue-600 text-sm font-medium">Follow</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}