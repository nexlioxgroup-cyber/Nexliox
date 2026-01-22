'use client';

import React, { useState } from 'react';
import { Calendar, MapPin, Users, Clock, Share2, Heart, MessageCircle, MoreHorizontal, User, Star, Ticket, CheckCircle, XCircle } from 'lucide-react';

const HiveSphereEventDetailPage = () => {
  const [isAttending, setIsAttending] = useState(true);
  const [isFavorite, setIsFavorite] = useState(true);
  const [activeTab, setActiveTab] = useState('details');
  
  // Mock event data
  const event = {
    id: 1,
    title: 'Tech Innovation Summit',
    description: 'Join us for a day of cutting-edge technology discussions and networking. This year\'s summit will feature industry leaders and emerging startups showcasing the latest innovations in AI, blockchain, and quantum computing.',
    date: '2023-12-15',
    time: '10:00 AM',
    endTime: '6:00 PM',
    location: 'San Francisco, CA',
    address: '123 Tech Street, San Francisco, CA 94103',
    category: 'Technology',
    type: 'Conference',
    attendees: 245,
    maxAttendees: 300,
    isAttending: true,
    isFavorite: true,
    coverImage: 'https://via.placeholder.com/1200x400/3b82f6/ffffff?text=Tech+Summit',
    organizer: 'Tech Community',
    organizerAvatar: 'https://via.placeholder.com/60x60/3b82f6/ffffff?text=TC',
    organizerBio: 'The Tech Community brings together innovators, entrepreneurs, and tech enthusiasts from around the world.',
    registrationFee: 49.99,
    tags: ['Technology', 'Innovation', 'Networking', 'AI', 'Blockchain'],
    agenda: [
      { time: '10:00 AM', title: 'Registration & Welcome Coffee' },
      { time: '10:30 AM', title: 'Keynote: The Future of AI' },
      { time: '11:30 AM', title: 'Panel: Blockchain Applications' },
      { time: '1:00 PM', title: 'Lunch & Networking' },
      { time: '2:00 PM', title: 'Workshop: Quantum Computing Basics' },
      { time: '3:30 PM', title: 'Startup Pitch Competition' },
      { time: '5:00 PM', title: 'Closing Remarks & Awards' },
    ]
  };

  // Mock attendees data
  const attendees = [
    { id: 1, name: 'Alex Johnson', avatar: 'https://via.placeholder.com/40x40/ef4444/ffffff?text=AJ' },
    { id: 2, name: 'Sam Smith', avatar: 'https://via.placeholder.com/40x40/3b82f6/ffffff?text=SS' },
    { id: 3, name: 'Taylor Brown', avatar: 'https://via.placeholder.com/40x40/10b981/ffffff?text=TB' },
    { id: 4, name: 'Jordan Lee', avatar: 'https://via.placeholder.com/40x40/f59e0b/ffffff?text=JL' },
    { id: 5, name: 'Casey Davis', avatar: 'https://via.placeholder.com/40x40/8b5cf6/ffffff?text=CD' },
    { id: 6, name: 'Morgan Wilson', avatar: 'https://via.placeholder.com/40x40/ec4899/ffffff?text=MW' },
  ];

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Cover Image */}
      <div className="h-80 overflow-hidden">
        <img 
          src={event.coverImage} 
          alt={event.title} 
          className="w-full h-full object-cover"
        />
      </div>
      
      <div className="max-w-7xl mx-auto px-6 -mt-20 relative z-10">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Event Header */}
          <div className="p-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-4xl font-bold text-gray-900">{event.title}</h1>
                <div className="flex items-center space-x-4 mt-2 text-gray-600">
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-5 h-5" />
                    <span>{formatDate(event.date)}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-5 h-5" />
                    <span>{event.time} - {event.endTime}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-5 h-5" />
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex space-x-3">
                <button 
                  className={`p-2 rounded-lg border ${
                    isFavorite 
                      ? 'border-red-500 bg-red-50 text-red-500' 
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsFavorite(!isFavorite)}
                >
                  <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50">
                  <MoreHorizontal className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {/* Event Stats */}
            <div className="flex items-center space-x-6 mt-6">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">{event.attendees} attending of {event.maxAttendees}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Ticket className="w-5 h-5 text-gray-500" />
                <span className="text-gray-700">${event.registrationFee.toFixed(2)}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="text-gray-700">4.8 (128 reviews)</span>
              </div>
            </div>
          </div>
          
          {/* Event Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-8">
              {['details', 'agenda', 'attendees', 'discussions'].map((tab) => (
                <button
                  key={tab}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>
          
          {/* Event Content */}
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-2 space-y-8">
                {activeTab === 'details' && (
                  <>
                    <div>
                      <h2 className="text-xl font-semibold mb-4">About this event</h2>
                      <p className="text-gray-700 leading-relaxed">{event.description}</p>
                    </div>
                    
                    <div>
                      <h2 className="text-xl font-semibold mb-4">Location</h2>
                      <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="flex items-start space-x-4">
                          <MapPin className="w-6 h-6 text-blue-500 mt-1" />
                          <div>
                            <p className="font-medium">{event.address}</p>
                            <p className="text-gray-600 mt-1">Get directions</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h2 className="text-xl font-semibold mb-4">Tags</h2>
                      <div className="flex flex-wrap gap-2">
                        {event.tags.map((tag, index) => (
                          <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                
                {activeTab === 'agenda' && (
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Event Agenda</h2>
                    <div className="space-y-4">
                      {event.agenda.map((item, index) => (
                        <div key={index} className="flex items-start">
                          <div className="bg-blue-100 text-blue-800 rounded-lg px-3 py-1 mr-4 whitespace-nowrap">
                            {item.time}
                          </div>
                          <div className="flex-1 pb-4 border-b border-gray-100">
                            <h3 className="font-medium">{item.title}</h3>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {activeTab === 'attendees' && (
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Attendees ({event.attendees})</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                      {attendees.map((attendee) => (
                        <div key={attendee.id} className="text-center">
                          <img 
                            src={attendee.avatar} 
                            alt={attendee.name} 
                            className="w-16 h-16 rounded-full mx-auto"
                          />
                          <p className="text-sm mt-2 text-gray-700 truncate">{attendee.name}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {activeTab === 'discussions' && (
                  <div>
                    <h2 className="text-xl font-semibold mb-6">Event Discussions</h2>
                    <div className="space-y-6">
                      <div className="flex items-start space-x-4">
                        <img 
                          src="https://via.placeholder.com/40x40/ef4444/ffffff?text=U1" 
                          alt="User" 
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between">
                              <h4 className="font-medium">Alex Johnson</h4>
                              <span className="text-gray-500 text-sm">2 hours ago</span>
                            </div>
                            <p className="mt-2 text-gray-700">Looking forward to the AI keynote! Has anyone attended previous years?</p>
                          </div>
                          
                          <div className="flex items-center space-x-6 mt-3 ml-4 text-gray-500">
                            <button className="flex items-center space-x-1 hover:text-red-500">
                              <Heart className="w-4 h-4" />
                              <span>12</span>
                            </button>
                            <button className="flex items-center space-x-1 hover:text-blue-500">
                              <MessageCircle className="w-4 h-4" />
                              <span>Reply</span>
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-start space-x-4">
                        <img 
                          src="https://via.placeholder.com/40x40/3b82f6/ffffff?text=U2" 
                          alt="User" 
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex justify-between">
                              <h4 className="font-medium">Sam Smith</h4>
                              <span className="text-gray-500 text-sm">4 hours ago</span>
                            </div>
                            <p className="mt-2 text-gray-700">Will there be networking sessions during lunch? I'm hoping to connect with some startups.</p>
                          </div>
                          
                          <div className="flex items-center space-x-6 mt-3 ml-4 text-gray-500">
                            <button className="flex items-center space-x-1 hover:text-red-500">
                              <Heart className="w-4 h-4" />
                              <span>8</span>
                            </button>
                            <button className="flex items-center space-x-1 hover:text-blue-500">
                              <MessageCircle className="w-4 h-4" />
                              <span>Reply</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              
              {/* Sidebar */}
              <div className="space-y-6">
                {/* Organizer */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="font-semibold mb-4">Organized by</h3>
                  <div className="flex items-center space-x-3">
                    <img 
                      src={event.organizerAvatar} 
                      alt={event.organizer} 
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <h4 className="font-medium">{event.organizer}</h4>
                      <p className="text-gray-600 text-sm">{event.organizerBio}</p>
                    </div>
                  </div>
                </div>
                
                {/* Registration */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="font-semibold mb-4">Registration</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span>Registration Fee</span>
                      <span className="font-medium">${event.registrationFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Available Spots</span>
                      <span className="font-medium">{event.maxAttendees - event.attendees}</span>
                    </div>
                    <button 
                      className={`w-full py-3 rounded-lg font-medium ${
                        isAttending 
                          ? 'bg-gray-200 text-gray-700' 
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                      onClick={() => setIsAttending(!isAttending)}
                    >
                      {isAttending ? 'Attending' : 'Register Now'}
                    </button>
                    {isAttending && (
                      <button className="w-full py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50">
                        <CheckCircle className="w-4 h-4 inline mr-2" />
                        View Ticket
                      </button>
                    )}
                  </div>
                </div>
                
                {/* Event Status */}
                <div className="bg-gray-50 p-6 rounded-xl">
                  <h3 className="font-semibold mb-4">Event Status</h3>
                  <div className="flex items-center space-x-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span>Confirmed</span>
                  </div>
                  <p className="text-gray-600 text-sm mt-2">This event is confirmed and will take place as scheduled.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HiveSphereEventDetailPage;