'use client';

import React, { useState } from 'react';
import { Bell, Moon, Sun, Globe, Lock, User, MessageCircle, Settings, Shield, Mail, Calendar, MapPin, Briefcase, Users, Award, Building } from 'lucide-react';

const ProLinkSettingsPage = () => {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    messages: true,
    connectionRequests: true,
    jobAlerts: true,
    activity: true,
    mentions: true,
  });
  const [privacy, setPrivacy] = useState({
    profilePublic: true,
    showActivity: true,
    allowMessages: true,
    showEmail: false,
    showPhone: false,
  });
  const [profile, setProfile] = useState({
    showEducation: true,
    showSkills: true,
    showExperience: true,
    showRecommendations: true,
  });

  const toggleNotification = (key: string) => {
    setNotifications(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const togglePrivacy = (key: string) => {
    setPrivacy(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const toggleProfile = (key: string) => {
    setProfile(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>
      
      <div className="space-y-6">
        {/* Account Settings */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Settings
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-gray-500">Switch between light and dark themes</p>
              </div>
              <button 
                onClick={() => setDarkMode(!darkMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  darkMode ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Notifications */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Bell className="h-5 w-5 mr-2" />
            Notifications
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <MessageCircle className="h-4 w-4 mr-2 text-blue-500" />
                  Messages
                </h3>
                <p className="text-sm text-gray-500">When you receive new messages</p>
              </div>
              <button 
                onClick={() => toggleNotification('messages')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.messages ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.messages ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Users className="h-4 w-4 mr-2 text-green-500" />
                  Connection Requests
                </h3>
                <p className="text-sm text-gray-500">When someone sends you a connection request</p>
              </div>
              <button 
                onClick={() => toggleNotification('connectionRequests')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.connectionRequests ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.connectionRequests ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <Briefcase className="h-4 w-4 mr-2 text-purple-500" />
                  Job Alerts
                </h3>
                <p className="text-sm text-gray-500">When new jobs match your criteria</p>
              </div>
              <button 
                onClick={() => toggleNotification('jobAlerts')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.jobAlerts ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.jobAlerts ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <User className="h-4 w-4 mr-2 text-yellow-500" />
                  Activity
                </h3>
                <p className="text-sm text-gray-500">When connections share updates</p>
              </div>
              <button 
                onClick={() => toggleNotification('activity')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.activity ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.activity ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium flex items-center">
                  <User className="h-4 w-4 mr-2 text-red-500" />
                  Mentions
                </h3>
                <p className="text-sm text-gray-500">When someone mentions you in a post</p>
              </div>
              <button 
                onClick={() => toggleNotification('mentions')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  notifications.mentions ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  notifications.mentions ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Privacy */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <Shield className="h-5 w-5 mr-2" />
            Privacy
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Profile Visibility</h3>
                <p className="text-sm text-gray-500">Make your profile public or private</p>
              </div>
              <button 
                onClick={() => togglePrivacy('profilePublic')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.profilePublic ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.profilePublic ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Activity Status</h3>
                <p className="text-sm text-gray-500">Let others see when you were last active</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showActivity')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showActivity ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showActivity ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Email</h3>
                <p className="text-sm text-gray-500">Display your email on your profile</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showEmail')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showEmail ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showEmail ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Phone</h3>
                <p className="text-sm text-gray-500">Display your phone number on your profile</p>
              </div>
              <button 
                onClick={() => togglePrivacy('showPhone')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  privacy.showPhone ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  privacy.showPhone ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Profile Preferences */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Profile Preferences
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Education</h3>
                <p className="text-sm text-gray-500">Display your education history on your profile</p>
              </div>
              <button 
                onClick={() => toggleProfile('showEducation')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  profile.showEducation ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  profile.showEducation ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Skills</h3>
                <p className="text-sm text-gray-500">Display your skills on your profile</p>
              </div>
              <button 
                onClick={() => toggleProfile('showSkills')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  profile.showSkills ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  profile.showSkills ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Experience</h3>
                <p className="text-sm text-gray-500">Display your work experience on your profile</p>
              </div>
              <button 
                onClick={() => toggleProfile('showExperience')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  profile.showExperience ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  profile.showExperience ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Show Recommendations</h3>
                <p className="text-sm text-gray-500">Display recommendations on your profile</p>
              </div>
              <button 
                onClick={() => toggleProfile('showRecommendations')}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  profile.showRecommendations ? 'bg-blue-600' : 'bg-gray-200'
                }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  profile.showRecommendations ? 'translate-x-6' : 'translate-x-1'
                }`} />
              </button>
            </div>
          </div>
        </div>
        
        {/* Account Management */}
        <div className="bg-white rounded-lg border border-gray-300 p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center">
            <User className="h-5 w-5 mr-2" />
            Account Management
          </h2>
          
          <div className="space-y-4">
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Account Preferences
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Privacy & Security
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Data Privacy
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200">
              Download Your Data
            </button>
            <button className="w-full text-left p-3 hover:bg-gray-50 rounded-lg border border-gray-200 text-red-600">
              Close Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProLinkSettingsPage;