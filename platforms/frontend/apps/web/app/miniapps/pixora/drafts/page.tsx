'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, Image as ImageIcon, Film, Trash2, Edit3, Share2, Grid3X3, Clock } from 'lucide-react';

interface Draft {
  id: string;
  type: 'image' | 'video' | 'carousel';
  thumbnail: string;
  title: string;
  createdAt: string;
  lastEdited: string;
}

const mockDrafts: Draft[] = [
  { id: '1', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', title: 'Beach sunset', createdAt: '2023-05-15', lastEdited: '2023-05-16' },
  { id: '2', type: 'video', thumbnail: 'https://via.placeholder.com/300x300', title: 'Cooking tutorial', createdAt: '2023-05-14', lastEdited: '2023-05-14' },
  { id: '3', type: 'carousel', thumbnail: 'https://via.placeholder.com/300x300', title: 'Travel photos', createdAt: '2023-05-10', lastEdited: '2023-05-12' },
  { id: '4', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', title: 'Portrait session', createdAt: '2023-05-08', lastEdited: '2023-05-09' },
  { id: '5', type: 'video', thumbnail: 'https://via.placeholder.com/300x300', title: 'Workout routine', createdAt: '2023-05-05', lastEdited: '2023-05-06' },
  { id: '6', type: 'image', thumbnail: 'https://via.placeholder.com/300x300', title: 'Food styling', createdAt: '2023-05-01', lastEdited: '2023-05-03' },
];

export default function PixoraDraftsPage() {
  const [drafts, setDrafts] = useState<Draft[]>(mockDrafts);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedDraft, setSelectedDraft] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const handleDeleteDraft = (id: string) => {
    setDrafts(drafts.filter(draft => draft.id !== id));
    if (selectedDraft === id) {
      setSelectedDraft(null);
    }
  };

  const handleEditDraft = (id: string) => {
    console.log(`Editing draft: ${id}`);
    // In a real app, this would navigate to the edit page for the selected draft
  };

  const handleShareDraft = (id: string) => {
    console.log(`Sharing draft: ${id}`);
    // In a real app, this would open sharing options for the selected draft
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <X className="h-6 w-6" />
          </button>
          
          <div className="flex items-center space-x-2">
            <Instagram className="h-8 w-8 text-pink-600" />
            <span className="text-xl font-bold">Pixora</span>
          </div>
          
          <div className="flex items-center space-x-4">
            <button 
              className={`p-2 rounded-full hover:bg-gray-100 ${viewMode === 'grid' ? 'text-blue-500' : 'text-gray-500'}`}
              onClick={() => setViewMode('grid')}
            >
              <Grid3X3 className="h-6 w-6" />
            </button>
            <button 
              className={`p-2 rounded-full hover:bg-gray-100 ${viewMode === 'list' ? 'text-blue-500' : 'text-gray-500'}`}
              onClick={() => setViewMode('list')}
            >
              <div className="flex flex-col space-y-1">
                <div className="w-4 h-0.5 bg-current"></div>
                <div className="w-4 h-0.5 bg-current"></div>
                <div className="w-2.5 h-0.5 bg-current"></div>
              </div>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Page Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <h1 className="text-xl font-semibold">Drafts</h1>
          <p className="text-gray-500 text-sm">Continue editing your saved drafts</p>
        </div>

        {/* Drafts Content */}
        <div className="p-4">
          {drafts.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16 mx-auto mb-4" />
              <h3 className="text-lg font-medium">No drafts</h3>
              <p className="text-gray-500 mt-1">Drafts you save will appear here</p>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-3 gap-1">
              {drafts.map((draft) => (
                <div 
                  key={draft.id} 
                  className="relative group"
                  onClick={() => setSelectedDraft(draft.id)}
                >
                  <div className="aspect-square bg-gray-200 relative">
                    <img 
                      src={draft.thumbnail} 
                      alt={draft.title} 
                      className="w-full h-full object-cover"
                    />
                    {draft.type === 'video' && (
                      <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded-full p-1">
                        <Film className="h-3 w-3 text-white" />
                      </div>
                    )}
                    {draft.type === 'carousel' && (
                      <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded px-1">
                        <span className="text-xs text-white">3+</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-2">
                      <button 
                        className="bg-white rounded-full p-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditDraft(draft.id);
                        }}
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button 
                        className="bg-white rounded-full p-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShareDraft(draft.id);
                        }}
                      >
                        <Share2 className="h-4 w-4" />
                      </button>
                      <button 
                        className="bg-white rounded-full p-2"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteDraft(draft.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {drafts.map((draft) => (
                <div 
                  key={draft.id} 
                  className="bg-white rounded-lg border border-gray-200 p-3 flex items-center"
                >
                  <div className="relative mr-3">
                    <img 
                      src={draft.thumbnail} 
                      alt={draft.title} 
                      className="w-16 h-16 object-cover rounded"
                    />
                    {draft.type === 'video' && (
                      <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded-full p-0.5">
                        <Film className="h-3 w-3 text-white" />
                      </div>
                    )}
                    {draft.type === 'carousel' && (
                      <div className="absolute top-1 right-1 bg-black bg-opacity-50 rounded px-0.5">
                        <span className="text-xs text-white">3+</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{draft.title}</h3>
                    <div className="flex items-center text-xs text-gray-500 mt-1">
                      <Clock className="h-3 w-3 mr-1" />
                      <span>Edited {draft.lastEdited}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      className="p-2 rounded-full hover:bg-gray-100"
                      onClick={() => handleEditDraft(draft.id)}
                    >
                      <Edit3 className="h-5 w-5" />
                    </button>
                    <button 
                      className="p-2 rounded-full hover:bg-gray-100"
                      onClick={() => handleShareDraft(draft.id)}
                    >
                      <Share2 className="h-5 w-5" />
                    </button>
                    <button 
                      className="p-2 rounded-full hover:bg-gray-100"
                      onClick={() => handleDeleteDraft(draft.id)}
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200">
        <div className="flex justify-around items-center py-2">
          <button 
            className={`p-3 ${activeTab === 'home' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'search' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('search')}
          >
            <Compass className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'create' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('create')}
          >
            <Plus className="h-6 w-6" />
          </button>
          <button 
            className={`p-3 ${activeTab === 'reels' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('reels')}
          >
            <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.39 10.74V4.37a2.73 2.73 0 0 0-2.73-2.73H5.34a2.73 2.73 0 0 0-2.73 2.73v11a2.73 2.73 0 0 0 2.73 2.73h11.32a2.73 2.73 0 0 0 2.73-2.73v-6.37h-4.45a1 1 0 0 1-1-1v-4.46a1 1 0 0 1 1-1h4.45zM6 14.82l3.78-2.63L6 9.56v5.26zm11.32-2.63L13.56 15 17.32 17.63V9.56z" />
            </svg>
          </button>
          <button 
            className={`p-3 ${activeTab === 'profile' ? 'text-black' : 'text-gray-500'}`}
            onClick={() => setActiveTab('profile')}
          >
            <User className="h-6 w-6" />
          </button>
        </div>
      </nav>
    </div>
  );
}