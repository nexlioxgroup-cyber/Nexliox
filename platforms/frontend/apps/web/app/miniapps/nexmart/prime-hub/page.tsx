'use client';

import React, { useState } from 'react';
import { Star, Play, BookOpen, Music, Speaker, Package, Heart, ShoppingCart, ArrowRight, Gift, Clock, MapPin } from 'lucide-react';

interface PrimeBenefit {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
}

interface PrimeContent {
  id: number;
  title: string;
  type: string;
  image: string;
  rating: number;
}

const PrimeHub = () => {
  const [activeTab, setActiveTab] = useState('benefits'); // benefits, video, books, music, devices

  const primeBenefits: PrimeBenefit[] = [
    {
      id: 1,
      title: 'Free & Fast Shipping',
      description: 'Unlimited FREE One-Day, Two-Day and Standard delivery on eligible items',
      icon: <Package className="h-8 w-8 text-blue-500" />
    },
    {
      id: 2,
      title: 'Prime Video',
      description: 'Watch award-winning Prime Originals, plus thousands of movies and TV shows',
      icon: <Play className="h-8 w-8 text-blue-500" />
    },
    {
      id: 3,
      title: 'Prime Reading',
      description: 'Access to thousands of books, magazines, and comics',
      icon: <BookOpen className="h-8 w-8 text-blue-500" />
    },
    {
      id: 4,
      title: 'Prime Music',
      description: 'Ad-free music streaming with millions of songs',
      icon: <Music className="h-8 w-8 text-blue-500" />
    },
    {
      id: 5,
      title: 'Prime Gaming',
      description: 'Free games, in-game loot, and a free Twitch subscription',
      icon: <Gift className="h-8 w-8 text-blue-500" />
    },
    {
      id: 6,
      title: 'Prime Early Access',
      description: 'Exclusive deals up to 36 hours before Black Friday',
      icon: <Clock className="h-8 w-8 text-blue-500" />
    }
  ];

  const primeVideoContent: PrimeContent[] = [
    {
      id: 1,
      title: 'The Lord of the Rings: The Rings of Power',
      type: 'Series',
      image: 'https://via.placeholder.com/300x169/1a202c/ffffff?text=LOTR',
      rating: 4.5
    },
    {
      id: 2,
      title: 'The Boys',
      type: 'Series',
      image: 'https://via.placeholder.com/300x169/1a202c/ffffff?text=The+Boys',
      rating: 4.7
    },
    {
      id: 3,
      title: 'The Marvelous Mrs. Maisel',
      type: 'Series',
      image: 'https://via.placeholder.com/300x169/1a202c/ffffff?text=Maisel',
      rating: 4.6
    },
    {
      id: 4,
      title: 'Coming 2 America',
      type: 'Movie',
      image: 'https://via.placeholder.com/300x169/1a202c/ffffff?text=America',
      rating: 4.2
    }
  ];

  const primeBooks: PrimeContent[] = [
    {
      id: 1,
      title: 'The Midnight Library',
      type: 'Book',
      image: 'https://via.placeholder.com/150x200/1a202c/ffffff?text=Book',
      rating: 4.3
    },
    {
      id: 2,
      title: 'Project Hail Mary',
      type: 'Book',
      image: 'https://via.placeholder.com/150x200/1a202c/ffffff?text=Book',
      rating: 4.8
    },
    {
      id: 3,
      title: 'Klara and the Sun',
      type: 'Book',
      image: 'https://via.placeholder.com/150x200/1a202c/ffffff?text=Book',
      rating: 4.1
    },
    {
      id: 4,
      title: 'The Four Winds',
      type: 'Book',
      image: 'https://via.placeholder.com/150x200/1a202c/ffffff?text=Book',
      rating: 4.4
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Prime Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="bg-yellow-400 text-blue-900 font-bold text-xl px-3 py-1 rounded mr-4">PRIME</div>
              <h1 className="text-2xl font-bold">Your Prime Membership</h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm">Expires on</p>
                <p className="font-semibold">Dec 15, 2024</p>
              </div>
              <button className="bg-yellow-400 text-blue-900 font-semibold px-6 py-2 rounded hover:bg-yellow-500 transition-colors">
                Renew
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            className={`py-3 px-6 font-medium text-sm border-b-2 ${
              activeTab === 'benefits'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('benefits')}
          >
            Benefits
          </button>
          <button
            className={`py-3 px-6 font-medium text-sm border-b-2 ${
              activeTab === 'video'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('video')}
          >
            Video
          </button>
          <button
            className={`py-3 px-6 font-medium text-sm border-b-2 ${
              activeTab === 'books'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('books')}
          >
            Reading
          </button>
          <button
            className={`py-3 px-6 font-medium text-sm border-b-2 ${
              activeTab === 'music'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('music')}
          >
            Music
          </button>
          <button
            className={`py-3 px-6 font-medium text-sm border-b-2 ${
              activeTab === 'devices'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('devices')}
          >
            Devices
          </button>
        </div>

        {/* Benefits Tab */}
        {activeTab === 'benefits' && (
          <div>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Prime Benefits</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {primeBenefits.map((benefit) => (
                  <div key={benefit.id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="flex items-start">
                      <div className="bg-blue-50 p-3 rounded-lg mr-4">
                        {benefit.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900 mb-2">{benefit.title}</h3>
                        <p className="text-gray-600">{benefit.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Your Prime Benefits Summary</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">12M+</div>
                  <div className="text-gray-600">Items with FREE delivery</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">1000+</div>
                  <div className="text-gray-600">Movies & TV shows</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">2000+</div>
                  <div className="text-gray-600">Books & magazines</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Video Tab */}
        {activeTab === 'video' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Prime Video</h2>
              <button className="flex items-center text-blue-600 hover:text-blue-800">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {primeVideoContent.map((content) => (
                <div key={content.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <div className="relative">
                    <img 
                      src={content.image} 
                      alt={content.title} 
                      className="w-full h-48 object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-yellow-400 text-blue-900 text-xs font-bold px-2 py-1 rounded flex items-center">
                      <Star className="h-3 w-3 mr-1" />
                      {content.rating}
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1">{content.title}</h3>
                    <p className="text-sm text-gray-500 mb-2">{content.type}</p>
                    <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors">
                      Watch Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Books Tab */}
        {activeTab === 'books' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Prime Reading</h2>
              <button className="flex items-center text-blue-600 hover:text-blue-800">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {primeBooks.map((book) => (
                <div key={book.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                  <img 
                    src={book.image} 
                    alt={book.title} 
                    className="w-full h-40 object-cover"
                  />
                  <div className="p-3">
                    <h3 className="font-medium text-sm text-gray-900 truncate">{book.title}</h3>
                    <div className="flex items-center mt-1">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span className="text-xs text-gray-500 ml-1">{book.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Devices Tab */}
        {activeTab === 'devices' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Prime Devices</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-semibold text-lg">Amazon Echo Dot</h3>
                    <p className="text-gray-600">Smart speaker with Alexa</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-900">$49.99</span>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    Add to Cart
                  </button>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-semibold text-lg">Amazon Fire TV Stick</h3>
                    <p className="text-gray-600">Stream 4K Ultra HD content</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-900">$39.99</span>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    Add to Cart
                  </button>
                </div>
              </div>
              
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <div className="flex items-center mb-4">
                  <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                  <div className="ml-4">
                    <h3 className="font-semibold text-lg">Kindle Paperwhite</h3>
                    <p className="text-gray-600">Waterproof e-reader</p>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-900">$139.99</span>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                    Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PrimeHub;