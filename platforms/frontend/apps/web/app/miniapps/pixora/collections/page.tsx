'use client';

import { useState } from 'react';
import { Heart, MessageCircle, Send, Bookmark, MoreHorizontal, Plus, Search, User, Home, Compass, Instagram, Settings, X, Grid3X3, Bookmark as BookmarkIcon, Folder, Edit3, Trash2 } from 'lucide-react';

interface Collection {
  id: string;
  name: string;
  coverImage: string;
  postCount: number;
}

interface SavedPost {
  id: string;
  image: string;
  savedAt: string;
  collectionId?: string;
}

const mockCollections: Collection[] = [
  { id: '1', name: 'Travel Destinations', coverImage: 'https://via.placeholder.com/200x200', postCount: 24 },
  { id: '2', name: 'Food & Recipes', coverImage: 'https://via.placeholder.com/200x200', postCount: 18 },
  { id: '3', name: 'Fashion Inspiration', coverImage: 'https://via.placeholder.com/200x200', postCount: 32 },
  { id: '4', name: 'Home Decor Ideas', coverImage: 'https://via.placeholder.com/200x200', postCount: 15 },
];

const mockSavedPosts: SavedPost[] = [
  { id: '1', image: 'https://via.placeholder.com/300x300', savedAt: '2 days ago', collectionId: '1' },
  { id: '2', image: 'https://via.placeholder.com/300x300', savedAt: '1 week ago', collectionId: '2' },
  { id: '3', image: 'https://via.placeholder.com/300x300', savedAt: '3 days ago', collectionId: '1' },
  { id: '4', image: 'https://via.placeholder.com/300x300', savedAt: '5 days ago' },
  { id: '5', image: 'https://via.placeholder.com/300x300', savedAt: '1 day ago', collectionId: '3' },
  { id: '6', image: 'https://via.placeholder.com/300x300', savedAt: '2 weeks ago' },
  { id: '7', image: 'https://via.placeholder.com/300x300', savedAt: '4 days ago', collectionId: '2' },
  { id: '8', image: 'https://via.placeholder.com/300x300', savedAt: '1 week ago', collectionId: '4' },
];

export default function PixoraSaveCollectionsPage() {
  const [collections] = useState<Collection[]>(mockCollections);
  const [savedPosts] = useState<SavedPost[]>(mockSavedPosts);
  const [activeTab, setActiveTab] = useState('collections');
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [showCreateCollection, setShowCreateCollection] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');

  const filteredPosts = selectedCollection 
    ? savedPosts.filter(post => post.collectionId === selectedCollection)
    : savedPosts;

  const handleCreateCollection = () => {
    if (newCollectionName.trim() === '') return;
    
    // In a real app, this would create a new collection
    console.log('Creating collection:', newCollectionName);
    setNewCollectionName('');
    setShowCreateCollection(false);
  };

  const handleSaveToCollection = (postId: string, collectionId: string) => {
    // In a real app, this would save the post to the specified collection
    console.log(`Saving post ${postId} to collection ${collectionId}`);
  };

  const handleRemoveFromCollection = (postId: string) => {
    // In a real app, this would remove the post from its collection
    console.log(`Removing post ${postId} from collection`);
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
            <button className="p-2 rounded-full hover:bg-gray-100">
              <MoreHorizontal className="h-6 w-6" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto">
        {/* Tab Navigation */}
        <div className="bg-white border-b border-gray-200">
          <div className="flex">
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                activeTab === 'collections'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-500'
              }`}
              onClick={() => {
                setActiveTab('collections');
                setSelectedCollection(null);
              }}
            >
              <Folder className="h-5 w-5 mr-2" />
              Collections
            </button>
            <button
              className={`flex-1 py-4 flex items-center justify-center font-semibold ${
                activeTab === 'saved'
                  ? 'text-black border-b-2 border-black'
                  : 'text-gray-500'
              }`}
              onClick={() => {
                setActiveTab('saved');
                setSelectedCollection(null);
              }}
            >
              <BookmarkIcon className="h-5 w-5 mr-2" />
              Saved
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div>
          {activeTab === 'collections' && (
            <div>
              {/* Create Collection Button */}
              <div className="p-4 bg-white border-b border-gray-200">
                <button 
                  className="w-full flex items-center justify-center py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                  onClick={() => setShowCreateCollection(true)}
                >
                  <Plus className="h-5 w-5 mr-2" />
                  <span>Create New Collection</span>
                </button>
              </div>

              {/* Collections List */}
              <div className="p-4">
                <h2 className="font-semibold mb-4">Your Collections</h2>
                <div className="grid grid-cols-2 gap-4">
                  {collections.map((collection) => (
                    <div 
                      key={collection.id}
                      className="bg-white rounded-lg border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => {
                        setSelectedCollection(collection.id);
                        setActiveTab('saved');
                      }}
                    >
                      <div className="relative">
                        <img 
                          src={collection.coverImage} 
                          alt={collection.name} 
                          className="w-full h-32 object-cover"
                        />
                        <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white p-2">
                          <h3 className="font-semibold text-sm">{collection.name}</h3>
                          <p className="text-xs">{collection.postCount} posts</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'saved' && (
            <div>
              {/* Collection Header */}
              {selectedCollection && (
                <div className="bg-white border-b border-gray-200 p-4 flex justify-between items-center">
                  <div>
                    <h2 className="font-semibold">
                      {collections.find(c => c.id === selectedCollection)?.name}
                    </h2>
                    <p className="text-sm text-gray-500">
                      {filteredPosts.length} saved posts
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <button className="p-2 rounded-full hover:bg-gray-100">
                      <Edit3 className="h-5 w-5" />
                    </button>
                    <button className="p-2 rounded-full hover:bg-gray-100">
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Saved Posts Grid */}
              <div className="p-4">
                <div className="grid grid-cols-3 gap-1">
                  {filteredPosts.map((post) => (
                    <div key={post.id} className="relative group">
                      <img 
                        src={post.image} 
                        alt={`Saved post ${post.id}`} 
                        className="w-full aspect-square object-cover"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-opacity flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="flex space-x-2">
                          <button className="bg-white rounded-full p-2">
                            <Send className="h-4 w-4" />
                          </button>
                          <button 
                            className="bg-white rounded-full p-2"
                            onClick={() => handleRemoveFromCollection(post.id)}
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <div className="absolute top-2 right-2">
                        <button className="bg-white rounded-full p-1">
                          <BookmarkIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Create Collection Modal */}
      {showCreateCollection && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Create New Collection</h2>
                <button 
                  onClick={() => setShowCreateCollection(false)}
                  className="p-2 rounded-full hover:bg-gray-100"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <input
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="Collection name"
                className="w-full border border-gray-300 rounded-lg px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              <div className="flex justify-end space-x-3">
                <button 
                  onClick={() => setShowCreateCollection(false)}
                  className="px-4 py-2 rounded-lg font-semibold border border-gray-300"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleCreateCollection}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg font-semibold"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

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