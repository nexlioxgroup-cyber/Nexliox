'use client';

import { useState } from 'react';
import { User, Users, Clock, ChevronUp, ChevronDown, MoreHorizontal, Plus, Search, Bell, Mail, Briefcase, Building, MapPin, Calendar, Link as LinkIcon, Camera, Video, Image, Smile, Send, Globe, Lock, Users2, Hash, File } from 'lucide-react';

const CreatePostPage = () => {
  const [postContent, setPostContent] = useState('');
  const [postType, setPostType] = useState<'text' | 'article' | 'image' | 'video'>('text');
  const [visibility, setVisibility] = useState<'public' | 'connections' | 'private'>('public');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [showSkillsDropdown, setShowSkillsDropdown] = useState(false);

  const skills = [
    'JavaScript', 'React', 'Node.js', 'Python', 'Project Management', 
    'UX Design', 'Data Science', 'Marketing', 'Sales', 'Leadership'
  ];

  const handlePostSubmit = () => {
    // Handle post creation logic
    console.log('Creating post:', { 
      content: postContent, 
      type: postType, 
      visibility,
      skills: selectedSkills
    });
  };

  const toggleSkill = (skill: string) => {
    if (selectedSkills.includes(skill)) {
      setSelectedSkills(selectedSkills.filter(s => s !== skill));
    } else {
      setSelectedSkills([...selectedSkills, skill]);
    }
  };

  const getVisibilityIcon = () => {
    switch (visibility) {
      case 'public': return <Globe className="h-4 w-4" />;
      case 'connections': return <Users2 className="h-4 w-4" />;
      case 'private': return <Lock className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getVisibilityLabel = () => {
    switch (visibility) {
      case 'public': return 'Public';
      case 'connections': return 'Connections Only';
      case 'private': return 'Private';
      default: return 'Public';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b border-gray-200">
            <h1 className="text-xl font-bold text-gray-900">Create a post</h1>
          </div>

          {/* Post Creator */}
          <div className="p-4">
            <div className="flex items-start space-x-3">
              <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder="What do you want to talk about?"
                  className="w-full border-0 focus:ring-0 focus:outline-none resize-none min-h-[120px] text-lg"
                />
                
                {/* Post Type Selector */}
                <div className="flex space-x-2 mt-4">
                  <button 
                    onClick={() => setPostType('text')}
                    className={`flex items-center px-3 py-1.5 rounded-full text-sm ${
                      postType === 'text' 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <span>Text</span>
                  </button>
                  <button 
                    onClick={() => setPostType('article')}
                    className={`flex items-center px-3 py-1.5 rounded-full text-sm ${
                      postType === 'article' 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <File className="h-4 w-4 mr-1" />
                    <span>Article</span>
                  </button>
                  <button 
                    onClick={() => setPostType('image')}
                    className={`flex items-center px-3 py-1.5 rounded-full text-sm ${
                      postType === 'image' 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Image className="h-4 w-4 mr-1" />
                    <span>Image</span>
                  </button>
                  <button 
                    onClick={() => setPostType('video')}
                    className={`flex items-center px-3 py-1.5 rounded-full text-sm ${
                      postType === 'video' 
                        ? 'bg-blue-100 text-blue-700 font-medium' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <Video className="h-4 w-4 mr-1" />
                    <span>Video</span>
                  </button>
                </div>

                {/* Visibility Selector */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Post to:</span>
                    <div className="relative">
                      <button 
                        onClick={() => setShowSkillsDropdown(!showSkillsDropdown)}
                        className="flex items-center space-x-1 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full text-sm"
                      >
                        {getVisibilityIcon()}
                        <span>{getVisibilityLabel()}</span>
                        <ChevronDown className="h-4 w-4" />
                      </button>
                      
                      {showSkillsDropdown && (
                        <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                          <button
                            onClick={() => {
                              setVisibility('public');
                              setShowSkillsDropdown(false);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
                          >
                            <Globe className="h-4 w-4 mr-2" />
                            Public
                          </button>
                          <button
                            onClick={() => {
                              setVisibility('connections');
                              setShowSkillsDropdown(false);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
                          >
                            <Users2 className="h-4 w-4 mr-2" />
                            Connections Only
                          </button>
                          <button
                            onClick={() => {
                              setVisibility('private');
                              setShowSkillsDropdown(false);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm hover:bg-gray-100"
                          >
                            <Lock className="h-4 w-4 mr-2" />
                            Private
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Skills Tags */}
                <div className="mt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Add skills:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedSkills.map(skill => (
                        <span 
                          key={skill} 
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                        >
                          {skill}
                          <button 
                            onClick={() => toggleSkill(skill)}
                            className="ml-1 text-blue-800 hover:text-blue-900"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="mt-2 relative">
                    <button 
                      onClick={() => document.getElementById('skills-modal')?.classList.toggle('hidden')}
                      className="flex items-center text-sm text-gray-500 hover:text-gray-700"
                    >
                      <Hash className="h-4 w-4 mr-1" />
                      Add skills
                    </button>
                  </div>
                </div>

                {/* Post Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200 mt-4">
                  <div className="flex space-x-3">
                    <button className="flex items-center text-gray-500 hover:bg-gray-100 p-1.5 rounded">
                      <Image className="h-5 w-5" />
                    </button>
                    <button className="flex items-center text-gray-500 hover:bg-gray-100 p-1.5 rounded">
                      <Video className="h-5 w-5" />
                    </button>
                    <button className="flex items-center text-gray-500 hover:bg-gray-100 p-1.5 rounded">
                      <Smile className="h-5 w-5" />
                    </button>
                  </div>
                  <button
                    onClick={handlePostSubmit}
                    disabled={!postContent.trim()}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                      postContent.trim()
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
        </div>
      </div>
    </div>
  );
};

// Define FileIcon as it's not imported from lucide-react
const FileIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);

export default CreatePostPage;