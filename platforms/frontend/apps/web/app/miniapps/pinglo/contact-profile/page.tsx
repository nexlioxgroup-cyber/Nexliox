'use client';

import { Phone, Video, MessageCircle, MoreVertical, User, MapPin, Mail, Calendar, Star, Heart, UserPlus, UserCheck, UserX } from 'lucide-react';
import { useState } from 'react';

interface ContactInfo {
  id: string;
  name: string;
  username: string;
  bio: string;
  avatar: string;
  status: 'online' | 'offline' | 'away';
  lastSeen: string;
  phone: string;
  email: string;
  location: string;
  birthday: string;
  isFavorite: boolean;
  isBlocked: boolean;
  isMuted: boolean;
  isVerified: boolean;
  isBusiness: boolean;
}

const ContactProfile = () => {
  const [contact, setContact] = useState<ContactInfo>({
    id: '1',
    name: 'Sarah Johnson',
    username: '@sarahj',
    bio: 'Software engineer passionate about web development and UI/UX design.',
    avatar: 'SJ',
    status: 'online',
    lastSeen: 'Just now',
    phone: '+1 (555) 123-4567',
    email: 'sarah.johnson@example.com',
    location: 'New York, NY',
    birthday: 'June 15, 1990',
    isFavorite: false,
    isBlocked: false,
    isMuted: false,
    isVerified: true,
    isBusiness: false,
  });

  const toggleFavorite = () => {
    setContact({ ...contact, isFavorite: !contact.isFavorite });
  };

  const toggleMute = () => {
    setContact({ ...contact, isMuted: !contact.isMuted });
  };

  const toggleBlock = () => {
    setContact({ ...contact, isBlocked: !contact.isBlocked });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Contact Info</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Profile Header */}
      <div className="bg-white p-6">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold mb-4">
              {contact.avatar}
            </div>
            {contact.status === 'online' && (
              <div className="absolute bottom-2 right-2 w-6 h-6 bg-green-500 rounded-full border-2 border-white"></div>
            )}
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2">
              <h2 className="text-2xl font-bold">{contact.name}</h2>
              {contact.isVerified && (
                <Star className="w-5 h-5 text-blue-500 fill-current" />
              )}
            </div>
            <p className="text-gray-500">{contact.username}</p>
            <p className="text-gray-600 mt-1">{contact.status === 'online' ? 'Online' : `Last seen ${contact.lastSeen}`}</p>
          </div>
        </div>
      </div>

      {/* Bio */}
      <div className="bg-white p-6 mt-2">
        <p className="text-gray-700">{contact.bio}</p>
      </div>

      {/* Contact Actions */}
      <div className="bg-white p-4 mt-2 flex justify-around">
        <button className="flex flex-col items-center">
          <MessageCircle className="w-6 h-6 text-blue-500" />
          <span className="text-xs mt-1">Message</span>
        </button>
        <button className="flex flex-col items-center">
          <Phone className="w-6 h-6 text-green-500" />
          <span className="text-xs mt-1">Voice Call</span>
        </button>
        <button className="flex flex-col items-center">
          <Video className="w-6 h-6 text-green-500" />
          <span className="text-xs mt-1">Video Call</span>
        </button>
      </div>

      {/* Contact Details */}
      <div className="bg-white mt-2 divide-y">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <User className="w-5 h-5 text-gray-500 mr-3" />
            <span>Contact Info</span>
          </div>
        </div>
        <div className="p-4 flex items-center justify-between">
          <span>Phone</span>
          <span className="text-gray-500">{contact.phone}</span>
        </div>
        <div className="p-4 flex items-center justify-between">
          <span>Email</span>
          <span className="text-gray-500">{contact.email}</span>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <MapPin className="w-5 h-5 text-gray-500 mr-3" />
            <span>Location</span>
          </div>
          <span className="text-gray-500">{contact.location}</span>
        </div>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-500 mr-3" />
            <span>Birthday</span>
          </div>
          <span className="text-gray-500">{contact.birthday}</span>
        </div>
      </div>

      {/* Privacy and Settings */}
      <div className="bg-white mt-2 divide-y">
        <div className="p-4 flex items-center justify-between">
          <span>Mute notifications</span>
          <button 
            className={`w-12 h-6 rounded-full p-1 flex items-center ${
              contact.isMuted ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
            }`}
            onClick={toggleMute}
          >
            <div className="w-4 h-4 bg-white rounded-full"></div>
          </button>
        </div>
        <div className="p-4 flex items-center justify-between">
          <span>Add to favorites</span>
          <button 
            className={`w-12 h-6 rounded-full p-1 flex items-center ${
              contact.isFavorite ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
            }`}
            onClick={toggleFavorite}
          >
            <div className="w-4 h-4 bg-white rounded-full"></div>
          </button>
        </div>
        <div className="p-4 flex items-center">
          <button 
            className="flex items-center text-red-500"
            onClick={toggleBlock}
          >
            {contact.isBlocked ? <UserCheck className="w-5 h-5 mr-2" /> : <UserX className="w-5 h-5 mr-2" />}
            {contact.isBlocked ? 'Unblock' : 'Block contact'}
          </button>
        </div>
      </div>

      {/* Business Info (if applicable) */}
      {contact.isBusiness && (
        <div className="bg-white mt-2 p-4">
          <h3 className="font-semibold mb-2">Business Info</h3>
          <p className="text-gray-600">Business Hours: 9:00 AM - 6:00 PM</p>
          <p className="text-gray-600">Category: Technology</p>
          <p className="text-gray-600">Description: Leading tech solutions provider</p>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3 mt-auto">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <User className="w-6 h-6" />
          <span className="text-xs mt-1">Profile</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default ContactProfile;