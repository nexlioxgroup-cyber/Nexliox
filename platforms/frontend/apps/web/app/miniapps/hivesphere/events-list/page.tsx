'use client';

import React, { useState } from 'react';
import { Calendar, MapPin, Users, Clock, Search, Filter, Plus, Heart, Share2, MoreHorizontal } from 'lucide-react';

const HiveSphereEventsListPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  
  // Mock events data
  const events = [
    {
      id: 1,
      title: 'Tech Innovation Summit',
      description: 'Join us for a day of cutting-edge technology discussions and networking',
      date: '2023-12-15',
      time: '10:00 AM',
      location: 'San Francisco, CA',
      category: 'Technology',
      type: 'Conference',
      attendees: 245,
      maxAttendees: 300,
      isAttending: true,
      isFavorite: true,
      coverImage: 'https://via.placeholder.com/800x400/3b82f6/ffffff?text=Tech+Summit',
      organizer: 'Tech Community',
      organizerAvatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=TC',
    },
    {
      id: 2,
      title: 'Creative Writing Workshop',
      description: 'A workshop for aspiring writers to develop their craft',
      date: '2023-12-18',
      time: '2:00 PM',
      location: 'Online',
      category: 'Arts',
      type: 'Workshop',
      attendees: 89,
      maxAttendees: 100,
      isAttending: false,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x400/ef4444/ffffff?text=Writing+Workshop',
      organizer: 'Writers Guild',
      organizerAvatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=WG',
    },
    {
      id: 3,
      title: 'Fitness Challenge',
      description: 'Join our monthly fitness challenge to stay motivated',
      date: '2023-12-20',
      time: '6:00 AM',
      location: 'Central Park, NY',
      category: 'Health',
      type: 'Activity',
      attendees: 156,
      maxAttendees: 200,
      isAttending: true,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x400/10b981/ffffff?text=Fitness+Challenge',
      organizer: 'Fitness Community',
      organizerAvatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=FC',
    },
    {
      id: 4,
      title: 'Photography Exhibition',
      description: 'Showcasing the best photos from community members',
      date: '2023-12-22',
      time: '5:00 PM',
      location: 'Gallery 23, LA',
      category: 'Arts',
      type: 'Exhibition',
      attendees: 78,
      maxAttendees: 120,
      isAttending: false,
      isFavorite: true,
      coverImage: 'https://via.placeholder.com/800x400/f59e0b/ffffff?text=Photo+Exhibition',
      organizer: 'Photo Society',
      organizerAvatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=PS',
    },
    {
      id: 5,
      title: 'Gaming Tournament',
      description: 'Compete in the ultimate gaming tournament with prizes',
      date: '2023-12-25',
      time: '12:00 PM',
      location: 'Esports Arena, TX',
      category: 'Entertainment',
      type: 'Competition',
      attendees: 320,
      maxAttendees: 400,
      isAttending: false,
      isFavorite: false,
      coverImage: 'https://via.placeholder.com/800x400/8b5cf6/ffffff?text=Gaming+Tournament',
      organizer: 'Gaming Universe',
      organizerAvatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=GU',
    },
  ];

  const categories = ['all', 'Technology', 'Arts', 'Health', 'Entertainment', 'Lifestyle'];
  const types = ['all', 'Conference', 'Workshop', 'Activity', 'Exhibition', 'Competition'];

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          event.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || event.category === filterCategory;
    const matchesType = filterType === 'all' || event.type === filterType;
    return matchesSearch && matchesCategory && matchesType;
  });

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Events</h1>
            <p className="text-gray-600 mt-2">Discover and join events in your communities</p>
          </div>
          <button className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition">
            <Plus className="w-4 h-4" />
            <span>Create Event</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search events..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
              <select 
                className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                {types.map(type => (
                  <option key={type} value={type}>
                    {type === 'all' ? 'All Types' : type}
                  </option>
                ))}
              </select>
              <button className="flex items-center space-x-1 border border-gray-300 rounded-lg px-4 py-2 hover:bg-gray-50">
                <Filter className="w-4 h-4" />
                <span>More Filters</span>
              </button>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button 
                  className={`px-3 py-2 ${viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('list')}
                >
                  List
                </button>
                <button 
                  className={`px-3 py-2 ${viewMode === 'calendar' ? 'bg-blue-100 text-blue-700' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
                  onClick={() => setViewMode('calendar')}
                >
                  Calendar
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Events List */}
        <div className="space-y-6">
          {filteredEvents.map((event) => (
            <div key={event.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="md:flex">
                <div className="md:w-1/3">
                  <img 
                    src={event.coverImage} 
                    alt={event.title} 
                    className="w-full h-48 md:h-full object-cover"
                  />
                </div>
                <div className="p-6 md:w-2/3">
                  <div className="flex justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-xl font-bold text-gray-900">{event.title}</h3>
                        <button 
                          className={`p-1 ${event.isFavorite ? 'text-red-500' : 'text-gray-400 hover:text-red-500'}`}
                          onClick={() => {}}
                        >
                          <Heart className={`w-5 h-5 ${event.isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <p className="text-gray-600 mt-2">{event.description}</p>
                    </div>
                    <button className="p-1.5 rounded-full hover:bg-gray-100">
                      <MoreHorizontal className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                  
                  <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Calendar className="w-5 h-5" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Clock className="w-5 h-5" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <MapPin className="w-5 h-5" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-gray-600">
                      <Users className="w-5 h-5" />
                      <span>{event.attendees}/{event.maxAttendees} attending</span>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <img 
                        src={event.organizerAvatar} 
                        alt={event.organizer} 
                        className="w-8 h-8 rounded-full"
                      />
                      <span className="text-gray-700">by {event.organizer}</span>
                    </div>
                    
                    <div className="flex space-x-3">
                      <button className="flex items-center space-x-1 text-gray-600 hover:text-blue-600">
                        <Share2 className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                      <button 
                        className={`px-4 py-2 rounded-lg border ${
                          event.isAttending 
                            ? 'border-gray-300 bg-gray-100 text-gray-700' 
                            : 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                        onClick={() => {}}
                      >
                        {event.isAttending ? 'Attending' : 'Join Event'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HiveSphereEventsListPage;