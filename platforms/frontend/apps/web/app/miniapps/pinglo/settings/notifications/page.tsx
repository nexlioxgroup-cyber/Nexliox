'use client';

import { Bell, MessageCircle, Users, Phone, MoreVertical, Check, X } from 'lucide-react';
import { useState } from 'react';

const NotificationSettings = () => {
  const [settings, setSettings] = useState({
    messageNotifications: true,
    groupNotifications: true,
    callNotifications: true,
    mentionNotifications: true,
    showPreviews: true,
    vibration: true,
    ringtone: 'Default',
    notificationSound: true,
    ledLight: true,
    popupNotifications: true,
    notificationsWhenScreenOn: true,
    priority: 'high',
    chatNotifications: true,
    statusNotifications: true,
    callNotificationsEnabled: true,
    muteNotifications: false,
    scheduledMute: false,
    muteStartTime: '22:00',
    muteEndTime: '07:00'
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings({
      ...settings,
      [key]: typeof settings[key] === 'boolean' ? !settings[key] as boolean : settings[key]
    });
  };

  const updateSetting = (key: keyof typeof settings, value: any) => {
    setSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <header className="bg-white p-4 shadow-sm flex items-center justify-between">
        <h1 className="text-xl font-semibold">Notification Settings</h1>
        <button className="p-2 rounded-full hover:bg-gray-100">
          <MoreVertical className="w-5 h-5 text-gray-600" />
        </button>
      </header>

      {/* Settings List */}
      <div className="flex-1 overflow-y-auto">
        <div className="divide-y bg-white mt-2">
          {/* Message Notifications */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Message Notifications</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Messages</h3>
                  <p className="text-sm text-gray-500">Notifications for new messages</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.messageNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('messageNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Groups</h3>
                  <p className="text-sm text-gray-500">Notifications for new group messages</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.groupNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('groupNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Mentions</h3>
                  <p className="text-sm text-gray-500">Notifications when mentioned in groups</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.mentionNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('mentionNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Show previews</h3>
                  <p className="text-sm text-gray-500">Show message previews in notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.showPreviews ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('showPreviews')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Call Notifications */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Call Notifications</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Calls</h3>
                  <p className="text-sm text-gray-500">Notifications for incoming calls</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.callNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('callNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Missed calls</h3>
                  <p className="text-sm text-gray-500">Notifications for missed calls</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.callNotificationsEnabled ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('callNotificationsEnabled')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Status Notifications */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Status Notifications</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Status updates</h3>
                  <p className="text-sm text-gray-500">Notifications for status updates</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.statusNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('statusNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Notification Sound and Vibration */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Sound & Vibration</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Notification sound</h3>
                  <p className="text-sm text-gray-500">Sound for notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.notificationSound ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('notificationSound')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Vibrate</h3>
                  <p className="text-sm text-gray-500">Vibrate for notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.vibration ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('vibration')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">LED light</h3>
                  <p className="text-sm text-gray-500">Blink LED for notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.ledLight ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('ledLight')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Popup notifications</h3>
                  <p className="text-sm text-gray-500">Show popup notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.popupNotifications ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('popupNotifications')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">When screen is on</h3>
                  <p className="text-sm text-gray-500">Show notifications when screen is on</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.notificationsWhenScreenOn ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('notificationsWhenScreenOn')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          {/* Priority Settings */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Priority Settings</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Priority</h3>
                  <p className="text-sm text-gray-500">Priority of notifications</p>
                </div>
                <select 
                  className="bg-gray-100 rounded-lg p-2 text-sm focus:outline-none"
                  value={settings.priority}
                  onChange={(e) => updateSetting('priority', e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>
          </div>

          {/* Do Not Disturb */}
          <div className="p-4">
            <h2 className="text-lg font-semibold mb-3">Do Not Disturb</h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">Scheduled mute</h3>
                  <p className="text-sm text-gray-500">Automatically mute notifications</p>
                </div>
                <button 
                  className={`w-12 h-6 rounded-full p-1 flex items-center ${
                    settings.scheduledMute ? 'bg-blue-500 justify-end' : 'bg-gray-300 justify-start'
                  }`}
                  onClick={() => toggleSetting('scheduledMute')}
                >
                  <div className="w-4 h-4 bg-white rounded-full"></div>
                </button>
              </div>
              
              {settings.scheduledMute && (
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">From</span>
                    <input
                      type="time"
                      value={settings.muteStartTime}
                      onChange={(e) => updateSetting('muteStartTime', e.target.value)}
                      className="bg-gray-100 rounded p-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">To</span>
                    <input
                      type="time"
                      value={settings.muteEndTime}
                      onChange={(e) => updateSetting('muteEndTime', e.target.value)}
                      className="bg-gray-100 rounded p-2 text-sm"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="bg-white border-t flex justify-around py-3">
        <button className="flex flex-col items-center text-gray-500">
          <MessageCircle className="w-6 h-6" />
          <span className="text-xs mt-1">Chats</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Bell className="w-6 h-6" />
          <span className="text-xs mt-1">Notifications</span>
        </button>
        <button className="flex flex-col items-center text-gray-500">
          <Phone className="w-6 h-6" />
          <span className="text-xs mt-1">Calls</span>
        </button>
      </div>
    </div>
  );
};

export default NotificationSettings;