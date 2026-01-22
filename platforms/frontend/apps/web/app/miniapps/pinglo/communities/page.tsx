'use client';

import { Users, Search, Plus, MoreVertical, MessageCircle, Phone, Video } from 'lucide-react';
import { useState } from 'react';

interface Community {
  id: string;
  name: string;
  description: string;
  members: number;
  unread: number;
  avatar: string;
}

const Communities = () => {
  const [communities, setCommunities] = useState<Community[]>([
    {
      id: '1',
      name: 'Tech Enthusiasts',
      description: 'For technology lovers and developers',
      members: 1245,
      unread: 3,
      avatar: 'TE'
    },
    {
      id: '2',
      name: 'Book Lovers',
      description: 'Book recommendations and discussions',
      members: 876,
      unread: 0,
      avatar: 'BL'
    },
    {
      id: '3',
      name: 'Travel Adventures',
      description: 'Share your travel experiences',
      members: 2341,
      unread: 7,
      avatar: 'TA'
    },
    {
      id: '4',
      name: 'Food Recipes',
      description: 'Share your favorite recipes',
      members: 3421,
      unread: 12,
      avatar: 'FR'
    },
    {
      id: '5',
      name: 'Fitness & Health',
      description: 'Stay fit and healthy together',
      members: 1876,
      unread: 0,
      avatar: 'FH'
    },
    {
      id: '6',
      name: 'Photography Club',
      description: 'For photography enthusiasts',
      members: 987,
      unread: 2,
      avatar: 'PC'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  const filteredCommunities = communities.filter(community => 
    community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    community.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Communities</h1>
        <div className="flex space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Plus className="w-5 h-5 text-gray-600" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <div className="p-4 bg-white">
        <div className="relative">
          <input
            type="text"
            placeholder="Search communities"
            className="w-full p-3 pl-10 rounded-lg bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Communities List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y">
          {filteredCommunities.map((community) => (
            <div key={community.id} className="p-4 flex items-center space-x-4 hover:bg-gray-50 cursor-pointer">
              <div className="w-14 h-14 rounded-full bg-purple-500 flex items-center justify-center text-white font-semibold">
                {community.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                  <h2 className="font-semibold truncate">{community.name}</h2>
                  {community.unread > 0 && (
                    <span className="bg-blue-500 text-white text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                      {community.unread}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">{community.description}</p>
                <p className="text-xs text-gray-400 mt-1">{community.members} members</p>
              </div>
            </div>
          ))}
        </div>

        {/* Join Communities Section */}
        <div className="mt-8 px-4">
          <h2 className="text-lg font-semibold mb-4">Discover Communities</h2>
          <div className="space-y-4">
            {[
              { id: '7', name: 'Art & Design', members: 5432, avatar: 'AD' },
              { id: '8', name: 'Music Lovers', members: 4321, avatar: 'ML' },
              { id: '9', name: 'Gaming Zone', members: 6789, avatar: 'GZ' }
            ].map((community) => (
              <div key={community.id} className="p-4 bg-white rounded-lg flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                  {community.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium">{community.name}</h3>
                  <p className="text-sm text-gray-500">{community.members} members</p>
                </div>
                <button className="bg-blue-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-600">
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-blue-500">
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

export default Communities;