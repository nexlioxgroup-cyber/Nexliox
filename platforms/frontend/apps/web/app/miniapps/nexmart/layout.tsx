import React from 'react';
import Link from 'next/link';
import { Home, Search, ShoppingCart, User, Package, MapPin, Menu, Bell, Package2, Star, Truck, Gift, Tag, Settings, TrendingUp, DollarSign, FileText, Phone, HelpCircle, ShoppingCartIcon, Shield, Globe, Receipt, Archive, RotateCcw, RefreshCw, Calendar, BarChart3, BarChart4, Award, Volume2, CreditCard, Heart, Crown, MessageSquare } from 'lucide-react';

const NexMartLayout = ({ children }: { children: React.ReactNode }) => {
  const sidebarItems = [
    { icon: Home, label: 'Home', href: '/miniapps/nexmart' },
    { icon: Package2, label: 'All Departments', href: '/miniapps/nexmart/categories' },
    { icon: Tag, label: 'Deals', href: '/miniapps/nexmart/deals' },
    { icon: TrendingUp, label: 'Best Sellers', href: '/miniapps/nexmart/best-sellers' },
    { icon: Calendar, label: 'New Releases', href: '/miniapps/nexmart/new-releases' },
    { icon: Crown, label: 'Prime Hub', href: '/miniapps/nexmart/prime' },
    { icon: Gift, label: 'Gift Cards', href: '/miniapps/nexmart/gift-cards' },
    { icon: Phone, label: 'Customer Service', href: '/miniapps/nexmart/customer-service' },
    { icon: User, label: 'Sell on NexMart', href: '/miniapps/nexmart/sell' },
    { icon: FileText, label: 'Registry', href: '/miniapps/nexmart/registry' },
    { icon: ShoppingCart, label: 'Cart', href: '/miniapps/nexmart/cart' },
    { icon: Package, label: 'Orders', href: '/miniapps/nexmart/orders' },
    { icon: Star, label: 'Reviews', href: '/miniapps/nexmart/reviews' },
    { icon: Truck, label: 'Shipping', href: '/miniapps/nexmart/shipping' },
    { icon: User, label: 'Your Account', href: '/miniapps/nexmart/account' },
    { icon: Shield, label: 'Login & Security', href: '/miniapps/nexmart/login-security' },
    { icon: MapPin, label: 'Addresses', href: '/miniapps/nexmart/addresses' },
    { icon: CreditCard, label: 'Payment Methods', href: '/miniapps/nexmart/payment-methods' },
    { icon: Award, label: 'Prime Membership', href: '/miniapps/nexmart/prime' },
    { icon: Heart, label: 'Saved for Later', href: '/miniapps/nexmart/saved' },
    { icon: Globe, label: 'Your Recommendations', href: '/miniapps/nexmart/recommendations' },
    { icon: Archive, label: 'Browsing History', href: '/miniapps/nexmart/history' },
    { icon: HelpCircle, label: 'Help Center', href: '/miniapps/nexmart/help-center' },
    { icon: MessageSquare, label: 'Chat Support', href: '/miniapps/nexmart/chat-support' },
    { icon: RotateCcw, label: 'Return Support', href: '/miniapps/nexmart/return-support' },
    { icon: Receipt, label: 'Report an Issue', href: '/miniapps/nexmart/report-issue' },
    { icon: ShoppingCartIcon, label: 'NexMart Pay', href: '/miniapps/nexmart/pay' },
    { icon: Volume2, label: 'NexMart Fresh', href: '/miniapps/nexmart/fresh' },
    { icon: Volume2, label: 'NexMart Pantry', href: '/miniapps/nexmart/pantry' },
    { icon: Volume2, label: 'NexMart Music', href: '/miniapps/nexmart/music' },
    { icon: Volume2, label: 'NexMart Prime Video', href: '/miniapps/nexmart/prime-video' },
    { icon: Settings, label: 'Seller Central', href: '/miniapps/nexmart/seller-central' },
    { icon: Package, label: 'Product Listing', href: '/miniapps/nexmart/product-listing' },
    { icon: Package, label: 'Inventory', href: '/miniapps/nexmart/inventory' },
    { icon: Package, label: 'Seller Orders', href: '/miniapps/nexmart/orders-seller' },
    { icon: Phone, label: 'Contact Customer Service', href: '/miniapps/nexmart/contact-service' },
    { icon: BarChart3, label: 'Seller Analytics', href: '/miniapps/nexmart/seller-analytics' },
    { icon: BarChart4, label: 'Brand Registry', href: '/miniapps/nexmart/brand-registry' },
    { icon: RefreshCw, label: 'Preferences', href: '/miniapps/nexmart/preferences' },
    { icon: Bell, label: 'Notifications', href: '/miniapps/nexmart/notifications' },
    { icon: Globe, label: 'Language & Region', href: '/miniapps/nexmart/language' },
    { icon: DollarSign, label: 'Tax Settings', href: '/miniapps/nexmart/tax-settings' },
    { icon: Shield, label: 'Privacy & Cookies', href: '/miniapps/nexmart/privacy' },
    { icon: FileText, label: 'Terms & Policies', href: '/miniapps/nexmart/terms' },
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-100 text-gray-900">
      {/* Top Navigation Bar */}
      <header className="bg-yellow-400 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <button className="p-2 rounded-full hover:bg-yellow-500 mr-2">
            <Menu className="h-6 w-6 text-white" />
          </button>
          <Link href="/miniapps/nexmart" className="flex items-center space-x-2">
            <div className="bg-black w-8 h-8 rounded flex items-center justify-center">
              <span className="text-white font-bold text-lg">N</span>
            </div>
            <span className="text-xl font-bold text-white">NexMart</span>
          </Link>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-yellow-500">
            <Search className="h-6 w-6 text-white" />
          </button>
          <button className="p-2 rounded-full hover:bg-yellow-500">
            <User className="h-6 w-6 text-white" />
          </button>
          <button className="p-2 rounded-full hover:bg-yellow-500">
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
        <main className="flex-1 overflow-y-auto bg-gray-50">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-yellow-400 border-t border-gray-300 md:hidden">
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

export default NexMartLayout;