'use client';

import React, { useState } from 'react';
import { ThumbsUp, MessageCircle, Share, Send, MoreHorizontal, User, Briefcase, MapPin, Calendar, Bookmark, Eye, Users, Award, Building, Globe, Mail, Phone, Link } from 'lucide-react';

// Mock data for user profile
const userProfile = {
  firstName: 'Alex',
  lastName: 'Johnson',
  headline: 'Senior Software Engineer at TechCorp',
  location: 'San Francisco, California',
  connections: 542,
  followers: 12450,
  following: 234,
  about: 'Passionate software engineer with 8+ years of experience in web development. Specialized in React, Node.js, and cloud technologies. Love sharing knowledge and connecting with other professionals.',
  currentCompany: 'TechCorp',
  previousCompanies: ['InnovateX', 'StartupHub'],
  education: ['Stanford University', 'MIT'],
  skills: ['React', 'Node.js', 'TypeScript', 'Cloud Architecture', 'Team Leadership'],
  joinedDate: 'March 2020',
  verified: true,
};

// Mock data for user posts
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
    author: 'Alex Johnson',
    title: 'Senior Software Engineer',
    company: 'TechCorp',
    location: 'San Francisco, CA',
    avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ',
    time: '4h ago',
    content: 'Excited to announce that our team just launched a new feature that will revolutionize how users interact with our platform. The collaborative process was incredible.',
    likes: 89,
    comments: 15,
    shares: 5,
    views: 312,
    userLiked: false,
  },
];

const ProLinkProfilePage = () => {
  const [user] = useState(userProfile);
  const [posts, setPosts] = useState(mockPosts);
  const [activeTab, setActiveTab] = useState('activity');
  const [isConnected, setIsConnected] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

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
    <div className="max-w-4xl mx-auto">
      {/* Profile Header */}
      <div className="bg-white rounded-lg border border-gray-300 mb-6">
        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-blue-500 to-purple-600 rounded-t-lg"></div>
        
        <div className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-end -mt-16 mb-4">
            <img 
              src="https://via.placeholder.com/150x150/6366f1/ffffff?text=AJ" 
              alt={`${user.firstName} ${user.lastName}`} 
              className="w-32 h-32 rounded-full border-4 border-white mb-4 md:mb-0"
            />
            
            <div className="flex-1 ml-0 md:ml-6 text-center md:text-left">
              <h1 className="text-2xl font-bold">{user.firstName} {user.lastName} {user.verified && '✓'}</h1>
              <p className="text-gray-600 mt-1">{user.headline}</p>
              <p className="text-gray-500 text-sm mt-1 flex items-center justify-center md:justify-start">
                <MapPin className="h-4 w-4 mr-1" />
                {user.location}
              </p>
            </div>
            
            <div className="flex space-x-3 mt-4 md:mt-0">
              <button 
                onClick={() => setIsConnected(!isConnected)}
                className={`px-6 py-2 rounded-full font-medium ${
                  isConnected 
                    ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isConnected ? 'Connected' : 'Connect'}
              </button>
              <button 
                onClick={() => setIsFollowing(!isFollowing)}
                className={`px-6 py-2 rounded-full font-medium ${
                  isFollowing 
                    ? 'bg-white border border-gray-300 text-gray-800 hover:bg-gray-50' 
                    : 'bg-white border border-gray-300 text-gray-800 hover:bg-gray-50'
                }`}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
              <button className="p-2 rounded-full bg-white border border-gray-300 hover:bg-gray-50">
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          {/* Stats */}
          <div className="flex border-t border-gray-200 pt-4 mt-4">
            <div className="mr-8">
              <span className="font-bold text-gray-900">{user.connections}</span>
              <span className="text-gray-500 ml-1">connections</span>
            </div>
            <div>
              <span className="font-bold text-gray-900">{user.followers}</span>
              <span className="text-gray-500 ml-1">followers</span>
            </div>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col lg:flex-row">
        {/* Left Column */}
        <div className="lg:w-2/3">
          {/* Tab Navigation */}
          <div className="flex border-b border-gray-300 mb-6">
            <button
              onClick={() => setActiveTab('activity')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'activity'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Activity
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'about'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              About
            </button>
            <button
              onClick={() => setActiveTab('experience')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'experience'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Experience
            </button>
            <button
              onClick={() => setActiveTab('skills')}
              className={`px-4 py-2 font-medium ${
                activeTab === 'skills'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Skills
            </button>
          </div>
          
          {/* Content */}
          {activeTab === 'activity' && (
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
          )}
          
          {activeTab === 'about' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-gray-700 mb-4">{user.about}</p>
              <div className="text-sm text-gray-500">
                <div className="flex items-center mb-2">
                  <Calendar className="h-4 w-4 mr-2" />
                  <span>Joined {user.joinedDate}</span>
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'experience' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Experience</h2>
              <div className="space-y-4">
                <div>
                  <div className="font-bold text-gray-900">Senior Software Engineer</div>
                  <div className="text-gray-600">{user.currentCompany}</div>
                  <div className="text-sm text-gray-500">2020 - Present</div>
                </div>
                {user.previousCompanies.map((company, index) => (
                  <div key={index}>
                    <div className="font-bold text-gray-900">Software Engineer</div>
                    <div className="text-gray-600">{company}</div>
                    <div className="text-sm text-gray-500">2018 - 2020</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {activeTab === 'skills' && (
            <div className="bg-white rounded-lg border border-gray-300 p-6">
              <h2 className="text-xl font-bold mb-4">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {user.skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Right Column */}
        <div className="lg:w-1/3 lg:pl-6 mt-6 lg:mt-0">
          <div className="bg-white rounded-lg border border-gray-300 p-6 mb-4">
            <h3 className="font-bold text-lg mb-3">Contact Info</h3>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Mail className="h-4 w-4 mr-3" />
                <span>alex.johnson@email.com</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Phone className="h-4 w-4 mr-3" />
                <span>+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center text-gray-600">
                <Link className="h-4 w-4 mr-3" />
                <span>linkedin.com/in/alexjohnson</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-300 p-6">
            <h3 className="font-bold text-lg mb-3">Education</h3>
            <div className="space-y-3">
              {user.education.map((school, index) => (
                <div key={index} className="flex items-center">
                  <div className="bg-gray-200 w-10 h-10 rounded-full flex items-center justify-center mr-3">
                    <Building className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <div className="font-medium">{school}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProLinkProfilePage;