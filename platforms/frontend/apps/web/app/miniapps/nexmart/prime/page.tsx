'use client';

import React, { useState } from 'react';
import { Star, ShoppingCart, Heart, Share, Award, Package, Truck, Clock, Shield, Gift, Play, Music, Headphones, Users, BarChart3, Zap, Crown } from 'lucide-react';

interface PrimeBenefit {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  available: boolean;
}

interface PrimeProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  rating: number;
  reviewCount: number;
  image: string;
  isPrimeExclusive: boolean;
  primeDiscount: number;
  badge: 'prime-exclusive' | 'best-seller' | 'trending' | 'new';
}

const mockBenefits: PrimeBenefit[] = [
  {
    id: 'benefit-1',
    title: 'Free Shipping',
    description: 'Free delivery on all orders with no minimum purchase',
    icon: <Truck className="h-8 w-8 text-blue-600" />,
    available: true
  },
  {
    id: 'benefit-2',
    title: 'Prime Video',
    description: 'Access to thousands of movies and TV shows',
    icon: <Play className="h-8 w-8 text-blue-600" />,
    available: true
  },
  {
    id: 'benefit-3',
    title: 'Prime Music',
    description: 'Millions of songs ad-free with Prime Music',
    icon: <Music className="h-8 w-8 text-blue-600" />,
    available: true
  },
  {
    id: 'benefit-4',
    title: 'Exclusive Deals',
    description: 'Special discounts available only to Prime members',
    icon: <Gift className="h-8 w-8 text-blue-600" />,
    available: true
  },
  {
    id: 'benefit-5',
    title: 'Early Access',
    description: 'Get early access to lightning deals and sales',
    icon: <Clock className="h-8 w-8 text-blue-600" />,
    available: true
  },
  {
    id: 'benefit-6',
    title: 'Prime Reading',
    description: 'Thousands of e-books and magazines',
    icon: <Book className="h-8 w-8 text-blue-600" />,
    available: true
  }
];

const mockPrimeProducts: PrimeProduct[] = [
  {
    id: 'pp-1',
    name: 'Wireless Noise Cancelling Headphones Pro',
    description: 'Premium headphones with 40-hour battery life',
    price: 159.99,
    originalPrice: 199.99,
    category: 'Electronics',
    rating: 4.8,
    reviewCount: 124,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: true,
    primeDiscount: 20,
    badge: 'prime-exclusive'
  },
  {
    id: 'pp-2',
    name: 'Smart Fitness Watch Series 5',
    description: 'Advanced health monitoring with ECG',
    price: 239.99,
    originalPrice: 299.99,
    category: 'Electronics',
    rating: 4.7,
    reviewCount: 89,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    primeDiscount: 15,
    badge: 'best-seller'
  },
  {
    id: 'pp-3',
    name: 'Organic Cotton Bedding Set Queen',
    description: 'Luxurious 4-piece set with sateen weave',
    price: 103.99,
    originalPrice: 129.99,
    category: 'Home & Kitchen',
    rating: 4.6,
    reviewCount: 76,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    primeDiscount: 20,
    badge: 'new'
  },
  {
    id: 'pp-4',
    name: 'Protein Powder - Vanilla Bean',
    description: 'Plant-based protein with 25g protein per serving',
    price: 31.99,
    originalPrice: 39.99,
    category: 'Health & Nutrition',
    rating: 4.5,
    reviewCount: 203,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: true,
    primeDiscount: 20,
    badge: 'prime-exclusive'
  },
  {
    id: 'pp-5',
    name: 'Wireless Charging Pad Fast',
    description: 'Qi-certified fast wireless charger',
    price: 23.99,
    originalPrice: 29.99,
    category: 'Electronics',
    rating: 4.4,
    reviewCount: 156,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    primeDiscount: 20,
    badge: 'trending'
  },
  {
    id: 'pp-6',
    name: 'Yoga Mat with Alignment Guide',
    description: '5mm thick eco-friendly yoga mat',
    price: 39.99,
    originalPrice: 49.99,
    category: 'Sports & Fitness',
    rating: 4.7,
    reviewCount: 92,
    image: '/api/placeholder/300/300',
    isPrimeExclusive: false,
    primeDiscount: 20,
    badge: 'best-seller'
  }
];

