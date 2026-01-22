'use client';

import { useState } from 'react';
import { User, Users, Search, Filter, Briefcase, Building, MapPin, Heart, Share, MoreHorizontal, Mail, Phone, Link as LinkIcon } from 'lucide-react';

const PeopleDirectoryPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [connections, setConnections] = useState([
    { id: '1', name: 'Alex Johnson', position: 'Senior Software Engineer', company: 'TechCorp', location: 'San Francisco, CA', isContact: true, avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=AJ' },
    { id: '2', name: 'Sarah Williams', position: 'Product Manager', company: 'InnovateX', location: 'New York, NY', isContact: false, avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=SW' },
    { id: '3', name: 'Michael Chen', position: 'UX Designer', company: 'CreativeStudio', location: 'Remote', isContact: true, avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=MC' },
    { id: '4', name: 'Emma Thompson', position: 'Marketing Director', company: 'GrowthInc', location: 'Chicago, IL', isContact: false, avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=ET' },
    { id: '5', name: 'James Wilson', position: 'Data Scientist', company: 'DataCorp', location: 'Austin, TX', isContact: true, avatar: 'https://via.placeholder.com/40x40/f97316/ffffff?text=JW' },
    { id: '6', name: 'Olivia Davis', position: 'Sales Manager', company: 'SalesPro', location: 'Remote', isContact: false, avatar: 'https://via.placeholder.com/40x40/06b6d4/ffffff?text=OD' },
    { id: '7', name: 'Daniel Brown', position: 'CEO', company: 'StartupX', location: 'Seattle, WA', isContact: false, avatar: 'https://via.placeholder.com/40x40/8b5a2b/ffffff?text=DB' },
    { id: '8', name: 'Sophia Garcia', position: 'HR Director', company: 'PeopleFirst', location: 'Denver, CO', isContact: true, avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=SG' },
  ]);

  const toggleConnection = (id: string) => {
    setConnections(prev => 
      prev.map(person => 
        person.id === id ? { ...person, isContact: !person.isContact } : person
      )
    );
  };

  const filteredPeople = connections.filter(person => {
    const matchesSearch = 
      person.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || 
      (filter === 'connections' && person.isContact) ||
      (filter === 'not-connections' && !person.isContact);
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">People Directory</h1>
          <p className="text-gray-600">Find and connect with professionals in your network</p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="relative w-full md:w-1/3">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search people..."
                className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
            </div>
            <div className="flex space-x-3">
              <div className="relative">
                <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-full text-sm">
                  <Filter className="h-4 w-4 mr-2" />
                  {filter === 'all' ? 'All' : filter === 'connections' ? 'My Connections' : 'Not Connected'}
                </button>
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-white border border-gray-300 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="relevance">Sort by Relevance</option>
                  <option value="name">Sort by Name</option>
                  <option value="date">Sort by Date Joined</option>
                  <option value="location">Sort by Location</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4">
          <p className="text-gray-600">
            Showing {filteredPeople.length} of {connections.length} people
          </p>
        </div>

        {/* People List */}
        {filteredPeople.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No people found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery ? 'No people match your search.' : 'No people found in this category.'}
            </p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPeople.map((person) => (
              <div key={person.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-5">
                  <div className="flex items-center">
                    <img 
                      src={person.avatar} 
                      alt={person.name} 
                      className="w-16 h-16 rounded-full mr-4"
                    />
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900">{person.name}</h3>
                      <p className="text-sm text-gray-600">{person.position}</p>
                      <p className="text-xs text-gray-500">{person.company}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{person.location}</span>
                  </div>
                  
                  <div className="mt-6 flex space-x-2">
                    {person.isContact ? (
                      <button className="flex-1 py-2 bg-gray-100 text-gray-800 rounded font-medium hover:bg-gray-200">
                        Connected
                      </button>
                    ) : (
                      <button 
                        onClick={() => toggleConnection(person.id)}
                        className="flex-1 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700"
                      >
                        Connect
                      </button>
                    )}
                    <button className="p-2 bg-gray-100 rounded hover:bg-gray-200">
                      <Mail className="h-4 w-4 text-gray-600" />
                    </button>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between">
                    <button className="text-sm text-gray-600 hover:text-gray-800 flex items-center">
                      <Heart className="h-4 w-4 mr-1" />
                      <span>Save</span>
                    </button>
                    <button className="text-sm text-gray-600 hover:text-gray-800 flex items-center">
                      <Share className="h-4 w-4 mr-1" />
                      <span>Share</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        <div className="mt-8 flex justify-center">
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              1
            </button>
            <button className="px-4 py-2 bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50">
              2
            </button>
            <button className="px-4 py-2 bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50">
              3
            </button>
            <button className="px-4 py-2 bg-white text-gray-700 rounded border border-gray-300 hover:bg-gray-50">
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PeopleDirectoryPage;