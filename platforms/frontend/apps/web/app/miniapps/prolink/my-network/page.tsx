'use client';

import { useState, useEffect } from 'react';
import { User, Users, Search, Plus, Mail, Phone, MapPin, Briefcase, Building, Calendar, Link as LinkIcon, MoreHorizontal, X } from 'lucide-react';

// Mock data for connections
const mockConnections = [
  {
    id: '1',
    name: 'Alex Johnson',
    position: 'Senior Software Engineer',
    company: 'TechCorp',
    avatar: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=AJ',
    mutualConnections: 12,
    lastActive: '2 days ago',
    isOnline: true,
    isPending: false,
  },
  {
    id: '2',
    name: 'Sarah Williams',
    position: 'Product Manager',
    company: 'InnovateX',
    avatar: 'https://via.placeholder.com/60x60/ef4444/ffffff?text=SW',
    mutualConnections: 8,
    lastActive: '1 week ago',
    isOnline: false,
    isPending: false,
  },
  {
    id: '3',
    name: 'Michael Chen',
    position: 'UX Designer',
    company: 'CreativeStudio',
    avatar: 'https://via.placeholder.com/60x60/10b981/ffffff?text=MC',
    mutualConnections: 5,
    lastActive: 'Just now',
    isOnline: true,
    isPending: false,
  },
  {
    id: '4',
    name: 'Emma Thompson',
    position: 'Marketing Director',
    company: 'GrowthCo',
    avatar: 'https://via.placeholder.com/60x60/8b5cf6/ffffff?text=ET',
    mutualConnections: 3,
    lastActive: '3 days ago',
    isOnline: false,
    isPending: false,
  },
  {
    id: '5',
    name: 'James Wilson',
    position: 'Data Scientist',
    company: 'DataInsights',
    avatar: 'https://via.placeholder.com/60x60/f97316/ffffff?text=JW',
    mutualConnections: 15,
    lastActive: '5 hours ago',
    isOnline: true,
    isPending: false,
  },
  {
    id: '6',
    name: 'Olivia Davis',
    position: 'HR Manager',
    company: 'PeopleFirst',
    avatar: 'https://via.placeholder.com/60x60/06b6d4/ffffff?text=OD',
    mutualConnections: 7,
    lastActive: '1 day ago',
    isOnline: false,
    isPending: false,
  },
];

// Mock data for pending connections
const mockPendingConnections = [
  {
    id: '7',
    name: 'Robert Brown',
    position: 'Software Architect',
    company: 'CodeCraft',
    avatar: 'https://via.placeholder.com/60x60/84cc16/ffffff?text=RB',
    mutualConnections: 4,
    lastActive: '3 days ago',
    isOnline: false,
    isPending: true,
    sentRequest: false,
  },
  {
    id: '8',
    name: 'Sophia Miller',
    position: 'DevOps Engineer',
    company: 'CloudTech',
    avatar: 'https://via.placeholder.com/60x60/f43f5e/ffffff?text=SM',
    mutualConnections: 9,
    lastActive: '1 day ago',
    isOnline: false,
    isPending: true,
    sentRequest: true,
  },
];

