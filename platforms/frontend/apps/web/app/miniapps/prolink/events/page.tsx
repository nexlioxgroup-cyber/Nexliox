'use client';

import { useState } from 'react';
import { Calendar, MapPin, Users, Clock, Heart, Share, MoreHorizontal, Search, Filter, Plus, User, Briefcase, Building } from 'lucide-react';

const EventsPage = () => {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'saved'>('upcoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState('all');

  // Mock data for events
  const events = [
    {
      id: 'e1',
      title: 'Tech Innovation Summit 2024',
      organizer: 'TechCorp',
      date: '2024-06-15',
      time: '09:00 AM',
      location: 'San Francisco, CA',
      type: 'Virtual',
      attendees: 2500,
      description: 'Join industry leaders to discuss the latest in technology innovation and future trends.',
      category: 'Technology',
      isSaved: true,
      isOnline: true,
      coverImage: 'https://via.placeholder.com/600x300/3b82f6/ffffff?text=Event+Cover',
    },
    {
      id: 'e2',
      title: 'Product Management Conference',
      organizer: 'Product Guild',
      date: '2024-07-22',
      time: '10:00 AM',
      location: 'New York, NY',
      type: 'In-Person',
      attendees: 850,
      description: 'Learn from top product managers and discover best practices for building successful products.',
      category: 'Business',
      isSaved: false,
      isOnline: false,
      coverImage: 'https://via.placeholder.com/600x300/ef4444/ffffff?text=Event+Cover',
    },
    {
      id: 'e3',
      title: 'Data Science Workshop',
      organizer: 'Data Science Institute',
      date: '2024-08-05',
      time: '02:00 PM',
      location: 'Remote',
      type: 'Hybrid',
      attendees: 420,
      description: 'Hands-on workshop for data scientists to learn advanced techniques and tools.',
      category: 'Data & Analytics',
      isSaved: true,
      isOnline: true,
      coverImage: 'https://via.placeholder.com/600x300/10b981/ffffff?text=Event+Cover',
    },
    {
      id: 'e4',
      title: 'Marketing Innovation Expo',
      organizer: 'Marketing Pro Network',
      date: '2024-09-18',
      time: '09:30 AM',
      location: 'Chicago, IL',
      type: 'In-Person',
      attendees: 1200,
      description: 'Explore the latest marketing strategies and technologies that are reshaping the industry.',
      category: 'Marketing',
      isSaved: false,
      isOnline: false,
      coverImage: 'https://via.placeholder.com/600x300/8b5cf6/ffffff?text=Event+Cover',
    },
    {
      id: 'e5',
      title: 'UX Design Bootcamp',
      organizer: 'Design Masters',
      date: '2024-10-12',
      time: '11:00 AM',
      location: 'Remote',
      type: 'Virtual',
      attendees: 680,
      description: 'Intensive bootcamp for UX designers to enhance their skills and portfolio.',
      category: 'Design',
      isSaved: true,
      isOnline: true,
      coverImage: 'https://via.placeholder.com/600x300/f97316/ffffff?text=Event+Cover',
    },
  ];

  const filteredEvents = events.filter(event => {
    const matchesSearch = 
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.organizer.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFilter = filter === 'all' || 
      (filter === 'virtual' && event.isOnline) || 
      (filter === 'in-person' && !event.isOnline) ||
      (filter === 'saved' && event.isSaved);
    
    return matchesSearch && matchesFilter;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const toggleSaveEvent = (id: string) => {
    // In a real app, this would update the event's saved status
    console.log(`Toggled save for event ${id}`);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Events</h1>
          <p className="text-gray-600">Discover and attend professional events in your field</p>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div className="relative w-full md:w-1/3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search events..."
              className="w-full bg-white text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-blue-500 border border-gray-300"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <div className="flex space-x-3">
            <div className="relative">
              <button className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-full text-sm">
                <Filter className="h-4 w-4 mr-2" />
                {filter === 'all' ? 'All Types' : filter.charAt(0).toUpperCase() + filter.slice(1)}
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10 hidden">
                <button 
                  onClick={() => setFilter('all')}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  All Types
                </button>
                <button 
                  onClick={() => setFilter('virtual')}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Virtual
                </button>
                <button 
                  onClick={() => setFilter('in-person')}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  In-Person
                </button>
                <button 
                  onClick={() => setFilter('saved')}
                  className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                >
                  Saved
                </button>
              </div>
            </div>
            <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 text-sm">
              <Plus className="h-4 w-4 mr-2" />
              Create Event
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-300 mb-6">
          <div className="flex space-x-8">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'upcoming'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Upcoming Events
            </button>
            <button
              onClick={() => setActiveTab('past')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'past'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Past Events
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-3 px-1 border-b-2 font-medium ${
                activeTab === 'saved'
                  ? 'border-gray-900 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Saved Events
            </button>
          </div>
        </div>

        {/* Events List */}
        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-1">No events found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery ? 'No events match your search.' : 'No events available in this category.'}
            </p>
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Browse All Events
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <img 
                  src={event.coverImage} 
                  alt={event.title} 
                  className="w-full h-40 object-cover"
                />
                <div className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-gray-900">{event.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{event.organizer}</p>
                    </div>
                    <button 
                      onClick={() => toggleSaveEvent(event.id)}
                      className={`p-1 rounded-full ${
                        event.isSaved ? 'text-blue-600' : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <Heart className={`h-5 w-5 ${event.isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>{formatDate(event.date)}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <span>{event.attendees.toLocaleString()} attendees</span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 mt-3 line-clamp-2">{event.description}</p>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between items-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {event.category}
                    </span>
                    <div className="flex space-x-2">
                      <button className="p-1.5 rounded-full hover:bg-gray-100">
                        <Share className="h-4 w-4 text-gray-600" />
                      </button>
                      <button className="p-1.5 rounded-full hover:bg-gray-100">
                        <MoreHorizontal className="h-4 w-4 text-gray-600" />
                      </button>
                    </div>
                  </div>
                  
                  <button className="w-full mt-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700">
                    {event.type === 'In-Person' ? 'Attend In-Person' : 'Join Online'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;