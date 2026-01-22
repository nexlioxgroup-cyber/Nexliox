'use client';

import { Phone, MessageCircle, MoreVertical, MapPin, Clock, Star, Heart, Share, Users, CheckCircle, Mail, Globe, Building } from 'lucide-react';
import { useState } from 'react';

interface BusinessProfile {
  id: string;
  name: string;
  category: string;
  rating: number;
  totalRatings: number;
  description: string;
  avatar: string;
  coverImage: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  hours: { day: string; hours: string }[];
  isVerified: boolean;
  isFavorite: boolean;
  followers: number;
}

const BusinessProfile = () => {
  const [business, setBusiness] = useState<BusinessProfile>({
    id: '1',
    name: 'Tech Solutions Inc.',
    category: 'Technology Services',
    rating: 4.7,
    totalRatings: 124,
    description: 'Leading provider of innovative technology solutions for businesses of all sizes.',
    avatar: 'TS',
    coverImage: 'https://placehold.co/600x300/3b82f6/white?text=Cover',
    address: '123 Tech Street, San Francisco, CA 94103',
    phone: '+1 (555) 123-4567',
    email: 'info@techsolutions.com',
    website: 'www.techsolutions.com',
    hours: [
      { day: 'Monday - Friday', hours: '9:00 AM - 6:00 PM' },
      { day: 'Saturday', hours: '10:00 AM - 4:00 PM' },
      { day: 'Sunday', hours: 'Closed' }
    ],
    isVerified: true,
    isFavorite: false,
    followers: 1245
  });

  const toggleFavorite = () => {
    setBusiness({ ...business, isFavorite: !business.isFavorite });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">{business.name}</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Cover Image */}
      <div className="h-40 bg-gray-300 relative">
        <div className="w-full h-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center">
          <span className="text-white text-lg font-semibold">Cover Image</span>
        </div>
      </div>

      {/* Profile Info */}
      <div className="px-4 -mt-12 relative z-10">
        <div className="bg-white rounded-lg shadow-lg p-4">
          <div className="flex items-start">
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold -mt-16 border-4 border-white">
              {business.avatar}
            </div>
            <div className="ml-4 flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center">
                    <h2 className="text-xl font-bold">{business.name}</h2>
                    {business.isVerified && (
                      <CheckCircle className="w-5 h-5 text-blue-500 ml-2 fill-current" />
                    )}
                  </div>
                  <p className="text-gray-500 text-sm">{business.category}</p>
                </div>
                <button 
                  className={`p-2 rounded-full ${
                    business.isFavorite ? 'text-red-500' : 'text-gray-500'
                  }`}
                  onClick={toggleFavorite}
                >
                  <Heart className={`w-6 h-6 ${business.isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>

              <div className="flex items-center mt-2">
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-500 fill-current" />
                  <span className="ml-1 font-semibold">{business.rating}</span>
                  <span className="mx-2 text-gray-400">•</span>
                  <span className="text-gray-600">{business.totalRatings} ratings</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Business Details */}
      <div className="mt-4 bg-white p-4">
        <p className="text-gray-700">{business.description}</p>
      </div>

      {/* Contact Info */}
      <div className="mt-2 bg-white p-4">
        <h3 className="font-semibold mb-3">Contact Info</h3>
        <div className="space-y-3">
          <div className="flex items-center">
            <Phone className="w-5 h-5 text-gray-500 mr-3" />
            <span>{business.phone}</span>
          </div>
          <div className="flex items-center">
            <Mail className="w-5 h-5 text-gray-500 mr-3" />
            <span>{business.email}</span>
          </div>
          <div className="flex items-center">
            <Globe className="w-5 h-5 text-gray-500 mr-3" />
            <span>{business.website}</span>
          </div>
          <div className="flex items-center">
            <MapPin className="w-5 h-5 text-gray-500 mr-3" />
            <span>{business.address}</span>
          </div>
        </div>
      </div>

      {/* Business Hours */}
      <div className="mt-2 bg-white p-4">
        <h3 className="font-semibold mb-3">Business Hours</h3>
        <div className="space-y-2">
          {business.hours.map((hour, index) => (
            <div key={index} className="flex justify-between">
              <span className="text-gray-600">{hour.day}</span>
              <span className="font-medium">{hour.hours}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="mt-2 bg-white p-4">
        <h3 className="font-semibold mb-3">Stats</h3>
        <div className="flex justify-between">
          <div className="text-center">
            <div className="text-xl font-bold">{business.followers.toLocaleString()}</div>
            <div className="text-gray-500 text-sm">Followers</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold">89%</div>
            <div className="text-gray-500 text-sm">Response Rate</div>
          </div>
          <div className="text-center">
            <div className="text-xl font-bold">4.2</div>
            <div className="text-gray-500 text-sm">Avg. Response Time</div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 p-4 flex space-x-4">
        <button className="flex-1 py-3 bg-green-500 text-white rounded-lg font-semibold flex items-center justify-center">
          <Phone className="w-5 h-5 mr-2" />
          Call
        </button>
        <button className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-semibold flex items-center justify-center">
          <MessageCircle className="w-5 h-5 mr-2" />
          Message
        </button>
        <button className="p-3 bg-gray-200 rounded-lg">
          <Share className="w-5 h-5" />
        </button>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3 mt-auto">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Building className="w-6 h-6" />
          <span className="text-xs mt-1">Business</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default BusinessProfile;