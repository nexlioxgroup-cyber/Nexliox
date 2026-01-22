'use client';

import React, { useState } from 'react';
import { Calendar, Users, MapPin, Clock, Plus, Edit, Trash2, Eye, TrendingUp, BarChart3, CheckCircle, AlertCircle, UserPlus, MessageCircle } from 'lucide-react';

// Mock data for live events
const mockEvents = [
  {
    id: 1,
    title: 'Tech Leaders Networking Meetup',
    type: 'networking',
    date: '2024-01-20',
    time: '18:00',
    location: 'Virtual',
    attendees: 142,
    maxAttendees: 200,
    status: 'active',
    description: 'Connect with fellow tech leaders and discuss industry trends.',
    organizer: 'u/tech_leadership'
  },
  {
    id: 2,
    title: 'Career Fair: Engineering Roles',
    type: 'career',
    date: '2024-01-25',
    time: '10:00',
    location: 'San Francisco, CA',
    attendees: 89,
    maxAttendees: 150,
    status: 'active',
    description: 'Meet top companies hiring for engineering positions.',
    organizer: 'u/career_services'
  },
  {
    id: 3,
    title: 'Webinar: AI in Professional Settings',
    type: 'webinar',
    date: '2024-02-02',
    time: '15:00',
    location: 'Virtual',
    attendees: 324,
    maxAttendees: 500,
    status: 'scheduled',
    description: 'Learn how AI is transforming professional workflows.',
    organizer: 'u/ai_professionals'
  },
  {
    id: 4,
    title: 'Industry Panel: Future of Work',
    type: 'panel',
    date: '2024-01-15',
    time: '14:00',
    location: 'New York, NY',
    attendees: 210,
    maxAttendees: 250,
    status: 'completed',
    description: 'Panel discussion on remote work, automation, and career growth.',
    organizer: 'u/future_work'
  }
];

const LiveEventsDashboardPage = () => {
  const [events, setEvents] = useState(mockEvents);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const handleDelete = (id: number) => {
    setEvents(events.filter(event => event.id !== id));
  };

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'networking': return 'bg-blue-100 text-blue-800';
      case 'career': return 'bg-green-100 text-green-800';
      case 'webinar': return 'bg-purple-100 text-purple-800';
      case 'panel': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const renderUpcomingEvents = () => (
    <div className="space-y-4">
      {events
        .filter(event => event.status !== 'completed')
        .map((event) => (
          <div key={event.id} className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(event.type)}`}>
                      {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-600 mt-2">{event.description}</p>
                
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(event.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    {event.time}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {event.location}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    {event.attendees}/{event.maxAttendees}
                  </div>
                </div>
              </div>
              
              <div className="ml-4 flex flex-col space-y-2">
                <button className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded">
                  <Edit className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleDelete(event.id)}
                  className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );

  const renderCompletedEvents = () => (
    <div className="space-y-4">
      {events
        .filter(event => event.status === 'completed')
        .map((event) => (
          <div key={event.id} className="bg-white rounded-lg border border-gray-200 p-6 opacity-75">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">{event.title}</h3>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(event.type)}`}>
                      {event.type.charAt(0).toUpperCase() + event.type.slice(1)}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                      {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                    </span>
                  </div>
                </div>
                
                <p className="text-gray-600 mt-2">{event.description}</p>
                
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="h-4 w-4 mr-2" />
                    {new Date(event.date).toLocaleDateString()}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Clock className="h-4 w-4 mr-2" />
                    {event.time}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    {event.location}
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    {event.attendees} attended
                  </div>
                </div>
              </div>
              
              <div className="ml-4 flex flex-col space-y-2">
                <button className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded">
                  <Eye className="h-4 w-4" />
                </button>
                <button className="p-2 text-gray-400 cursor-not-allowed" disabled>
                  <Edit className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
    </div>
  );

  const renderAnalytics = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
              <Calendar className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Events</p>
              <p className="text-2xl font-bold text-gray-900">{events.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-green-100 text-green-600">
              <UserPlus className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Attendees</p>
              <p className="text-2xl font-bold text-gray-900">
                {events.reduce((sum, event) => sum + event.attendees, 0)}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Attendance</p>
              <p className="text-2xl font-bold text-gray-900">
                {events.length > 0 
                  ? Math.round(events.reduce((sum, event) => sum + event.attendees, 0) / events.length) 
                  : 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-yellow-100 text-yellow-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Completion Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {events.length > 0 
                  ? Math.round((events.filter(e => e.status === 'completed').length / events.length) * 100) 
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Attendance Trends</h3>
        <div className="h-64 flex items-end space-x-2 justify-center pt-8">
          {events.map((event, index) => (
            <div key={index} className="flex flex-col items-center">
              <div 
                className="w-12 bg-blue-500 rounded-t hover:bg-blue-600"
                style={{ height: `${(event.attendees / Math.max(...events.map(e => e.maxAttendees || 1))) * 200}px` }}
              ></div>
              <div className="text-xs mt-2 text-gray-600 truncate max-w-[60px]">{event.title.split(' ')[0]}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Event Types Distribution</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['networking', 'career', 'webinar', 'panel'].map((type) => {
            const count = events.filter(e => e.type === type).length;
            return (
              <div key={type} className="border border-gray-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{count}</div>
                <div className="text-sm text-gray-600 capitalize">{type}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderCreateForm = () => (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create New Event</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter event title"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
            <select className="w-full border border-gray-300 rounded-md px-3 py-2">
              <option value="networking">Networking</option>
              <option value="career">Career Fair</option>
              <option value="webinar">Webinar</option>
              <option value="panel">Panel Discussion</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Event Status</label>
            <select className="w-full border border-gray-300 rounded-md px-3 py-2">
              <option value="active">Active</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input
              type="date"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
            <input
              type="time"
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          <input
            type="text"
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter location (or 'Virtual')"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Max Attendees</label>
          <input
            type="number"
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Enter maximum number of attendees"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            rows={4}
            className="w-full border border-gray-300 rounded-md px-3 py-2"
            placeholder="Describe your event..."
          ></textarea>
        </div>
        <div className="flex justify-end space-x-3">
          <button 
            onClick={() => setShowCreateForm(false)}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md">
            Create Event
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-4 max-w-6xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center">
              <Calendar className="h-8 w-8 text-blue-500 mr-3" />
              Live Events Dashboard
            </h1>
            <p className="text-gray-600">Manage and track your professional networking events</p>
          </div>
          <button 
            onClick={() => setShowCreateForm(true)}
            className="flex items-center bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-md"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Event
          </button>
        </div>
      </div>

      {!showCreateForm ? (
        <>
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('upcoming')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'upcoming'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Upcoming Events
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'completed'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Completed Events
            </button>
            <button
              onClick={() => setActiveTab('analytics')}
              className={`px-4 py-2 rounded-t-lg text-sm font-medium ${
                activeTab === 'analytics'
                  ? 'bg-white border-t border-l border-r border-gray-200 text-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Analytics
            </button>
          </div>

          {activeTab === 'upcoming' && renderUpcomingEvents()}
          {activeTab === 'completed' && renderCompletedEvents()}
          {activeTab === 'analytics' && renderAnalytics()}
        </>
      ) : (
        renderCreateForm()
      )}
    </div>
  );
};

export default LiveEventsDashboardPage;