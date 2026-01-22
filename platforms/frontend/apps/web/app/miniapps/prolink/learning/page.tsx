'use client';

import { useState } from 'react';
import { BookOpen, Play, Clock, Users, Star, Heart, Share, MoreHorizontal, Search, Filter, TrendingUp, Award, User, Briefcase, Building } from 'lucide-react';

const LearningPage = () => {
  const [activeTab, setActiveTab] = useState<'recommended' | 'my-courses' | 'trending'>('recommended');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  // Mock data for courses
  const courses = [
    {
      id: 'c1',
      title: 'Advanced React Patterns',
      instructor: 'Alex Johnson',
      duration: '8h 30m',
      students: 12500,
      rating: 4.8,
      reviews: 1240,
      level: 'Advanced',
      category: 'Frontend Development',
      description: 'Learn advanced React patterns and techniques to build scalable applications.',
      thumbnail: 'https://via.placeholder.com/300x200/3b82f6/ffffff?text=Course',
      isBookmarked: true,
    },
    {
      id: 'c2',
      title: 'Product Management Fundamentals',
      instructor: 'Sarah Williams',
      duration: '6h 15m',
      students: 8750,
      rating: 4.7,
      reviews: 890,
      level: 'Beginner',
      category: 'Product Management',
      description: 'Master the core principles of product management and learn how to build successful products.',
      thumbnail: 'https://via.placeholder.com/300x200/ef4444/ffffff?text=Course',
      isBookmarked: false,
    },
    {
      id: 'c3',
      title: 'UX Design Masterclass',
      instructor: 'Michael Chen',
      duration: '10h 45m',
      students: 15600,
      rating: 4.9,
      reviews: 2100,
      level: 'Intermediate',
      category: 'Design',
      description: 'Comprehensive course on UX design principles, user research, and prototyping.',
      thumbnail: 'https://via.placeholder.com/300x200/10b981/ffffff?text=Course',
      isBookmarked: true,
    },
    {
      id: 'c4',
      title: 'Data Science with Python',
      instructor: 'Emma Thompson',
      duration: '12h 20m',
      students: 9800,
      rating: 4.6,
      reviews: 1450,
      level: 'Intermediate',
      category: 'Data Science',
      description: 'Learn data science techniques using Python, pandas, numpy, and scikit-learn.',
      thumbnail: 'https://via.placeholder.com/300x200/8b5cf6/ffffff?text=Course',
      isBookmarked: false,
    },
    {
      id: 'c5',
      title: 'Digital Marketing Strategy',
      instructor: 'James Wilson',
      duration: '5h 30m',
      students: 7500,
      rating: 4.5,
      reviews: 780,
      level: 'Beginner',
      category: 'Marketing',
      description: 'Develop effective digital marketing strategies for modern businesses.',
      thumbnail: 'https://via.placeholder.com/300x200/f97316/ffffff?text=Course',
      isBookmarked: true,
    },
    {
      id: 'c6',
      title: 'Leadership in Tech',
      instructor: 'Olivia Davis',
      duration: '7h 10m',
      students: 6200,
      rating: 4.7,
      reviews: 650,
      level: 'Advanced',
      category: 'Leadership',
      description: 'Learn how to lead technical teams and drive innovation in tech organizations.',
      thumbnail: 'https://via.placeholder.com/300x200/06b6d4/ffffff?text=Course',
      isBookmarked: false,
    },
  ];

  const filteredCourses = courses.filter(course => {
    const matchesSearch = 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || course.category === filter;
    
    return matchesSearch && matchesFilter;
  });

  const toggleBookmark = (id: string) => {
    // In a real app, this would update the course's bookmark status
    console.log(`Toggled bookmark for course ${id}`);
  };

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">ProLink Learning</h1>
          <p className="text-gray-600">Expand your skills with courses taught by industry experts</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative w-full md:w-1/3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <div className="flex space-x-3">
              <div className="relative">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="bg-white border border-gray-300 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">All Categories</option>
                  <option value="Frontend Development">Frontend Development</option>
                  <option value="Product Management">Product Management</option>
                  <option value="Design">Design</option>
                  <option value="Data Science">Data Science</option>
                  <option value="Marketing">Marketing</option>
                  <option value="Leadership">Leadership</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300 mb-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('recommended')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'recommended'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Recommended for You
            </button>
            <button
              onClick={() => setActiveTab('my-courses')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'my-courses'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              My Courses
            </button>
            <button
              onClick={() => setActiveTab('trending')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'trending'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Trending
            </button>
          </div>
        </div>

        {/* Course List */}
        {filteredCourses.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No courses found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery ? 'No courses match your search.' : 'No courses available in this category.'}
            </p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Browse All Courses
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <img 
                  src={course.thumbnail} 
                  alt={course.title} 
                  className="w-full h-40 object-cover"
                />
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900">{course.title}</h3>
                    <button 
                      onClick={() => toggleBookmark(course.id)}
                      className={`p-1 rounded-full ${
                        course.isBookmarked ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${course.isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  
                  <p className="text-sm text-gray-600 mt-1">{course.instructor}</p>
                  
                  <div className="mt-2 flex items-center text-sm text-gray-600">
                    <span className="flex items-center mr-3">
                      <Clock className="h-4 w-4 mr-1" />
                      {course.duration}
                    </span>
                    <span className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {course.students.toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="mt-2 flex items-center">
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-900 ml-1">{course.rating}</span>
                      <span className="text-sm text-gray-500 ml-1">({course.reviews})</span>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getDifficultyColor(course.level)}`}>
                      {course.level}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 ml-2">
                      {course.category}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-700 mt-3 line-clamp-2">{course.description}</p>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
                      Enroll Now
                    </button>
                    <button className="p-1 rounded-full hover:bg-gray-100">
                      <MoreHorizontal className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Categories Section */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Frontend Development', icon: <Code className="h-6 w-6" />, count: 24 },
              { name: 'Product Management', icon: <Briefcase className="h-6 w-6" />, count: 18 },
              { name: 'Design', icon: <Palette className="h-6 w-6" />, count: 22 },
              { name: 'Data Science', icon: <BarChart3 className="h-6 w-6" />, count: 15 },
              { name: 'Marketing', icon: <TrendingUp className="h-6 w-6" />, count: 19 },
              { name: 'Leadership', icon: <Users className="h-6 w-6" />, count: 12 }
            ].map((category, index) => (
              <div key={index} className="bg-white rounded-lg shadow-sm p-4 text-center hover:shadow-md transition-shadow cursor-pointer">
                <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-blue-600">
                  {category.icon}
                </div>
                <h3 className="font-medium text-gray-900">{category.name}</h3>
                <p className="text-sm text-gray-600">{category.count} courses</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Define additional icons that are not imported from lucide-react
const Code = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
  </svg>
);

const Palette = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

const BarChart3 = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
);

export default LearningPage;