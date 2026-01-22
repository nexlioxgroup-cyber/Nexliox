'use client';

import React, { useState, useEffect } from 'react';
import { Search, Filter, FileText, Plus, Edit, Trash2, Download, Upload, Languages, Clock, Check, X, MoreHorizontal, Play, Pause, RotateCcw, RotateCw, Volume2 } from 'lucide-react';

interface SubtitleLine {
  id: string;
  startTime: string;
  endTime: string;
  text: string;
  duration: number;
}

interface Video {
  id: string;
  title: string;
  duration: string;
  thumbnail: string;
}

const mockVideos: Video[] = [
  {
    id: 'v1',
    title: 'Introduction to VisionDesk Platform',
    duration: '12:34',
    thumbnail: '/api/placeholder/320/180'
  },
  {
    id: 'v2',
    title: 'Advanced Analytics Dashboard',
    duration: '8:45',
    thumbnail: '/api/placeholder/320/180'
  },
  {
    id: 'v3',
    title: 'New Feature Release - December 2024',
    duration: '10:22',
    thumbnail: '/api/placeholder/320/180'
  },
  {
    id: 'v4',
    title: 'Behind the Scenes - VisionDesk Team',
    duration: '6:15',
    thumbnail: '/api/placeholder/320/180'
  }
];

const initialSubtitleLines: SubtitleLine[] = [
  {
    id: 'l1',
    startTime: '00:00:01.500',
    endTime: '00:00:04.200',
    text: 'Welcome to VisionDesk, the all-in-one platform for content creators.',
    duration: 2.7
  },
  {
    id: 'l2',
    startTime: '00:00:04.500',
    endTime: '00:00:08.100',
    text: 'In this video, we\'ll show you how to get started with our analytics dashboard.',
    duration: 3.6
  },
  {
    id: 'l3',
    startTime: '00:00:08.500',
    endTime: '00:00:12.300',
    text: 'First, let\'s take a look at the overview section.',
    duration: 3.8
  },
  {
    id: 'l4',
    startTime: '00:00:13.000',
    endTime: '00:00:16.700',
    text: 'Here you can see your key metrics at a glance.',
    duration: 3.7
  },
  {
    id: 'l5',
    startTime: '00:00:17.000',
    endTime: '00:00:21.500',
    text: 'These include views, subscribers, engagement, and revenue.',
    duration: 4.5
  }
];

