'use client';

import { Search, MoreVertical, Image, File, Link, Download, Eye, MessageCircle, Users, Phone } from 'lucide-react';
import { useState } from 'react';

interface MediaItem {
  id: string;
  type: 'image' | 'video' | 'document' | 'link';
  name: string;
  sender: string;
  time: string;
  size?: string;
  url?: string;
  thumbnail?: string;
}

const MediaLinksDocsViewer = () => {
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([
    {
      id: '1',
      type: 'image',
      name: 'sunset.jpg',
      sender: 'Sarah Johnson',
      time: '10:30 AM',
      size: '2.4 MB',
      thumbnail: 'https://placehold.co/200x200/orange/white?text=IMG'
    },
    {
      id: '2',
      type: 'document',
      name: 'project_report.pdf',
      sender: 'Alex Chen',
      time: '9:45 AM',
      size: '1.8 MB'
    },
    {
      id: '3',
      type: 'link',
      name: 'React Official Website',
      sender: 'Mike Williams',
      time: 'Yesterday',
      url: 'https://reactjs.org'
    },
    {
      id: '4',
      type: 'image',
      name: 'vacation_photo.png',
      sender: 'Emma Davis',
      time: 'Yesterday',
      size: '3.2 MB',
      thumbnail: 'https://placehold.co/200x200/blue/white?text=IMG'
    },
    {
      id: '5',
      type: 'document',
      name: 'meeting_notes.docx',
      sender: 'David Miller',
      time: 'Jan 1',
      size: '0.5 MB'
    },
    {
      id: '6',
      type: 'link',
      name: 'GitHub Repository',
      sender: 'Lisa Anderson',
      time: 'Jan 1',
      url: 'https://github.com/example'
    },
    {
      id: '7',
      type: 'image',
      name: 'design_mockup.jpg',
      sender: 'James Wilson',
      time: 'Dec 31',
      size: '4.1 MB',
      thumbnail: 'https://placehold.co/200x200/green/white?text=IMG'
    },
    {
      id: '8',
      type: 'document',
      name: 'contract.pdf',
      sender: 'Olivia Brown',
      time: 'Dec 30',
      size: '2.7 MB'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'images' | 'documents' | 'links'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = mediaItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          item.sender.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'images') return matchesSearch && item.type === 'image';
    if (activeTab === 'documents') return matchesSearch && item.type === 'document';
    if (activeTab === 'links') return matchesSearch && item.type === 'link';
    return matchesSearch;
  });

  const getIcon = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return <Image className="w-5 h-5" />;
      case 'document': return <File className="w-5 h-5" />;
      case 'link': return <Link className="w-5 h-5" />;
      default: return <File className="w-5 h-5" />;
    }
  };

  const getColor = (type: MediaItem['type']) => {
    switch (type) {
      case 'image': return 'bg-orange-100 text-orange-600';
      case 'document': return 'bg-blue-100 text-blue-600';
      case 'link': return 'bg-purple-100 text-purple-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Media, Links & Docs</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search media"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white border-b">
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'all' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('all')}
        >
          All
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'images' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('images')}
        >
          Images
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'documents' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('documents')}
        >
          Documents
        </button>
        <button 
          className={`flex-1 py-4 text-center font-medium ${
            activeTab === 'links' ? 'border-b-2 border-blue-500 text-blue-500' : 'text-gray-500'
          }`}
          onClick={() => setActiveTab('links')}
        >
          Links
        </button>
      </div>

      {/* Media Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="grid grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <div 
              key={item.id} 
              className="bg-white rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
            >
              <div className="aspect-square bg-gray-100 flex items-center justify-center">
                {item.type === 'image' ? (
                  <img 
                    src={item.thumbnail} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className={`${getColor(item.type)} w-full h-full flex flex-col items-center justify-center p-4`}>
                    {getIcon(item.type)}
                    <p className="text-xs mt-2 text-center truncate w-full">{item.name}</p>
                  </div>
                )}
              </div>
              <div className="p-3">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-gray-500">{item.sender}</span>
                  <span className="text-xs text-gray-500">{item.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <File className="w-12 h-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No media found</h3>
            <p className="text-gray-500 max-w-md">
              {activeTab === 'all' 
                ? 'No media, documents, or links shared in this chat yet.' 
                : `No ${activeTab} shared in this chat yet.`}
            </p>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Users className="w-6 h-6" />
          <span className="text-xs mt-1">Communities</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default MediaLinksDocsViewer;