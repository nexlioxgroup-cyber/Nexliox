'use client';

import React, { useState } from 'react';
import { Search, Users, Briefcase, Hash, Calendar, Clock, Eye, Heart, MessageCircle, Share, Send, MoreHorizontal, User, TrendingUp, Award, BarChart3 } from 'lucide-react';

// Mock data for topic/skill
const mockTopicData = {
  name: 'React Development',
  description: 'React is a JavaScript library for building user interfaces. It is maintained by Facebook and a community of individual developers and companies.',
  followers: '84,567',
  posts: '32,456',
  jobs: '1,234',
  learningPath: 'Beginner to Advanced',
  skillLevel: 'Intermediate',
  isFollowing: true,
  topPosts: [
    {
      id: 1,
      author: {
        name: 'React Masters',
        title: 'React Community',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'The latest React 18 features are changing how we build applications. Here\'s a comprehensive guide to concurrent rendering.',
      time: '2h ago',
      likes: 1245,
      comments: 89,
      shares: 234,
      isLiked: false,
    },
    {
      id: 2,
      author: {
        name: 'Frontend Focus',
        title: 'Web Development',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Performance optimization techniques in React that every developer should know. From memoization to code splitting.',
      time: '5h ago',
      likes: 876,
      comments: 45,
      shares: 123,
      isLiked: true,
    },
    {
      id: 3,
      author: {
        name: 'JavaScript Weekly',
        title: 'JS News',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'New patterns for state management in React applications. Comparing Context API, Redux, Zustand, and Jotai.',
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
        title: 'Senior React Developer',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Just published an article on React best practices for 2024. The key focus is on performance and maintainability.',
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
        title: 'Frontend Engineer',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'Excited to share my experience with React Server Components. The architecture changes are quite significant.',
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
        title: 'UI/UX Developer',
        avatar: '/placeholder-avatar.jpg',
      },
      content: 'React 19 beta is out with some exciting new features. Here\'s what you need to know for your next project.',
      time: '8h ago',
      likes: 156,
      comments: 24,
      shares: 15,
      isLiked: false,
    },
  ],
  relatedTopics: [
    { name: 'JavaScript', posts: '45,678', followers: '123,456' },
    { name: 'TypeScript', posts: '34,567', followers: '98,765' },
    { name: 'Next.js', posts: '23,456', followers: '76,543' },
    { name: 'CSS', posts: '67,890', followers: '156,789' },
    { name: 'Node.js', posts: '43,210', followers: '112,345' },
    { name: 'Redux', posts: '12,345', followers: '54,321' },
  ],
  trendingJobs: [
    {
      id: 1,
      title: 'Senior React Developer',
      company: 'Tech Innovations',
      location: 'San Francisco, CA',
      salary: '$120,000 - $150,000',
      posted: '2 days ago',
      isBookmarked: false,
    },
    {
      id: 2,
      title: 'Frontend Engineer - React',
      company: 'Digital Solutions',
      location: 'Remote',
      salary: '$100,000 - $130,000',
      posted: '1 day ago',
      isBookmarked: true,
    },
    {
      id: 3,
      title: 'React Native Developer',
      company: 'Mobile First',
      location: 'New York, NY',
      salary: '$95,000 - $125,000',
      posted: '3 days ago',
      isBookmarked: false,
    },
  ],
  learningResources: [
    {
      id: 1,
      title: 'React Official Documentation',
      description: 'The official React documentation with tutorials and API reference',
      type: 'Documentation',
      level: 'Beginner',
    },
    {
      id: 2,
      title: 'Advanced React Patterns',
      description: 'Learn advanced patterns and techniques for complex React applications',
      type: 'Course',
      level: 'Advanced',
    },
    {
      id: 3,
      title: 'React Performance Optimization',
      description: 'Master performance optimization techniques for React applications',
      type: 'Course',
      level: 'Intermediate',
    },
  ],
};

export default function ProLinkTopicSkillPage() {
  const [topicData, setTopicData] = useState(mockTopicData);
  const [activeTab, setActiveTab] = useState('top');
  const [followStatus, setFollowStatus] = useState(topicData.isFollowing);
  const [newPost, setNewPost] = useState('');

  const handleFollow = () => {
    setFollowStatus(!followStatus);
    setTopicData({
      ...topicData,
      isFollowing: !followStatus
    });
  };

  const handleLike = (postId: number, listName: string) => {
    if (listName === 'top') {
      setTopicData({
        ...topicData,
        topPosts: topicData.topPosts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } 
            : post
        )
      });
    } else if (listName === 'recent') {
      setTopicData({
        ...topicData,
        recentPosts: topicData.recentPosts.map(post => 
          post.id === postId 
            ? { ...post, isLiked: !post.isLiked, likes: post.isLiked ? post.likes - 1 : post.likes + 1 } 
            : post
        )
      });
    }
  };

  const handleBookmark = (jobId: number) => {
    setTopicData({
      ...topicData,
      trendingJobs: topicData.trendingJobs.map(job => 
        job.id === jobId 
          ? { ...job, isBookmarked: !job.isBookmarked } 
          : job
      )
    });
  };

  const handlePostSubmit = () => {
    if (newPost.trim()) {
      const newPostObj = {
        id: topicData.recentPosts.length + 1,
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
      setTopicData({
        ...topicData,
        recentPosts: [newPostObj, ...topicData.recentPosts],
        posts: (parseInt(topicData.posts.replace(/,/g, '')) + 1).toString()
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
                <h1 className="text-3xl font-bold">{topicData.name}</h1>
                <p className="text-gray-600 mt-2">{topicData.description}</p>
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
                <p className="text-xl font-semibold">{topicData.followers}</p>
                <p className="text-gray-600 text-sm">Followers</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{topicData.posts}</p>
                <p className="text-gray-600 text-sm">Posts</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{topicData.jobs}</p>
                <p className="text-gray-600 text-sm">Jobs</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            {/* Create post */}
            <div className="flex mb-8">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-12 h-12 mr-4" />
              <div className="flex-1">
                <textarea
                  placeholder={`Share your experience with ${topicData.name}...`}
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
                    activeTab === 'jobs' 
                      ? 'border-b-2 border-blue-600 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('jobs')}
                >
                  Jobs
                </button>
                <button 
                  className={`px-6 py-4 font-medium ${
                    activeTab === 'learning' 
                      ? 'border-b-2 border-blue-600 text-blue-600' 
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                  onClick={() => setActiveTab('learning')}
                >
                  Learning
                </button>
              </div>
            </div>

            {/* Content based on active tab */}
            <div className="space-y-6">
              {activeTab === 'top' && topicData.topPosts.map(post => (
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
              
              {activeTab === 'recent' && topicData.recentPosts.map(post => (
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
              
              {activeTab === 'jobs' && (
                <div className="space-y-4">
                  {topicData.trendingJobs.map(job => (
                    <div key={job.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <p className="text-gray-700">{job.company}</p>
                          <div className="flex items-center mt-2 text-gray-600">
                            <span className="mr-4">{job.location}</span>
                            <span>{job.salary}</span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleBookmark(job.id)}
                          className={`p-2 rounded-full ${
                            job.isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:bg-gray-100'
                          }`}
                        >
                          <MessageCircle className={`w-6 h-6 ${job.isBookmarked ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center text-gray-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>Posted {job.posted}</span>
                        </div>
                        <div className="flex space-x-3">
                          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                            Save
                          </button>
                          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                            Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {activeTab === 'learning' && (
                <div className="space-y-4">
                  {topicData.learningResources.map(resource => (
                    <div key={resource.id} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-lg">{resource.title}</h3>
                          <p className="text-gray-600 mt-1">{resource.description}</p>
                        </div>
                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                          {resource.level}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mt-4">
                        <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                          {resource.type}
                        </span>
                        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                          Access
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
          {/* Right sidebar - Related topics and insights */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Hash className="w-5 h-5 mr-2 text-blue-600" />
                Related Topics
              </h2>
              <div className="space-y-4">
                {topicData.relatedTopics.map((topic, index) => (
                  <div key={index} className="flex justify-between items-center hover:bg-gray-50 p-2 rounded">
                    <div>
                      <p className="font-medium">{topic.name}</p>
                      <p className="text-gray-600 text-sm">{topic.posts} posts • {topic.followers} followers</p>
                    </div>
                    <button className="text-blue-600 text-sm font-medium">Follow</button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
                Topic Insights
              </h2>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600 text-sm">Learning Path</p>
                  <p className="font-semibold">{topicData.learningPath}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Skill Level</p>
                  <p className="font-semibold">{topicData.skillLevel}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Avg. Salary for Jobs</p>
                  <p className="font-semibold">$110,000</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Growth Trend</p>
                  <p className="font-semibold flex items-center">
                    <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                    12% increase
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Left sidebar - Topic info */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">About {topicData.name}</h2>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-700">{topicData.description}</p>
                </div>
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Statistics</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Followers</span>
                      <span className="font-medium">{topicData.followers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Posts</span>
                      <span className="font-medium">{topicData.posts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Jobs</span>
                      <span className="font-medium">{topicData.jobs}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Skill Level</span>
                      <span className="font-medium">{topicData.skillLevel}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8">
                <h3 className="font-medium text-gray-900 mb-4">Top Contributors</h3>
                <div className="flex space-x-6">
                  {[
                    { name: 'React Masters', title: 'React Community', avatar: '/placeholder-avatar.jpg' },
                    { name: 'Frontend Focus', title: 'Web Development', avatar: '/placeholder-avatar.jpg' },
                    { name: 'JavaScript Weekly', title: 'JS News', avatar: '/placeholder-avatar.jpg' },
                  ].map((contributor, index) => (
                    <div key={index} className="flex items-center">
                      <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                      <div className="ml-3">
                        <p className="font-medium">{contributor.name}</p>
                        <p className="text-gray-600 text-sm">{contributor.title}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}