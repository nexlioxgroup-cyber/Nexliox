'use client';

import React, { useState } from 'react';
import { Search, Hash, Heart, MessageCircle, Share, Send, MoreHorizontal, User, Calendar, Clock, Eye, BarChart3, TrendingUp } from 'lucide-react';

// Mock data for hashtag
const mockHashtagData = {
  tag: 'Technology',
  followers: '125,432',
  posts: '45,678',
  description: 'Explore the latest trends and innovations in technology. From AI and machine learning to cybersecurity and cloud computing.',
  isFollowing: true,
  topPosts: [
    {
      id: 1,
      author: {
        name: 'Tech Insights',
        title: 'Technology News',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'The future of AI is here! New breakthrough in natural language processing is changing how we interact with technology.',
      time: '2h ago',
      likes: 1245,
      comments: 89,
      shares: 234,
      isLiked: false,
    },
    {
      id: 2,
      author: {
        name: 'Innovation Hub',
        title: 'Tech Innovation',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Exciting developments in quantum computing are set to revolutionize the tech industry. Here\'s what you need to know.',
      time: '5h ago',
      likes: 876,
      comments: 45,
      shares: 123,
      isLiked: true,
    },
    {
      id: 3,
      author: {
        name: 'Digital Trends',
        title: 'Tech Trends',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Remote work tools have evolved significantly. These 5 platforms are leading the way in 2024.',
      time: '1d ago',
      likes: 543,
      comments: 32,
      shares: 67,
      isLiked: false,
    },
  ],
  recentPosts: [
    {
      id: 4,
      author: {
        name: 'Alex Johnson',
        title: 'Software Engineer',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Just implemented a new feature using the latest tech stack. The performance improvements are incredible!',
      time: '3h ago',
      likes: 42,
      comments: 5,
      shares: 3,
      isLiked: false,
    },
    {
      id: 5,
      author: {
        name: 'Sarah Williams',
        title: 'Product Manager',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'The impact of AI on product development is undeniable. Here are some key insights from our recent project.',
      time: '6h ago',
      likes: 78,
      comments: 12,
      shares: 8,
      isLiked: true,
    },
    {
      id: 6,
      author: {
        name: 'Michael Chen',
        title: 'Data Scientist',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'New research paper on machine learning algorithms shows promising results. The future of predictive analytics looks bright.',
      time: '8h ago',
      likes: 156,
      comments: 24,
      shares: 15,
      isLiked: false,
    },
  ],
  relatedHashtags: [
    { tag: 'AI', posts: '23,456' },
    { tag: 'Innovation', posts: '18,765' },
    { tag: 'SoftwareDevelopment', posts: '15,678' },
    { tag: 'MachineLearning', posts: '32,109' },
    { tag: 'Cybersecurity', posts: '12,345' },
    { tag: 'CloudComputing', posts: '21,987' },
  ],
  trendingPosts: [
    {
      id: 7,
      author: {
        name: 'Tech Today',
        title: 'Daily Tech News',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Breaking: Major tech company announces revolutionary new product that could change the industry forever.',
      time: '30m ago',
      likes: 2456,
      comments: 342,
      shares: 789,
      isLiked: false,
    },
    {
      id: 8,
      author: {
        name: 'Future Tech',
        title: 'Tech Forecast',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Experts predict that quantum computing will become mainstream within the next 5 years. Here\'s what that means for businesses.',
      time: '2h ago',
      likes: 1876,
      comments: 234,
      shares: 456,
      isLiked: true,
    },
  ],
};

export default function ProLinkHashtagPage() {
  const [hashtagData, setHashtagData] = useState(mockHashtagData);
  const [activeTab, setActiveTab] = useState('top');
  const [newPost, setNewPost] = useState('');
  const [followStatus, setFollowStatus] = useState(hashtagData.isFollowing);

  const handleFollow = () => {
    setFollowStatus(!followStatus);
    setHashtagData({
      ...hashtagData,
      isFollowing: !followStatus
    });
  };

  const handleLike = (postId: number, listName: string) => {
    if (listName === 'top') {
      setHashtagData({
        ...hashtagData,
        topPosts: hashtagData.topPosts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } 
            : post
        )
      });
    } else if (listName === 'recent') {
      setHashtagData({
        ...hashtagData,
        recentPosts: hashtagData.recentPosts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } 
            : post
        )
      });
    } else if (listName === 'trending') {
      setHashtagData({
        ...hashtagData,
        trendingPosts: hashtagData.trendingPosts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } 
            : post
        )
      });
    }
  };

  const handlePostSubmit = () => {
    if (newPost.trim()) {
      const newPostObj = {
        id: hashtagData.recentPosts.length + 1,
        author: {
          name: 'You',
          title: 'Your Title',
          avatar: '/placeholder-avatar.jpg',
        },
        content: newPost,
        time: 'Just now',
        likes: 0,
        comments: 0,
        shares: 0,
        isLiked: false,
      };
      setHashtagData({
        ...hashtagData,
        recentPosts: [newPostObj, ...hashtagData.recentPosts],
        posts: (parseInt(hashtagData.posts.replace(/,/g, '')) + 1).toString()
      });
      setNewPost('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handlePostSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow">
          <div className="p-8 border-b border-gray-200">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center">
                  <Hash className="w-10 h-10 text-blue-600 mr-4" />
                  <div>
                    <h1 className="text-3xl font-bold">#{hashtagData.tag}</h1>
                    <p className="text-gray-600 mt-1">{hashtagData.description}</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={handleFollow}
                className={`px-6 py-3 rounded-lg font-medium ${
                  followStatus 
                    ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {followStatus ? 'Following' : 'Follow'}
              </button>
            </div>
            
            <div className="flex mt-6 space-x-8">
              <div>
                <p className="text-xl font-semibold">{hashtagData.followers}</p>
                <p className="text-gray-600 text-sm">Followers</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{hashtagData.posts}</p>
                <p className="text-gray-600 text-sm">Posts</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Create post */}
            <div className="flex mb-8">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-4" />
              <div className="flex-1">
                <textarea
                  placeholder={`Post about #${hashtagData.tag}...`}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  onKeyPress={handleKeyPress}
                />
                <div className="flex justify-end mt-3">
                  <button 
                    onClick={handlePostSubmit}
                    disabled={!newPost.trim()}
                    className={`px-6 py-2 rounded-lg font-medium ${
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

            {/* Tabs */}
            <div className="border-b border-gray-200 mb-6">
              <div className="flex">
                <button 
                  className={`px-6 py-4 font-medium ${
                    activeTab === 'top' 
                      ? 'border-b-2 border-blue-600 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('top')}
                >
                  Top Posts
                </button>
                <button 
                  className={`px-6 py-4 font-medium ${
                    activeTab === 'recent' 
                      ? 'border-b-2 border-blue-600 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('recent')}
                >
                  Recent
                </button>
                <button 
                  className={`px-6 py-4 font-medium ${
                    activeTab === 'trending' 
                      ? 'border-b-2 border-blue-600 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('trending')}
                >
                  Trending
                </button>
              </div>
            </div>

            {/* Posts */}
            <div className="space-y-6">
              {activeTab === 'top' && hashtagData.topPosts.map(post => (
                <div key={post.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                    <div className="ml-4">
                      <h3 className="font-semibold">{post.author.name}</h3>
                      <p className="text-gray-600 text-sm">{post.author.title}</p>
                    </div>
                    <div className="ml-auto flex items-center text-gray-500">
                      <span>{post.time}</span>
                      <button className="ml-4 text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3 ml-16">
                    <p>{post.content}</p>
                  </div>
                  
                  <div className="flex justify-between text-gray-600 mt-4 ml-16">
                    <div className="flex space-x-4">
                      <button 
                        onClick={() => handleLike(post.id, 'top')}
                        className={`flex items-center space-x-1 ${
                          post.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                        <span>{post.likes}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <MessageCircle className="w-5 h-5" />
                        <span>{post.comments}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <Share className="w-5 h-5" />
                        <span>{post.shares}</span>
                      </button>
                    </div>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <Send className="w-5 h-5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              ))}
              
              {activeTab === 'recent' && hashtagData.recentPosts.map(post => (
                <div key={post.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                    <div className="ml-4">
                      <h3 className="font-semibold">{post.author.name}</h3>
                      <p className="text-gray-600 text-sm">{post.author.title}</p>
                    </div>
                    <div className="ml-auto flex items-center text-gray-500">
                      <span>{post.time}</span>
                      <button className="ml-4 text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3 ml-16">
                    <p>{post.content}</p>
                  </div>
                  
                  <div className="flex justify-between text-gray-600 mt-4 ml-16">
                    <div className="flex space-x-4">
                      <button 
                        onClick={() => handleLike(post.id, 'recent')}
                        className={`flex items-center space-x-1 ${
                          post.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                        <span>{post.likes}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <MessageCircle className="w-5 h-5" />
                        <span>{post.comments}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <Share className="w-5 h-5" />
                        <span>{post.shares}</span>
                      </button>
                    </div>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <Send className="w-5 h-5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              ))}
              
              {activeTab === 'trending' && hashtagData.trendingPosts.map(post => (
                <div key={post.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-center">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12" />
                    <div className="ml-4">
                      <h3 className="font-semibold flex items-center">
                        {post.author.name}
                        <TrendingUp className="w-4 h-4 text-red-500 ml-2" />
                      </h3>
                      <p className="text-gray-600 text-sm">{post.author.title}</p>
                    </div>
                    <div className="ml-auto flex items-center text-gray-500">
                      <span>{post.time}</span>
                      <button className="ml-4 text-gray-500 hover:bg-gray-100 p-1 rounded-full">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-3 ml-16">
                    <p>{post.content}</p>
                  </div>
                  
                  <div className="flex justify-between text-gray-600 mt-4 ml-16">
                    <div className="flex space-x-4">
                      <button 
                        onClick={() => handleLike(post.id, 'trending')}
                        className={`flex items-center space-x-1 ${
                          post.isLiked ? 'text-blue-600' : 'hover:text-gray-900'
                        }`}
                      >
                        <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                        <span>{post.likes}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <MessageCircle className="w-5 h-5" />
                        <span>{post.comments}</span>
                      </button>
                      <button className="flex items-center space-x-1 hover:text-gray-900">
                        <Share className="w-5 h-5" />
                        <span>{post.shares}</span>
                      </button>
                    </div>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <Send className="w-5 h-5" />
                      <span>Send</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Right sidebar - Related hashtags and insights */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Hash className="w-5 h-5 mr-2 text-blue-600" />
                Related Hashtags
              </h2>
              <div className="space-y-4">
                {hashtagData.relatedHashtags.map((tag, index) => (
                  <div key={index} className="flex justify-between items-center hover:bg-gray-50 p-2 rounded">
                    <div>
                      <p className="font-medium">#{tag.tag}</p>
                      <p className="text-gray-600 text-sm">{tag.posts} posts</p>
                    </div>
                    <button className="text-blue-600 text-sm font-medium">Follow</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Hashtag Insights
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600 text-sm">Engagement Rate</p>
                  <p className="font-semibold">3.2%</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Avg. Likes per Post</p>
                  <p className="font-semibold">124</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Avg. Comments per Post</p>
                  <p className="font-semibold">18</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Peak Activity Time</p>
                  <p className="font-semibold">2:00 PM - 4:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Left sidebar - Hashtag info */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">#{hashtagData.tag} Information</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700">{hashtagData.description}</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Statistics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Followers</span>
                      <span className="font-medium">{hashtagData.followers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Posts</span>
                      <span className="font-medium">{hashtagData.posts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category</span>
                      <span className="font-medium">Technology</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}