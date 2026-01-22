import React from 'react';
import Link from 'next/link';
import { Home, Compass, Play, Clock, ThumbsUp, History, Library, Settings, Menu, Search, User } from 'lucide-react';

const StreamSphereLayout = ({ children }: { children: React.ReactNode }) => {
  const sidebarItems = [
    { icon: Home, label: 'Home', href: '/miniapps/streamsphere' },
    { icon: Compass, label: 'Explore', href: '/miniapps/streamsphere/explore' },
    { icon: Play, label: 'Subscriptions', href: '/miniapps/streamsphere/subscriptions' },
    { icon: Clock, label: 'Watch Later', href: '/miniapps/streamsphere/watchlater' },
    { icon: ThumbsUp, label: 'Liked Videos', href: '/miniapps/streamsphere/liked' },
    { icon: History, label: 'History', href: '/miniapps/streamsphere/history' },
    { icon: Library, label: 'Library', href: '/miniapps/streamsphere/library' },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-white">
      {/* Top Navigation Bar */}
      <header className="bg-gray-900 border-b border-gray-700 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <Link href="/miniapps/streamsphere" className="flex items-center space-x-2">
            <Play className="h-8 w-8 text-red-600" />
            <span className="text-xl font-bold">StreamSphere</span>
          </Link>
        </div>
        
        <div className="flex-1 max-w-2xl mx-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search videos..."
              className="w-full bg-gray-800 text-white rounded-full py-2 px-4 pl-10 focus:outline-none focus:ring-2 focus:ring-red-600"
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-gray-800">
            <User className="h-6 w-6" />
          </button>
          <button className="p-2 rounded-full hover:bg-gray-800">
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <aside className="hidden md:block w-64 bg-gray-900 border-r border-gray-700 overflow-y-auto">
          <nav className="p-4">
            <ul className="space-y-2">
              {sidebarItems.map((item, index) => (
                <li key={index}>
                  <Link
                    href={item.href}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-800 transition-colors"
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
        <main className="flex-1 overflow-y-auto bg-gray-900">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-700 md:hidden">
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

export default StreamSphereLayout;