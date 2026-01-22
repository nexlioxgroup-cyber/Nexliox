import React from 'react';
import Link from 'next/link';
import { Home, BarChart3, MessageCircle, Users, Settings, Menu, Search, User, Play, Upload, TrendingUp, Calendar, Bell } from 'lucide-react';

const VisionDeskLayout = ({ children }: { children: React.ReactNode }) => {
  const sidebarItems = [
    { icon: Home, label: 'Dashboard', href: '/miniapps/visiondesk' },
    { icon: BarChart3, label: 'Analytics', href: '/miniapps/visiondesk/analytics' },
    { icon: Play, label: 'Content', href: '/miniapps/visiondesk/content' },
    { icon: MessageCircle, label: 'Comments', href: '/miniapps/visiondesk/comments' },
    { icon: Users, label: 'Community', href: '/miniapps/visiondesk/community' },
    { icon: Calendar, label: 'Schedule', href: '/miniapps/visiondesk/schedule' },
    { icon: Settings, label: 'Settings', href: '/miniapps/visiondesk/settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-white text-gray-900">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-300 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-gray-100 mr-2">
            <Menu className="h-6 w-6" />
          </button>
          <Link href="/miniapps/visiondesk" className="flex items-center space-x-2">
            <div className="bg-red-600 w-8 h-8 rounded flex items-center justify-center">
              <Play className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold">VisionDesk</span>
          </Link>
        </div>
        
        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search your content..."
              className="w-full bg-gray-100 text-gray-900 rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-red-500 border border-gray-300"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Upload className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <Bell className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-100">
            <User className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="hidden md:block w-64 bg-white border-r border-gray-300 overflow-y-auto">
          <nav className="p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item, index) => (
                <li key={index}>
                  <Link
                    href={item.href}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <item.icon className="h-6 w-6" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-300 md:hidden">
        <div className="flex justify-around py-2">
          {sidebarItems.slice(0, 4).map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="flex flex-col items-center p-2"
            >
              <item.icon className="h-6 w-6" />
              <span className="text-xs mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VisionDeskLayout;