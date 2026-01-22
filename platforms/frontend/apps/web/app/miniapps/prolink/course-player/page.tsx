'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw, Maximize, Minimize, Download, Share, SkipBack, SkipForward, ChevronLeft, ChevronRight, BookOpen, Clock, Users, CheckCircle, Circle, FileText, ExternalLink } from 'lucide-react';

// Mock data for course
const mockCourse = {
  id: 1,
  title: 'Advanced React Patterns',
  instructor: 'Alex Johnson',
  description: 'Master advanced React patterns and techniques to build scalable applications.',
  duration: '8h 30m',
  students: 12456,
  rating: 4.8,
  progress: 45,
  thumbnail: '/placeholder-course.jpg',
  modules: [
    {
      id: 1,
      title: 'Introduction to Advanced Patterns',
      duration: '45m',
      completed: true,
      lessons: [
        { id: 1, title: 'Course Overview', duration: '10m', completed: true, type: 'video' },
        { id: 2, title: 'Understanding Patterns', duration: '35m', completed: true, type: 'video' },
      ]
    },
    {
      id: 2,
      title: 'State Management Patterns',
      duration: '2h 15m',
      completed: true,
      lessons: [
        { id: 3, title: 'Context API Deep Dive', duration: '45m', completed: true, type: 'video' },
        { id: 4, title: 'Custom Hooks Patterns', duration: '50m', completed: true, type: 'video' },
        { id: 5, title: 'State Colocation', duration: '40m', completed: false, type: 'video' },
      ]
    },
    {
      id: 3,
      title: 'Performance Optimization',
      duration: '1h 45m',
      completed: false,
      lessons: [
        { id: 6, title: 'React.memo and useMemo', duration: '35m', completed: false, type: 'video' },
        { id: 7, title: 'Code Splitting Techniques', duration: '40m', completed: false, type: 'video' },
        { id: 8, title: 'Windowing Large Lists', duration: '30m', completed: false, type: 'video' },
      ]
    },
    {
      id: 4,
      title: 'Testing Patterns',
      duration: '1h 30m',
      completed: false,
      lessons: [
        { id: 9, title: 'Component Testing', duration: '45m', completed: false, type: 'video' },
        { id: 10, title: 'Integration Testing', duration: '45m', completed: false, type: 'video' },
      ]
    },
    {
      id: 5,
      title: 'Advanced Component Patterns',
      duration: '2h 20m',
      completed: false,
      lessons: [
        { id: 11, title: 'Render Props Pattern', duration: '50m', completed: false, type: 'video' },
        { id: 12, title: 'Higher-Order Components', duration: '45m', completed: false, type: 'video' },
        { id: 13, title: 'Compound Components', duration: '45m', completed: false, type: 'video' },
      ]
    },
  ],
  currentLesson: {
    id: 6,
    title: 'React.memo and useMemo',
    duration: '35m',
    videoUrl: '/placeholder-video.mp4',
    description: 'Learn how to optimize React components using React.memo and useMemo hooks.',
    resources: [
      { id: 1, title: 'React.memo Documentation', type: 'link' },
      { id: 2, title: 'useMemo Guide', type: 'document' },
      { id: 3, title: 'Sample Code', type: 'code' },
    ],
    transcript: `Welcome to this lesson on React.memo and useMemo. In this lesson, we'll explore how to optimize React components to prevent unnecessary re-renders. React.memo is a higher-order component that memoizes the result of rendering a component, preventing re-renders when props haven't changed. The useMemo hook allows you to memoize expensive calculations so that they only recompute when dependencies change.`,
    completed: false
  }
};

