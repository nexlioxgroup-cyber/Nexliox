import React from 'react';
import Link from 'next/link';
import { Home, Compass, Users, Bell, Mail, Search, Menu, User, Plus, TrendingUp, Award, Settings } from 'lucide-react';

const HiveSphereLayout = ({ children }: { children: React.ReactNode }) => {
  const sidebarItems = [
    { icon: Home, label: 'Home', href: '/miniapps/hivesphere' },
    { icon: TrendingUp, label: 'Popular', href: '/miniapps/hivesphere/popular' },
    { icon: Compass, label: 'Explore', href: '/miniapps/hivesphere/explore' },
    { icon: Users, label: 'Communities', href: '/miniapps/hivesphere/communities' },
    { icon: Award, label: 'Awards', href: '/miniapps/hivesphere/awards' },
    { icon: Settings, label: 'Settings', href: '/miniapps/hivesphere/settings' },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-900">
      {/* Top Navigation Bar */}
      <header className="bg-orange-500 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-orange-600 mr-2">
            <Menu className="h-6 w-6 text-white" />
          </button>
          <Link href="/miniapps/hivesphere" className="flex items-center space-x-2">
            <div className="bg-white w-8 h-8 rounded-full flex items-center justify-center">
              <span className="text-orange-500 font-bold text-lg">H</span>
            </div>
            <span className="text-xl font-bold text-white">HiveSphere</span>
          </Link>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-orange-600">
            <Search className="h-6 w-6 text-white" />
          </button>
          <button className="p-2 rounded-full hover:bg-orange-600">
            <User className="h-6 w-6 text-white" />
          </button>
          <button className="p-2 rounded-full hover:bg-orange-600">
            <Bell className="h-6 w-6 text-white" />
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
        <main className="flex-1 overflow-y-auto bg-gray-100">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-orange-500 border-t border-gray-300 md:hidden">
        <div className="flex justify-around py-2">
          {sidebarItems.slice(0, 4).map((item, index) => (
            <Link
              key={index}
              href={item.href}
              className="flex flex-col items-center p-2"
            >
              <item.icon className="h-6 w-6 text-white" />
              <span className="text-xs mt-1 text-white">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HiveSphereLayout;