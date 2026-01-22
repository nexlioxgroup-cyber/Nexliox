'use client';

import { User, Mail, Phone, Calendar, MapPin, Globe, MoreVertical, Edit, Camera, MessageCircle, Users, Phone as PhoneIcon } from 'lucide-react';
import { useState } from 'react';

const AccountInfo = () => {
  const [profile, setProfile] = useState({
    name: 'Alex Johnson',
    username: '@alexj',
    email: 'alex.johnson@example.com',
    phone: '+1 (555) 123-4567',
    bio: 'Software engineer passionate about web development and UI/UX design.',
    location: 'San Francisco, CA',
    birthday: 'June 15, 1990',
    website: 'https://alexjohnson.dev',
    avatar: 'AJ',
    status: 'online',
    lastSeen: 'Just now',
    isVerified: true,
    isBusiness: false
  });

  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    setIsEditing(false);
    // In a real app, this would save the changes to the backend
    alert('Profile updated successfully!');
  };

  const handleCancel = () => {
    setIsEditing(false);
    // In a real app, this would revert the changes
  };

  const updateProfile = (field: string, value: string) => {
    setProfile({ ...profile, [field]: value });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Account Info</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Profile Header */}
      <div className="bg-white p-6">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-blue-500 flex items-center justify-center text-white text-2xl font-bold mb-4">
              {profile.avatar}
            </div>
            {isEditing && (
              <button className="absolute bottom-0 right-0 bg-blue-500 rounded-full p-2">
                <Camera className="w-4 h-4 text-white" />
              </button>
            )}
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center space-x-2">
              <h2 className="text-2xl font-bold">{profile.name}</h2>
              {profile.isVerified && (
                <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              )}
            </div>
            <p className="text-gray-500">{profile.username}</p>
            <p className="text-gray-600 mt-1">
              {profile.status === 'online' ? 'Online' : `Last seen ${profile.lastSeen}`}
            </p>
          </div>
        </div>
      </div>

      {/* Profile Details */}
      <div className="bg-white mt-2 divide-y">
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <User className="w-5 h-5 text-gray-500 mr-3" />
            <span>Name</span>
          </div>
          {isEditing ? (
            <input
              type="text"
              value={profile.name}
              onChange={(e) => updateProfile('name', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.name}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <User className="w-5 h-5 text-gray-500 mr-3" />
            <span>Username</span>
          </div>
          {isEditing ? (
            <input
              type="text"
              value={profile.username}
              onChange={(e) => updateProfile('username', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.username}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Mail className="w-5 h-5 text-gray-500 mr-3" />
            <span>Email</span>
          </div>
          {isEditing ? (
            <input
              type="email"
              value={profile.email}
              onChange={(e) => updateProfile('email', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.email}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Phone className="w-5 h-5 text-gray-500 mr-3" />
            <span>Phone</span>
          </div>
          {isEditing ? (
            <input
              type="tel"
              value={profile.phone}
              onChange={(e) => updateProfile('phone', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.phone}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <MapPin className="w-5 h-5 text-gray-500 mr-3" />
            <span>Location</span>
          </div>
          {isEditing ? (
            <input
              type="text"
              value={profile.location}
              onChange={(e) => updateProfile('location', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.location}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 text-gray-500 mr-3" />
            <span>Birthday</span>
          </div>
          {isEditing ? (
            <input
              type="date"
              value={profile.birthday}
              onChange={(e) => updateProfile('birthday', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.birthday}</span>
          )}
        </div>
        
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center">
            <Globe className="w-5 h-5 text-gray-500 mr-3" />
            <span>Website</span>
          </div>
          {isEditing ? (
            <input
              type="url"
              value={profile.website}
              onChange={(e) => updateProfile('website', e.target.value)}
              className="text-right bg-gray-100 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          ) : (
            <span className="text-gray-500">{profile.website}</span>
          )}
        </div>
      </div>

      {/* Bio Section */}
      <div className="bg-white mt-2 p-4">
        <h3 className="font-medium mb-2">Bio</h3>
        {isEditing ? (
          <textarea
            value={profile.bio}
            onChange={(e) => updateProfile('bio', e.target.value)}
            className="w-full bg-gray-100 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
            rows={3}
          />
        ) : (
          <p className="text-gray-700">{profile.bio}</p>
        )}
      </div>

      {/* Business Info (if applicable) */}
      {profile.isBusiness && (
        <div className="bg-white mt-2 p-4">
          <h3 className="font-semibold mb-2">Business Info</h3>
          <p className="text-gray-600">Business Hours: 9:00 AM - 6:00 PM</p>
          <p className="text-gray-600">Category: Technology</p>
          <p className="text-gray-600">Description: Leading tech solutions provider</p>
        </div>
      )}

      {/* Edit Controls */}
      {isEditing ? (
        <div className="p-4 bg-white border-t flex space-x-3">
          <button 
            className="flex-1 py-3 rounded-lg font-semibold bg-gray-200 text-gray-800"
            onClick={handleCancel}
          >
            Cancel
          </button>
          <button 
            className="flex-1 py-3 rounded-lg font-semibold bg-blue-500 text-white"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      ) : (
        <div className="p-4 bg-white border-t">
          <button 
            className="w-full py-3 rounded-lg font-semibold bg-blue-500 text-white flex items-center justify-center"
            onClick={() => setIsEditing(true)}
          >
            <Edit className="w-5 h-5 mr-2" />
            Edit Profile
          </button>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <User className="w-6 h-6" />
          <span className="text-xs mt-1">Profile</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <PhoneIcon className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default AccountInfo;