const ProLinkMyNetworkPage = () => {
  const [connections, setConnections] = useState(mockConnections);
  const [pendingConnections, setPendingConnections] = useState(mockPendingConnections);
  const [activeTab, setActiveTab] = useState<'connections' | 'pending' | 'suggestions'>('connections');
  const [searchQuery, setSearchQuery] = useState('');

  const handleRemoveConnection = (id: string) => {
    setConnections(connections.filter(conn => conn.id !== id));
  };

  const handleAcceptConnection = (id: string) => {
    const connection = pendingConnections.find(conn => conn.id === id);
    if (connection) {
      setConnections([...connections, {
        id: connection.id,
        name: connection.name,
        position: connection.position,
        company: connection.company,
        avatar: connection.avatar,
        mutualConnections: connection.mutualConnections,
        lastActive: 'Just now',
        isOnline: false,
        isPending: false,
      }]);
      setPendingConnections(pendingConnections.filter(conn => conn.id !== id));
    }
  };

  const handleIgnoreConnection = (id: string) => {
    setPendingConnections(pendingConnections.filter(conn => conn.id !== id));
  };

  const handleSendMessage = (id: string) => {
    // In a real app, this would open a message modal
    alert(`Sending message to ${connections.find(conn => conn.id === id)?.name}`);
  };

  const filteredConnections = connections.filter(conn => 
    conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conn.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conn.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPendingConnections = pendingConnections.filter(conn => 
    conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conn.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conn.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="px-4 py-3">
            <h1 className="text-2xl font-bold text-gray-900">My Network</h1>
            <p className="text-gray-600">Manage your professional connections</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white border-b border-gray-200">
          <div className="px-4 flex space-x-8">
            <button
              onClick={() => setActiveTab('connections')}
              className={`py-3 px-1 font-medium text-sm ${
                activeTab === 'connections'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Connections ({connections.length})
            </button>
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-3 px-1 font-medium text-sm ${
                activeTab === 'pending'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Pending ({pendingConnections.length})
            </button>
            <button
              onClick={() => setActiveTab('suggestions')}
              className={`py-3 px-1 font-medium text-sm ${
                activeTab === 'suggestions'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Suggestions
            </button>
          </div>
        </div>

        <div className="p-4">
          <div className="flex justify-between items-center mb-6">
            <div className="relative w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search connections..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full flex items-center">
              <Plus className="h-4 w-4 mr-1" />
              Add Connection
            </button>
          </div>

          {/* Tab Content */}
          {activeTab === 'connections' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredConnections.map((connection) => (
                  <div key={connection.id} className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                      <div className="relative">
                        <img
                          src={connection.avatar}
                          alt={connection.name}
                          className="w-16 h-16 rounded-full"
                        />
                        {connection.isOnline && (
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div className="ml-4 flex-1">
                        <h3 className="font-bold text-gray-900">{connection.name}</h3>
                        <p className="text-sm text-gray-600">{connection.position}</p>
                        <p className="text-xs text-gray-500">{connection.company}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Users className="h-3 w-3 mr-1" />
                          <span>{connection.mutualConnections} mutual connections</span>
                        </div>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <ClockIcon className="h-3 w-3 mr-1" />
                          <span>Active {connection.lastActive}</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex space-x-2">
                      <button
                        onClick={() => handleSendMessage(connection.id)}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 py-2 rounded-full text-sm font-medium"
                      >
                        Message
                      </button>
                      <button
                        onClick={() => handleRemoveConnection(connection.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 py-2 rounded-full text-sm font-medium"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              {filteredConnections.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No connections found</h3>
                  <p className="text-gray-500">Try adjusting your search query</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pending' && (
            <div>
              <div className="space-y-4">
                {filteredPendingConnections.map((connection) => (
                  <div key={connection.id} className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                      <img
                        src={connection.avatar}
                        alt={connection.name}
                        className="w-16 h-16 rounded-full"
                      />
                      <div className="ml-4 flex-1">
                        <h3 className="font-bold text-gray-900">{connection.name}</h3>
                        <p className="text-sm text-gray-600">{connection.position}</p>
                        <p className="text-xs text-gray-500">{connection.company}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Users className="h-3 w-3 mr-1" />
                          <span>{connection.mutualConnections} mutual connections</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {connection.sentRequest ? (
                          <button className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
                            Sent
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleAcceptConnection(connection.id)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full text-sm font-medium"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleIgnoreConnection(connection.id)}
                              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded-full text-sm font-medium"
                            >
                              Ignore
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {filteredPendingConnections.length === 0 && (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-1">No pending connections</h3>
                  <p className="text-gray-500">You have no pending connection requests</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'suggestions' && (
            <div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { id: '9', name: 'Daniel Garcia', position: 'Frontend Developer', company: 'WebSolutions', avatar: 'https://via.placeholder.com/60x60/ec4899/ffffff?text=DG', mutualConnections: 6 },
                  { id: '10', name: 'Lisa Anderson', position: 'Project Manager', company: 'AgileWorks', avatar: 'https://via.placeholder.com/60x60/14b8a6/ffffff?text=LA', mutualConnections: 4 },
                  { id: '11', name: 'Thomas Moore', position: 'Backend Engineer', company: 'ServerStack', avatar: 'https://via.placeholder.com/60x60/f97316/ffffff?text=TM', mutualConnections: 9 },
                ].map((suggestion) => (
                  <div key={suggestion.id} className="bg-white rounded-lg shadow p-4">
                    <div className="flex items-center">
                      <img
                        src={suggestion.avatar}
                        alt={suggestion.name}
                        className="w-16 h-16 rounded-full"
                      />
                      <div className="ml-4 flex-1">
                        <h3 className="font-bold text-gray-900">{suggestion.name}</h3>
                        <p className="text-sm text-gray-600">{suggestion.position}</p>
                        <p className="text-xs text-gray-500">{suggestion.company}</p>
                        <div className="flex items-center text-xs text-gray-500 mt-1">
                          <Users className="h-3 w-3 mr-1" />
                          <span>{suggestion.mutualConnections} mutual connections</span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-full text-sm font-medium">
                        Connect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import { ClockIcon } from 'lucide-react';
export default ProLinkMyNetworkPage;