export default function ProLinkCoursePlayerPage() {
  const [course] = useState(mockCourse);
  const [currentLesson, setCurrentLesson] = useState(mockCourse.currentLesson);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(80);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState('video');
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  
  // Calculate progress based on completed lessons
  const calculateProgress = (modules: any[]) => {
    const allLessons = modules.flatMap((module: any) => module.lessons);
    const completedLessons = allLessons.filter((lesson: any) => lesson.completed);
    return allLessons.length > 0 ? Math.round((completedLessons.length / allLessons.length) * 100) : 0;
  };
  
  const [updatedCourse, setUpdatedCourse] = useState({
    ...course,
    progress: calculateProgress(course.modules)
  });

  // Simulate video playback
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          if (newTime >= 2100) { // 35 minutes in seconds
            setIsPlaying(false);
            return 2100;
          }
          return newTime;
        });
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(parseInt(e.target.value));
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const progressBar = e.currentTarget;
    const clickPosition = e.clientX - progressBar.getBoundingClientRect().left;
    const progressBarWidth = progressBar.clientWidth;
    const newTime = (clickPosition / progressBarWidth) * 2100; // 35 minutes in seconds
    setCurrentTime(newTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const selectLesson = (lesson: any) => {
    // Find the lesson in the modules to get its completion status
    let lessonWithCompletion = lesson;
    for (const module of updatedCourse.modules) {
      const foundLesson = module.lessons.find((l: any) => l.id === lesson.id);
      if (foundLesson) {
        lessonWithCompletion = { ...lesson, completed: foundLesson.completed };
        break;
      }
    }
    
    setCurrentLesson(lessonWithCompletion);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const nextLesson = () => {
    const allLessons = updatedCourse.modules.flatMap((module: any) => module.lessons);
    const currentIndex = allLessons.findIndex((lesson: any) => lesson.id === currentLesson.id);
    if (currentIndex < allLessons.length - 1) {
      selectLesson(allLessons[currentIndex + 1]);
    }
  };

  const prevLesson = () => {
    const allLessons = updatedCourse.modules.flatMap((module: any) => module.lessons);
    const currentIndex = allLessons.findIndex((lesson: any) => lesson.id === currentLesson.id);
    if (currentIndex > 0) {
      selectLesson(allLessons[currentIndex - 1]);
    }
  };

  const toggleLessonComplete = (lessonId: number) => {
    // Update the current lesson completion status
    setCurrentLesson(prev => ({
      ...prev,
      completed: !prev.completed
    }));
    
    // Update the lesson in the course modules
    const newModules = updatedCourse.modules.map(module => ({
      ...module,
      lessons: module.lessons.map(lesson => 
        lesson.id === lessonId ? { ...lesson, completed: !lesson.completed } : lesson
      )
    }));
    
    // Calculate new progress
    const allLessons = newModules.flatMap((module: any) => module.lessons);
    const completedLessons = allLessons.filter((lesson: any) => lesson.completed);
    const newProgress = allLessons.length > 0 ? Math.round((completedLessons.length / allLessons.length) * 100) : 0;
    
    // Update the course state
    const updated = { ...updatedCourse, modules: newModules, progress: newProgress };
    setUpdatedCourse(updated);
    
    // In a real app, this would update the backend
    console.log(`Toggled completion for lesson ${lessonId}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main content */}
          <div className="lg:col-span-9">
            <div className="bg-white rounded-lg shadow">
              {/* Video player */}
              <div className="relative bg-black aspect-video">
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="bg-gray-800 border-2 border-dashed rounded-xl w-full h-64 flex items-center justify-center">
                      <div className="text-center">
                        <div className="bg-gray-700 border-2 border-dashed rounded-xl w-16 h-16 mx-auto flex items-center justify-center">
                          <Play className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-white mt-4">Course Video Player</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Video controls overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                  {/* Progress bar */}
                  <div 
                    className="w-full h-2 bg-gray-700 rounded-full mb-4 cursor-pointer"
                    onClick={handleProgressClick}
                  >
                    <div 
                      className="h-full bg-blue-600 rounded-full" 
                      style={{ width: `${(currentTime / 2100) * 100}%` }}
                    ></div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <button onClick={togglePlay} className="text-white">
                        {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                      </button>
                      
                      <div className="flex items-center space-x-2">
                        <button onClick={toggleMute} className="text-white">
                          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={volume}
                          onChange={handleVolumeChange}
                          className="w-24 accent-blue-600"
                        />
                      </div>
                      
                      <div className="text-white text-sm">
                        {formatTime(currentTime)} / {formatTime(2100)}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <button className="text-white">
                        <RotateCcw className="w-5 h-5" />
                      </button>
                      <select 
                        value={playbackSpeed}
                        onChange={(e) => setPlaybackSpeed(parseFloat(e.target.value))}
                        className="bg-black text-white rounded px-2 py-1"
                      >
                        <option value={0.5}>0.5x</option>
                        <option value={0.75}>0.75x</option>
                        <option value={1.0}>1.0x</option>
                        <option value={1.25}>1.25x</option>
                        <option value={1.5}>1.5x</option>
                        <option value={2.0}>2.0x</option>
                      </select>
                      <button 
                        onClick={() => setIsFullscreen(!isFullscreen)}
                        className="text-white"
                      >
                        {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="p-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h1 className="text-2xl font-bold">{currentLesson.title}</h1>
                    <p className="text-gray-600 mt-1">Module: {updatedCourse.modules.find((m: any) => m.lessons.some((l: any) => l.id === currentLesson.id))?.title}</p>
                  </div>
                  <div className="flex space-x-3">
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                      <Download className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-full">
                      <Share className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                <p className="text-gray-700 mt-4">{currentLesson.description}</p>
                
                {/* Tabs */}
                <div className="border-b border-gray-200 mt-6">
                  <div className="flex">
                    <button 
                      className={`px-4 py-3 font-medium ${
                        activeTab === 'video' 
                          ? 'border-b-2 border-blue-600 text-blue-600' 
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      onClick={() => setActiveTab('video')}
                    >
                      Video
                    </button>
                    <button 
                      className={`px-4 py-3 font-medium ${
                        activeTab === 'resources' 
                          ? 'border-b-2 border-blue-600 text-blue-600' 
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      onClick={() => setActiveTab('resources')}
                    >
                      Resources
                    </button>
                    <button 
                      className={`px-4 py-3 font-medium ${
                        activeTab === 'transcript' 
                          ? 'border-b-2 border-blue-600 text-blue-600' 
                          : 'text-gray-500 hover:text-gray-700'
                      }`}
                      onClick={() => setActiveTab('transcript')}
                    >
                      Transcript
                    </button>
                  </div>
                </div>
                
                {/* Tab content */}
                <div className="mt-6">
                  {activeTab === 'video' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <button 
                            onClick={prevLesson}
                            disabled={currentLesson.id === updatedCourse.modules[0].lessons[0].id}
                            className="flex items-center px-4 py-2 bg-gray-100 rounded-lg disabled:opacity-50"
                          >
                            <SkipBack className="w-4 h-4 mr-2" />
                            Previous
                          </button>
                          <button 
                            onClick={nextLesson}
                            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg"
                          >
                            Next
                            <SkipForward className="w-4 h-4 ml-2" />
                          </button>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                          <button 
                            onClick={() => toggleLessonComplete(currentLesson.id)}
                            className={`flex items-center ${
                              currentLesson.completed ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'
                            }`}
                          >
                            {currentLesson.completed ? (
                              <>
                                <CheckCircle className="w-5 h-5 mr-1" />
                                Completed
                              </>
                            ) : (
                              <>
                                <Circle className="w-5 h-5 mr-1" />
                                Mark as complete
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'resources' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {currentLesson.resources.map((resource: any) => (
                        <div key={resource.id} className="border border-gray-200 rounded-lg p-4 flex items-center">
                          <div className="bg-blue-100 p-2 rounded-lg mr-4">
                            {resource.type === 'link' ? (
                              <ExternalLink className="w-5 h-5 text-blue-600" />
                            ) : resource.type === 'document' ? (
                              <FileText className="w-5 h-5 text-blue-600" />
                            ) : (
                              <Code className="w-5 h-5 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <h3 className="font-medium">{resource.title}</h3>
                            <p className="text-gray-600 text-sm capitalize">{resource.type}</p>
                          </div>
                          <button className="ml-auto text-blue-600 hover:text-blue-800">
                            <ExternalLink className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {activeTab === 'transcript' && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-medium">Lesson Transcript</h3>
                        <button 
                          onClick={() => setShowTranscript(!showTranscript)}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          {showTranscript ? 'Hide' : 'Show'} Transcript
                        </button>
                      </div>
                      
                      {showTranscript && (
                        <div className="text-gray-700 whitespace-pre-line">
                          {currentLesson.transcript}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Course Content</h2>
              <div className="space-y-4">
                {updatedCourse.modules.map(module => (
                  <div key={module.id} className="border border-gray-200 rounded-lg overflow-hidden">
                    <div className="bg-gray-50 p-3 border-b border-gray-200">
                      <div className="flex justify-between items-center">
                        <h3 className="font-medium">{module.title}</h3>
                        <span className="text-sm text-gray-600">{module.duration}</span>
                      </div>
                    </div>
                    <div className="divide-y divide-gray-200">
                      {module.lessons.map(lesson => (
                        <div 
                          key={lesson.id}
                          className={`p-3 cursor-pointer flex items-center ${
                            currentLesson.id === lesson.id ? 'bg-blue-50' : 'hover:bg-gray-50'
                          }`}
                          onClick={() => selectLesson(lesson)}
                        >
                          <div className="mr-3">
                            {lesson.completed ? (
                              <CheckCircle className="w-5 h-5 text-green-600" />
                            ) : (
                              <Circle className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{lesson.title}</p>
                            <p className="text-xs text-gray-600">{lesson.duration}</p>
                          </div>
                          <span className="text-xs text-gray-500 capitalize">{lesson.type}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Course Details</h2>
              <div className="space-y-4">
                <div className="flex items-center">
                  <BookOpen className="w-5 h-5 text-gray-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Instructor</p>
                    <p className="font-medium">{updatedCourse.instructor}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-gray-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Duration</p>
                    <p className="font-medium">{updatedCourse.duration}</p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <Users className="w-5 h-5 text-gray-500 mr-3" />
                  <div>
                    <p className="text-sm text-gray-600">Students</p>
                    <p className="font-medium">{updatedCourse.students.toLocaleString()}</p>
                  </div>
                </div>
                
                <div>
                  <p className="text-sm text-gray-600 mb-2">Progress</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${updatedCourse.progress}%` }}
                    ></div>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{updatedCourse.progress}% completed</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Add missing import
import { Code } from 'lucide-react';