'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Send, MoreHorizontal, User, Briefcase, MapPin, Calendar, Bookmark, Eye, Users, TrendingUp, Award, Building, Globe } from 'lucide-react';

// Mock data for posts and companies
const mockPosts = [
  {
    id: '1',
    author: 'Alex Johnson',
    title: 'Senior Software Engineer',
    company: 'TechCorp',
    location: 'San Francisco, CA',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    time: '2h ago',
    content: 'Just published a new article on modern React patterns. The React ecosystem has evolved so much in the past year, and I wanted to share some insights on how to structure scalable applications with the new features.',
    likes: 124,
    comments: 23,
    shares: 8,
    views: 542,
    userLiked: false,
  },
  {
    id: '2',
    author: 'Sarah Williams',
    title: 'Product Manager',
    company: 'InnovateX',
    location: 'New York, NY',
    avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW',
    time: '4h ago',
    content: 'Excited to announce that our team just closed our Series B funding! This is a huge milestone for us, and we\'re looking to expand our team significantly in the coming months. Reach out if you\'re interested in joining us on this journey.',
    likes: 342,
    comments: 42,
    shares: 21,
    views: 1200,
    userLiked: true,
  },
  {
    id: '3',
    author: 'Michael Chen',
    title: 'UX Designer',
    company: 'DesignHub',
    location: 'Austin, TX',
    avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC',
    time: '6h ago',
    content: 'Just wrapped up a 3-day design sprint with my team. The collaborative process was incredible - we went from initial concept to high-fidelity prototype in just 72 hours. The power of diverse perspectives in design cannot be overstated.',
    likes: 89,
    comments: 15,
    shares: 5,
    views: 312,
    userLiked: false,
  },
  {
    id: '4',
    author: 'Emma Rodriguez',
    title: 'Data Scientist',
    company: 'Data Insights Inc',
    location: 'Seattle, WA',
    avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=ER',
    time: '8h ago',
    content: 'Exciting developments in machine learning explainability! Just published a paper on how we can make AI models more transparent without sacrificing performance. Would love to hear your thoughts on this important topic.',
    likes: 205,
    comments: 38,
    shares: 12,
    views: 876,
    userLiked: false,
  },
];

