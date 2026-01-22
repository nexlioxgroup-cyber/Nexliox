import React from 'react';
import Link from 'next/link';
import { Home, Search, Settings, Menu, User, Bell, MessageCircle, Users, TrendingUp, ShoppingCart, Package, MapPin } from 'lucide-react';

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  href: string;
}

interface StandardLayoutProps {
  children: React.ReactNode;
  sidebarItems: SidebarItem[];
  appName: string;
  appBrandColor?: string;
  appIcon?: React.ReactNode;
  showSearch?: boolean;
  showUser?: boolean;
  showNotifications?: boolean;
  logoColor?: string;
}

const StandardLayout = ({ 
  children, 
  sidebarItems,
  appName,
  appBrandColor = 'blue',
  appIcon,
  showSearch = true,
  showUser = true,
  showNotifications = true,
  logoColor = 'white'
}: StandardLayoutProps) => {
  // Define color classes based on brand color
  const bgColorClass = `bg-${appBrandColor}-600`;
  const hoverColorClass = `hover:bg-${appBrandColor}-700`;
  const textColorClass = `text-${logoColor}`;
  
  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-900">
      {/* Top Navigation Bar */}
      <header className={`${bgColorClass} px-4 py-3 flex items-center justify-between sticky top-0 z-10`}>
        <div className="flex items-center">
          <button className={`p-2 rounded-full ${hoverColorClass} mr-2`}>
            <Menu className="h-6 w-6 text-white" />
          </button>
          <Link href={`/miniapps/${appName.toLowerCase()}`} className="flex items-center space-x-2">
            <div className="bg-white w-8 h-8 rounded flex items-center justify-center">
              {appIcon || <span className={`text-${appBrandColor}-600 font-bold text-lg`}>{appName.charAt(0)}</span>}
            </div>
            <span className={`text-xl font-bold ${textColorClass}`}>{appName}</span>
          </Link>
        </div>
        
        <div className="flex items-center space-x-4">
          {showSearch && (
            <button className={`p-2 rounded-full ${hoverColorClass}`}>
              <Search className="h-6 w-6 text-white" />
            </button>
          )}
          {showUser && (
            <button className={`p-2 rounded-full ${hoverColorClass}`}>
              <User className="h-6 w-6 text-white" />
            </button>
          )}
          {showNotifications && (
            <button className={`p-2 rounded-full ${hoverColorClass}`}>
              <Bell className="h-6 w-6 text-white" />
            </button>
          )}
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
      <div className={`fixed bottom-0 left-0 right-0 ${bgColorClass} border-t border-gray-300 md:hidden`}>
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

export default StandardLayout;