const AddEditSubtitlesPage = () => {
  const [video, setVideo] = useState<Video | null>(mockVideos[0]);
  const [subtitleLines, setSubtitleLines] = useState<SubtitleLine[]>(initialSubtitleLines);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState('00:00:01.500');
  const [newLine, setNewLine] = useState({
    startTime: '00:00:00.000',
    endTime: '00:00:03.000',
    text: ''
  });
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  // Simulate video playback
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          // Simple time increment simulation
          const [hours, minutes, seconds] = prev.split(':');
          let sec = parseFloat(seconds);
          sec += 0.1;
          
          if (sec >= 60) {
            const mins = parseInt(minutes) + 1;
            sec = 0;
            return `${hours}:${mins.toString().padStart(2, '0')}:${sec.toFixed(3)}`;
          }
          
          return `${hours}:${minutes}:${sec.toFixed(3)}`;
        });
      }, 100);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying]);

  const handleAddLine = () => {
    if (newLine.text.trim() === '') return;
    
    const newSubtitleLine: SubtitleLine = {
      id: `l${subtitleLines.length + 1}`,
      startTime: newLine.startTime,
      endTime: newLine.endTime,
      text: newLine.text,
      duration: parseFloat((parseFloat(newLine.endTime.split(':')[2]) - parseFloat(newLine.startTime.split(':')[2])).toFixed(1))
    };
    
    setSubtitleLines([...subtitleLines, newSubtitleLine]);
    setNewLine({
      startTime: '00:00:00.000',
      endTime: '00:00:03.000',
      text: ''
    });
  };

  const handleUpdateLine = () => {
    if (!isEditing || editText.trim() === '') return;
    
    setSubtitleLines(subtitleLines.map(line => 
      line.id === isEditing ? { ...line, text: editText } : line
    ));
    
    setIsEditing(null);
    setEditText('');
  };

  const handleDeleteLine = (id: string) => {
    setSubtitleLines(subtitleLines.filter(line => line.id !== id));
  };

  const handleEditLine = (line: SubtitleLine) => {
    setIsEditing(line.id);
    setEditText(line.text);
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'ja', name: 'Japanese' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ko', name: 'Korean' },
    { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' },
    { code: 'ar', name: 'Arabic' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Add / Edit Subtitles</h1>
              <p className="text-gray-600 mt-2">Create or edit subtitles for your video</p>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">
                Cancel
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Save Subtitles
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Player Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="relative">
                <div className="aspect-video bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
                  {video ? (
                    <div className="w-full h-full flex flex-col items-center justify-center text-white">
                      <div className="relative">
                        <img 
                          src={video.thumbnail} 
                          alt={video.title} 
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                          <button 
                            onClick={togglePlay}
                            className="bg-blue-600 bg-opacity-80 rounded-full p-4 hover:bg-opacity-100"
                          >
                            {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8" />}
                          </button>
                        </div>
                      </div>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-4">
                        <div className="w-full bg-gray-700 h-1 rounded-full mb-2">
                          <div 
                            className="bg-blue-500 h-1 rounded-full" 
                            style={{ width: `${(parseFloat(currentTime.split(':')[2]) / 12.5) * 100}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>{currentTime}</span>
                          <span>{video.duration}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <div className="text-center">
                        <FileText className="h-12 w-12 mx-auto" />
                        <p className="mt-2">No video selected</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button 
                      onClick={togglePlay}
                      className="p-2 rounded-full bg-gray-200 hover:bg-gray-300"
                    >
                      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                    <button className="p-2 rounded-full bg-gray-200 hover:bg-gray-300">
                      <Volume2 className="h-5 w-5" />
                    </button>
                    <button className="p-2 rounded-full bg-gray-200 hover:bg-gray-300">
                      <RotateCcw className="h-5 w-5" />
                    </button>
                    <button className="p-2 rounded-full bg-gray-200 hover:bg-gray-300">
                      <RotateCw className="h-5 w-5" />
                    </button>
                  </div>
                  
                  <div className="flex items-center">
                    <select
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                    >
                      {languages.map(lang => (
                        <option key={lang.code} value={lang.code}>{lang.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
              
              <div className="mt-4">
                <h3 className="text-lg font-medium text-gray-900 mb-2">Current Subtitle</h3>
                <div className="bg-gray-100 rounded-lg p-4">
                  <p className="text-gray-800 text-lg text-center min-h-[40px] flex items-center justify-center">
                    {subtitleLines.find(line => 
                      currentTime >= line.startTime && currentTime <= line.endTime
                    )?.text || 'No subtitle at current time'}
                  </p>
                </div>
              </div>
            </div>
            
            {/* Add New Subtitle Line */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Add New Subtitle Line</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="text"
                    value={newLine.startTime}
                    onChange={(e) => setNewLine({...newLine, startTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="00:00:00.000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="text"
                    value={newLine.endTime}
                    onChange={(e) => setNewLine({...newLine, endTime: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="00:00:00.000"
                  />
                </div>
                <div className="flex items-end">
                  <button 
                    onClick={handleAddLine}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Line
                  </button>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle Text</label>
                <textarea
                  value={newLine.text}
                  onChange={(e) => setNewLine({...newLine, text: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows={2}
                  placeholder="Enter subtitle text..."
                />
              </div>
            </div>
            
            {/* Edit Existing Subtitle Line */}
            {isEditing && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Edit Subtitle Line</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                    <input
                      type="text"
                      value={subtitleLines.find(l => l.id === isEditing)?.startTime || ''}
                      disabled
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                    <input
                      type="text"
                      value={subtitleLines.find(l => l.id === isEditing)?.endTime || ''}
                      disabled
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    />
                  </div>
                  <div className="flex items-end">
                    <button 
                      onClick={handleUpdateLine}
                      className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 mr-2"
                    >
                      Update
                    </button>
                    <button 
                      onClick={() => setIsEditing(null)}
                      className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle Text</label>
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={2}
                    placeholder="Enter subtitle text..."
                  />
                </div>
              </div>
            )}
          </div>
          
          {/* Subtitle Lines List */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">Subtitle Lines</h3>
                <span className="text-sm text-gray-500">{subtitleLines.length} lines</span>
              </div>
              
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
                {subtitleLines.map((line) => (
                  <div 
                    key={line.id} 
                    className={`p-3 border rounded-lg ${
                      currentTime >= line.startTime && currentTime <= line.endTime 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center text-sm text-gray-500 mb-1">
                          <Clock className="h-4 w-4 mr-1" />
                          <span>{line.startTime} - {line.endTime}</span>
                          <span className="mx-2">•</span>
                          <span>{line.duration}s</span>
                        </div>
                        <p className="text-gray-900 truncate">{line.text}</p>
                      </div>
                      <div className="flex space-x-1 ml-2">
                        <button 
                          onClick={() => handleEditLine(line)}
                          className="p-1 text-gray-500 hover:text-blue-600"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteLine(line.id)}
                          className="p-1 text-gray-500 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Video Selection */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Select Video</h3>
              
              <div className="space-y-3">
                {mockVideos.map((vid) => (
                  <div 
                    key={vid.id}
                    onClick={() => setVideo(vid)}
                    className={`p-3 border rounded-lg cursor-pointer ${
                      video?.id === vid.id 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center">
                      <img 
                        src={vid.thumbnail} 
                        alt={vid.title} 
                        className="w-16 h-9 object-cover rounded"
                      />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900 truncate">{vid.title}</p>
                        <p className="text-xs text-gray-500">{vid.duration}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddEditSubtitlesPage;