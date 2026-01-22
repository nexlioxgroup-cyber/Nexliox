'use client';

import React, { useState } from 'react';
import { Mail, MapPin, Calendar, Briefcase, Link, UserPlus, MessageCircle, MoreHorizontal, Heart, Share, Send, Users, Building, Award, Verified } from 'lucide-react';

// Mock data for user profile
const mockUserProfile = {
  id: 1,
  name: 'Alex Johnson',
  headline: 'Senior Product Manager at TechCorp',
  location: 'San Francisco, California',
  connections: '500+',
  followers: '1,234',
  following: '456',
  about: 'Passionate product manager with 8+ years of experience in SaaS and fintech. I love building products that solve real problems for users.',
  experience: [
    {
      id: 1,
      title: 'Senior Product Manager',
      company: 'TechCorp',
      period: '2020 - Present',
      description: 'Lead product strategy for our core SaaS platform serving 100K+ users worldwide.',
    },
    {
      id: 2,
      title: 'Product Manager',
      company: 'StartupXYZ',
      period: '2018 - 2020',
      description: 'Managed product development for mobile applications with 1M+ downloads.',
    },
    {
      id: 3,
      title: 'Associate Product Manager',
      company: 'InnovateLab',
      period: '2016 - 2018',
      description: 'Worked on various product initiatives in the fintech space.',
    },
  ],
  education: [
    {
      id: 1,
      school: 'Stanford University',
      degree: 'M.S. Computer Science',
      period: '2014 - 2016',
    },
    {
      id: 2,
      school: 'UC Berkeley',
      degree: 'B.S. Electrical Engineering',
      period: '2010 - 2014',
    },
  ],
  skills: ['Product Management', 'User Experience', 'Agile Methodology', 'Data Analysis', 'Team Leadership'],
  languages: ['English', 'Spanish', 'French'],
  website: 'https://alexjohnson.dev',
  volunteer: [
    {
      id: 1,
      organization: 'Code for Good',
      role: 'Volunteer',
      period: '2019 - Present',
    }
  ],
  recommendations: 12,
  posts: [
    {
      id: 1,
      content: 'Just published an article on product strategy in the SaaS industry. The key takeaway is that focusing on user problems rather than features leads to more successful products.',
      time: '2 days ago',
      likes: 42,
      comments: 7,
      shares: 3,
      liked: false,
    },
    {
      id: 2,
      content: 'Excited to announce that our team just shipped a major feature that our users have been requesting for months! The feedback has been overwhelmingly positive.',
      time: '1 week ago',
      likes: 89,
      comments: 12,
      shares: 8,
      liked: true,
    },
  ],
  isFollowing: false,
  isContacted: false,
};

export default function ProLinkProfilePage() {
  const [profile, setProfile] = useState(mockUserProfile);
  const [activeTab, setActiveTab] = useState('posts');
  const [posts, setPosts] = useState(mockUserProfile.posts);

  const handleFollow = () => {
    setProfile({ ...profile, isFollowing: !profile.isFollowing });
  };

  const handleContact = () => {
    setProfile({ ...profile, isContacted: !profile.isContacted });
  };

  const handleLike = (postId: number) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 } 
        : post
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Profile header */}
        <div className="bg-white rounded-lg shadow">
          <div className="relative">
            <div className="h-40 bg-gradient-to-r from-blue-500 to-blue-700"></div>
            <div className="absolute -bottom-16 left-6">
              <div className="bg-gray-200 border-4 border-white rounded-full w-32 h-32" />
            </div>
          </div>
          
          <div className="pt-20 pb-6 px-6">
            <div className="flex justify-between">
              <div>
                <div className="flex items-center">
                  <h1 className="text-2xl font-bold">{profile.name}</h1>
                  <Verified className="w-6 h-6 text-blue-600 ml-2" />
                </div>
                <p className="text-gray-600 mt-1">{profile.headline}</p>
                <div className="flex items-center mt-2 text-gray-600">
                  <MapPin className="w-4 h-4 mr-1" />
                  <span>{profile.location}</span>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button 
                  onClick={handleFollow}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    profile.isFollowing 
                      ? 'bg-gray-200 text-gray-800 hover:bg-gray-300' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {profile.isFollowing ? 'Following' : 'Follow'}
                </button>
                <button 
                  onClick={handleContact}
                  className={`px-4 py-2 rounded-lg font-medium border ${
                    profile.isContacted 
                      ? 'border-gray-300 text-gray-800 hover:bg-gray-100' 
                      : 'border-blue-600 text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {profile.isContacted ? 'Message' : 'Connect'}
                </button>
                <button className="p-2 border border-gray-300 rounded-lg hover:bg-gray-100">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="flex mt-6 space-x-8">
              <div>
                <p className="text-xl font-semibold">{profile.connections}</p>
                <p className="text-gray-600 text-sm">Connections</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{profile.followers}</p>
                <p className="text-gray-600 text-sm">Followers</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{profile.following}</p>
                <p className="text-gray-600 text-sm">Following</p>
              </div>
              <div>
                <p className="text-xl font-semibold">{profile.recommendations}</p>
                <p className="text-gray-600 text-sm">Recommendations</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          {/* Left sidebar - Profile details */}
          <div className="lg:col-span-4 space-y-6">
            {/* About section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">About</h2>
              <p className="text-gray-700">{profile.about}</p>
            </div>

            {/* Experience section */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Experience</h2>
                <Briefcase className="w-5 h-5 text-gray-500" />
              </div>
              <div className="space-y-4">
                {profile.experience.map(exp => (
                  <div key={exp.id} className="border-l-2 border-gray-200 pl-4">
                    <h3 className="font-semibold">{exp.title}</h3>
                    <div className="flex items-center mt-1">
                      <Building className="w-4 h-4 text-gray-500 mr-1" />
                      <span className="text-gray-700">{exp.company}</span>
                    </div>
                    <p className="text-gray-600 text-sm mt-1">{exp.period}</p>
                    <p className="text-gray-700 mt-2">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education section */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Education</h2>
                <Award className="w-5 h-5 text-gray-500" />
              </div>
              <div className="space-y-4">
                {profile.education.map(edu => (
                  <div key={edu.id} className="border-l-2 border-gray-200 pl-4">
                    <h3 className="font-semibold">{edu.school}</h3>
                    <p className="text-gray-700">{edu.degree}</p>
                    <p className="text-gray-600 text-sm mt-1">{edu.period}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Skills section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Skills</h2>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill, index) => (
                  <span 
                    key={index} 
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-4">Contact Info</h2>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Mail className="w-5 h-5 text-gray-500 mr-3" />
                  <span>alex.johnson@email.com</span>
                </div>
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 text-gray-500 mr-3" />
                  <span>{profile.location}</span>
                </div>
                <div className="flex items-center">
                  <Link className="w-5 h-5 text-gray-500 mr-3" />
                  <a href={profile.website} className="text-blue-600 hover:underline">{profile.website}</a>
                </div>
              </div>
            </div>
          </div>

          {/* Right column - Posts and activity */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-lg shadow">
              <div className="border-b border-gray-200">
                <div className="flex">
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'posts' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('posts')}
                  >
                    Posts
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'activity' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('activity')}
                  >
                    Activity
                  </button>
                  <button 
                    className={`px-6 py-4 font-medium ${
                      activeTab === 'media' 
                        ? 'border-b-2 border-blue-600 text-blue-600' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                    onClick={() => setActiveTab('media')}
                  >
                    Media
                  </button>
                </div>
              </div>

              <div className="p-4">
                {activeTab === 'posts' && (
                  <div className="space-y-6">
                    {posts.map(post => (
                      <div key={post.id} className="border-b border-gray-200 pb-6 last:border-b-0">
                        <div className="flex items-center">
                          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                          <div className="ml-3">
                            <h3 className="font-semibold">{profile.name}</h3>
                            <p className="text-gray-600 text-sm">{post.time}</p>
                          </div>
                        </div>
                        
                        <div className="mt-3">
                          <p>{post.content}</p>
                        </div>
                        
                        <div className="flex justify-between text-gray-600 mt-4">
                          <div className="flex items-center space-x-1">
                            <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                              <Heart className="w-3 h-3 text-white" fill="currentColor" />
                            </div>
                            <span className="text-sm">{post.likes}</span>
                          </div>
                          <div className="flex space-x-4">
                            <button className="flex items-center space-x-1 hover:bg-gray-100 p-2 rounded-lg">
                              <MessageCircle className="w-5 h-5" />
                              <span className="text-sm">{post.comments}</span>
                            </button>
                            <button className="flex items-center space-x-1 hover:bg-gray-100 p-2 rounded-lg">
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
                    ))}
                  </div>
                )}
                
                {activeTab === 'activity' && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 text-gray-300 mx-auto" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No activity yet</h3>
                    <p className="mt-1 text-gray-500">This person hasn't shared any activity yet.</p>
                  </div>
                )}
                
                {activeTab === 'media' && (
                  <div className="text-center py-12">
                    <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto" />
                    <h3 className="mt-4 text-lg font-medium text-gray-900">No media yet</h3>
                    <p className="mt-1 text-gray-500">This person hasn't shared any media yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}