const PrimeHubPage = () => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  const [isMember, setIsMember] = useState(false);

  const toggleMembership = () => {
    setIsMember(!isMember);
  };

  const getBadgeColor = (badge: string) => {
    switch (badge) {
      case 'prime-exclusive': return 'bg-purple-100 text-purple-800';
      case 'best-seller': return 'bg-yellow-100 text-yellow-800';
      case 'trending': return 'bg-orange-100 text-orange-800';
      case 'new': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Prime Header Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="flex items-center mb-4 md:mb-0 md:mr-6">
              <Crown className="h-12 w-12 mr-3" />
              <h1 className="text-4xl font-bold">NexMart Prime</h1>
            </div>
            <div className="text-center md:text-left">
              <p className="text-xl">The best of NexMart, all in one membership</p>
              <p className="mt-2 text-blue-100">Free 30-day trial. Cancel anytime.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        {/* Membership Status */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Your Prime Membership</h2>
              <p className="text-gray-600 mt-2">
                {isMember 
                  ? "You're a Prime member! Enjoy all the benefits." 
                  : "Join Prime today and unlock exclusive benefits"}
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <button 
                onClick={toggleMembership}
                className={`px-6 py-3 rounded-lg font-medium ${
                  isMember 
                    ? 'bg-gray-200 text-gray-800' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isMember ? 'Manage Membership' : 'Start Free Trial'}
              </button>
            </div>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Choose Your Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={`bg-white rounded-lg shadow p-6 border-2 ${selectedPlan === 'monthly' ? 'border-blue-500' : 'border-gray-200'}`}>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Monthly Plan</h3>
              <p className="text-gray-600 mb-4">Perfect for occasional shoppers</p>
              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">$12.99</span>
                <span className="text-gray-600">/month</span>
              </div>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Free shipping on all orders</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Exclusive Prime deals</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Prime Video access</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Prime Music included</span>
                </li>
              </ul>
              <button 
                onClick={() => setSelectedPlan('monthly')}
                className={`w-full py-3 rounded-lg font-medium ${
                  selectedPlan === 'monthly' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {selectedPlan === 'monthly' ? 'Selected' : 'Choose Plan'}
              </button>
            </div>
            
            <div className={`bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg shadow p-6 border-2 ${selectedPlan === 'annual' ? 'border-blue-500' : 'border-gray-200'}`}>
              <div className="bg-yellow-400 text-gray-900 font-bold px-3 py-1 rounded-full text-sm inline-block mb-4">
                MOST POPULAR
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Annual Plan</h3>
              <p className="text-gray-600 mb-4">Best value for frequent shoppers</p>
              <div className="mb-4">
                <span className="text-3xl font-bold text-gray-900">$99.99</span>
                <span className="text-gray-600">/year</span>
                <div className="text-sm text-green-600 font-medium">Save $56 compared to monthly</div>
              </div>
              <ul className="space-y-2 mb-6">
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Free shipping on all orders</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Exclusive Prime deals</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Prime Video access</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Prime Music included</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Early access to sales</span>
                </li>
                <li className="flex items-center">
                  <CheckIcon className="h-5 w-5 text-green-500 mr-2" />
                  <span>Prime Reading included</span>
                </li>
              </ul>
              <button 
                onClick={() => setSelectedPlan('annual')}
                className={`w-full py-3 rounded-lg font-medium ${
                  selectedPlan === 'annual' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                }`}
              >
                {selectedPlan === 'annual' ? 'Selected' : 'Choose Plan'}
              </button>
            </div>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Prime Benefits</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockBenefits.map((benefit) => (
              <div key={benefit.id} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start">
                  <div className="bg-blue-50 rounded-lg p-3 mr-4">
                    {benefit.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{benefit.title}</h3>
                    <p className="text-gray-600 mt-2">{benefit.description}</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center">
                  <div className={`h-3 w-3 rounded-full mr-2 ${benefit.available ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                  <span className="text-sm text-gray-500">
                    {benefit.available ? 'Available to Prime members' : 'Coming soon'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prime Exclusive Products */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Prime Exclusive Products</h2>
            <button className="text-blue-600 font-medium">View All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mockPrimeProducts.filter(p => p.isPrimeExclusive).map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(product.badge)}`}>
                      {product.badge.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-purple-600 text-white text-xs font-bold px-2 py-1 rounded">
                    PRIME EXCLUSIVE
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <span className="text-lg font-bold text-gray-900">${product.price}</span>
                    <span className="text-sm text-gray-500 line-through ml-2">${product.originalPrice}</span>
                    <span className="text-sm text-green-600 ml-2">-{product.primeDiscount}%</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{product.category}</span>
                    <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded">Prime</span>
                  </div>
                  
                  <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-2 rounded text-sm font-medium transition-colors">
                    <div className="flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      Add to Cart
                    </div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Prime Discounts */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Prime Member Discounts</h2>
            <button className="text-blue-600 font-medium">View All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mockPrimeProducts.filter(p => !p.isPrimeExclusive).map((product) => (
              <div key={product.id} className="bg-white rounded-lg shadow overflow-hidden hover:shadow-md transition-shadow">
                <div className="relative">
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-48 object-contain p-4"
                  />
                  <div className="absolute top-2 left-2">
                    <span className={`px-2 py-1 text-xs font-bold rounded ${getBadgeColor(product.badge)}`}>
                      {product.badge.toUpperCase()}
                    </span>
                  </div>
                  <div className="absolute top-2 right-2">
                    <button className="p-2 bg-white rounded-full shadow-md hover:bg-gray-100">
                      <Heart className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                    {product.primeDiscount}% OFF FOR PRIME
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="font-medium text-gray-900 mb-1 line-clamp-2">{product.name}</h3>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">{product.description}</p>
                  
                  <div className="flex items-center mb-2">
                    <div className="flex text-yellow-400">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4 w-4 ${i < Math.floor(product.rating) ? 'fill-current' : ''}`} 
                        />
                      ))}
                    </div>
                    <span className="text-xs text-blue-600 ml-1">
                      ({product.reviewCount})
                    </span>
                  </div>
                  
                  <div className="flex items-center mb-3">
                    <span className="text-lg font-bold text-gray-900">${product.price}</span>
                    <span className="text-sm text-gray-500 line-through ml-2">${product.originalPrice}</span>
                    <span className="text-sm text-green-600 ml-2">-{product.primeDiscount}%</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{product.category}</span>
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">Prime</span>
                  </div>
                  
                  <button className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 py-2 rounded text-sm font-medium transition-colors">
                    <div className="flex items-center justify-center">
                      <ShoppingCart className="h-4 w-4 mr-1" />
                      Add to Cart
                    </div>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Crown className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Prime Membership</h3>
              <p className="text-sm text-gray-600">Exclusive benefits</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Truck className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Free Shipping</h3>
              <p className="text-sm text-gray-600">On all orders</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Gift className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Exclusive Deals</h3>
              <p className="text-sm text-gray-600">Special discounts</p>
            </div>
          </div>
          <div className="flex items-center p-4 bg-white border border-gray-300 rounded-lg">
            <Play className="h-10 w-10 text-blue-600 mr-3" />
            <div>
              <h3 className="font-bold">Prime Video</h3>
              <p className="text-sm text-gray-600">Entertainment included</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// CheckIcon component
const CheckIcon = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
  </svg>
);

// Book icon component (since it's not in lucide-react)
const Book = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
  </svg>
);

export default PrimeHubPage;