const companies = [
  { name: 'TechCorp', industry: 'Technology', employees: '5001-10,000', location: 'San Francisco, CA', logo: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=TC' },
  { name: 'InnovateX', industry: 'AI/ML', employees: '1001-5000', location: 'New York, NY', logo: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=IX' },
  { name: 'DesignHub', industry: 'Design', employees: '201-500', location: 'Austin, TX', logo: 'https://via.placeholder.com/40x40/10b981/ffffff?text=DH' },
  { name: 'Data Insights Inc', industry: 'Data Science', employees: '501-1000', location: 'Seattle, WA', logo: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=DI' },
];

const ProLinkExplorePage = () => {
  const [posts, setPosts] = useState(mockPosts);
  const [activeTab, setActiveTab] = useState('Posts');

  const handleLike = (postId: string) => {
    setPosts(posts.map(post => {
      if (post.id === postId) {
        const newLikes = post.userLiked ? post.likes - 1 : post.likes + 1;
        return { ...post, likes: newLikes, userLiked: !post.userLiked };
      }
      return post;
    }));
  };

  return (
    <div className="flex max-w-6xl mx-auto">
      {/* Left Sidebar - Companies */}
      <div className="w-1/4 pr-4 hidden md:block">
        <div className="bg-white rounded-lg border border-gray-300 p-4 mb-4">
          <h3 className="font-bold text-lg mb-3">Companies</h3>
          <div className="space-y-3">
            {companies.map((company, index) => (
              <div key={index} className="flex items-center">
                <img 
                  src={company.logo} 
                  alt={company.name} 
                  className="w-10 h-10 rounded-full mr-3"
                />
                <div>
                  <div className="font-medium text-gray-900">{company.name}</div>
                  <div className="text-sm text-gray-500">{company.industry}</div>
                </div>
              </div>
            ))}
          </div>
          <button className="mt-3 text-blue-600 hover:underline text-sm font-medium w-full text-left">
            See all companies
          </button>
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
            onClick={() => setActiveTab('Companies')}
            className={`px-4 py-2 font-medium ${
              activeTab === 'Companies'
                ? 'border-b-2 border-blue-500 text-blue-500'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Companies
          </button>
        </div>

        {/* Content */}
        {activeTab === 'Posts' ? (
          <div className="space-y-4">
            {posts.map(post => (
              <div key={post.id} className="bg-white rounded-lg border border-gray-300 overflow-hidden">
                <div className="p-4">
                  <div className="flex justify-between">
                    <div className="flex">
                      <img 
                        src={post.avatar} 
                        alt={post.author} 
                        className="w-12 h-12 rounded-full mr-3"
                      />
                      <div>
                        <div className="font-bold text-gray-900">{post.author}</div>
                        <div className="text-sm text-gray-500 flex items-center">
                          <span>{post.title}</span>
                          <span className="mx-1">•</span>
                          <span>{post.company}</span>
                          <span className="mx-1">•</span>
                          <MapPin className="h-3 w-3" />
                          <span>{post.location}</span>
                        </div>
                        <div className="text-xs text-gray-500">{post.time}</div>
                      </div>
                    </div>
                    <button className="p-1 rounded-full hover:bg-gray-100">
                      <MoreHorizontal className="h-5 w-5 text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="my-3 text-gray-800">
                    {post.content}
                  </div>
                  
                  <div className="flex text-gray-500 text-sm mb-2">
                    <div className="flex items-center mr-4">
                      <ThumbsUp className="h-4 w-4 mr-1" />
                      <span>{post.likes} likes</span>
                    </div>
                    <div className="flex items-center mr-4">
                      <MessageCircle className="h-4 w-4 mr-1" />
                      <span>{post.comments} comments</span>
                    </div>
                    <div className="flex items-center mr-4">
                      <Share className="h-4 w-4 mr-1" />
                      <span>{post.shares} shares</span>
                    </div>
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      <span>{post.views} views</span>
                    </div>
                  </div>
                </div>
                
                <div className="border-t border-gray-200">
                  <div className="flex justify-around">
                    <button 
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center justify-center p-3 hover:bg-gray-100 w-1/4 ${
                        post.userLiked ? 'text-blue-600' : 'text-gray-500'
                      }`}
                    >
                      <ThumbsUp className="h-5 w-5 mr-1" />
                      <span>Like</span>
                    </button>
                    <button className="flex items-center justify-center p-3 hover:bg-gray-100 w-1/4 text-gray-500">
                      <MessageCircle className="h-5 w-5 mr-1" />
                      <span>Comment</span>
                    </button>
                    <button className="flex items-center justify-center p-3 hover:bg-gray-100 w-1/4 text-gray-500">
                      <Share className="h-5 w-5 mr-1" />
                      <span>Share</span>
                    </button>
                    <button className="flex items-center justify-center p-3 hover:bg-gray-100 w-1/4 text-gray-500">
                      <Bookmark className="h-5 w-5 mr-1" />
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {companies.map((company, index) => (
              <div key={index} className="bg-white rounded-lg border border-gray-300 p-4">
                <div className="flex">
                  <img 
                    src={company.logo} 
                    alt={company.name} 
                    className="w-16 h-16 rounded-lg mr-4"
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg">{company.name}</h3>
                    <p className="text-gray-600">{company.industry}</p>
                    <div className="flex text-sm text-gray-500 mt-1">
                      <span className="flex items-center mr-4">
                        <Users className="h-4 w-4 mr-1" />
                        {company.employees} employees
                      </span>
                      <span className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {company.location}
                      </span>
                    </div>
                  </div>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                    Follow
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right Sidebar - Trending and Jobs */}
      <div className="w-1/4 pl-4 hidden lg:block">
        <div className="bg-white rounded-lg border border-gray-300 p-4 mb-4">
          <h3 className="font-bold text-lg mb-3">Trending</h3>
          <div className="space-y-3">
            <div>
              <div className="font-medium text-gray-900">#RemoteWork</div>
              <div className="text-sm text-gray-500">25.6K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#AI</div>
              <div className="text-sm text-gray-500">42.1K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#Leadership</div>
              <div className="text-sm text-gray-500">18.9K posts</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">#TechJobs</div>
              <div className="text-sm text-gray-500">31.4K posts</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-300 p-4">
          <h3 className="font-bold text-lg mb-3">Recent Jobs</h3>
          <div className="space-y-3">
            <div>
              <div className="font-medium text-gray-900">Senior Frontend Engineer</div>
              <div className="text-sm text-gray-500">TechInnovate</div>
              <div className="text-xs text-gray-400">San Francisco, CA</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">Product Manager</div>
              <div className="text-sm text-gray-500">GrowthStartup</div>
              <div className="text-xs text-gray-400">New York, NY</div>
            </div>
            <div>
              <div className="font-medium text-gray-900">UX Designer</div>
              <div className="text-sm text-gray-500">DesignFirst</div>
              <div className="text-xs text-gray-400">Austin, TX</div>
            </div>
          </div>
          <button className="mt-3 text-blue-600 hover:underline text-sm font-medium w-full text-left">
            See more jobs
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProLinkExplorePage;