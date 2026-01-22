'use client';

import React, { useState } from 'react';
import { 
  Crown, 
  DollarSign, 
  Calendar, 
  Shield, 
  Star, 
  Check, 
  AlertTriangle,
  Package,
  Zap,
  Gift,
  Users,
  RotateCcw,
  Plus
} from 'lucide-react';

const PrimeMembershipPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPlan, setSelectedPlan] = useState('annual');

  // Mock data for Prime membership
  const primeStatus = {
    isPrimeMember: true,
    membershipType: 'Annual',
    nextBillingDate: 'Jan 15, 2024',
    billingAmount: 119.99,
    benefits: [
      'Free shipping on eligible items',
      'Prime Video streaming service',
      'Prime Music',
      'Prime Reading',
      'Exclusive deals and discounts',
      'Prime Day early access',
      'Twitch Prime benefits'
    ],
    history: [
      { id: 1, date: 'Jan 15, 2023', amount: 119.99, type: 'Annual Membership' },
      { id: 2, date: 'Jan 15, 2022', amount: 119.99, type: 'Annual Membership' },
      { id: 3, date: 'Jan 15, 2021', amount: 119.99, type: 'Annual Membership' }
    ]
  };

  const planOptions = [
    {
      id: 'monthly',
      name: 'Monthly Plan',
      price: 14.99,
      description: 'Billed monthly',
      features: [
        'Free shipping on eligible items',
        'Prime Video streaming service',
        'Prime Music',
        'Prime Reading',
        'Exclusive deals and discounts'
      ]
    },
    {
      id: 'annual',
      name: 'Annual Plan',
      price: 119.99,
      description: 'Billed annually (save $60)',
      features: [
        'Free shipping on eligible items',
        'Prime Video streaming service',
        'Prime Music',
        'Prime Reading',
        'Exclusive deals and discounts',
        'Prime Day early access',
        'Twitch Prime benefits'
      ],
      popular: true
    },
    {
      id: 'student',
      name: 'Student Discount',
      price: 6.99,
      description: 'Monthly for eligible students',
      features: [
        'Free shipping on eligible items',
        'Prime Video streaming service',
        'Prime Music',
        'Prime Reading'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Prime Membership</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-6">
                <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mr-4">
                  <Crown className="h-8 w-8 text-yellow-600" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">Prime Member</h2>
                  <p className="text-sm text-gray-600">Active membership</p>
                </div>
              </div>
              
              <nav className="space-y-2">
                {[
                  { id: 'overview', label: 'Membership Overview', icon: Crown },
                  { id: 'plans', label: 'Membership Plans', icon: Star },
                  { id: 'benefits', label: 'Prime Benefits', icon: Gift },
                  { id: 'billing', label: 'Billing & Payment', icon: DollarSign },
                  { id: 'history', label: 'Membership History', icon: Calendar },
                  { id: 'referrals', label: 'Refer & Earn', icon: Users }
                ].map((item) => (
                  <button
                    key={item.id}
                    className={`w-full flex items-center px-4 py-3 rounded-lg text-left ${
                      activeTab === item.id
                        ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-500'
                        : 'hover:bg-gray-50 text-gray-700'
                    }`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <item.icon className="h-5 w-5 mr-3" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>
          
          {/* Main Content */}
          <div className="lg:col-span-3">
            {activeTab === 'overview' && (
              <div className="bg-white rounded-lg shadow p-6">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Prime Membership Overview</h2>
                    <p className="text-gray-600">Your Prime membership is active and provides you with exclusive benefits.</p>
                  </div>
                  <div className="mt-4 md:mt-0">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                      <Crown className="h-4 w-4 mr-1" />
                      Active Member
                    </span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="p-6 bg-blue-50 rounded-lg">
                    <h3 className="font-bold text-blue-900 mb-2">Current Plan</h3>
                    <p className="text-2xl font-bold text-gray-900">{primeStatus.membershipType} Plan</p>
                    <p className="text-gray-600 mt-1">Next billing: {primeStatus.nextBillingDate}</p>
                    <p className="text-gray-600">${primeStatus.billingAmount}/year</p>
                  </div>
                  
                  <div className="p-6 bg-green-50 rounded-lg">
                    <h3 className="font-bold text-green-900 mb-2">Prime Benefits</h3>
                    <p className="text-2xl font-bold text-gray-900">{primeStatus.benefits.length}+ Benefits</p>
                    <p className="text-gray-600 mt-1">Available to you as a Prime member</p>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Your Prime Benefits</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[
                      { icon: <Package className="h-6 w-6 text-blue-600" />, title: 'Free Shipping', description: 'Free delivery on millions of items' },
                      { icon: <Zap className="h-6 w-6 text-red-600" />, title: 'Prime Video', description: 'Stream thousands of movies & TV shows' },
                      { icon: <Gift className="h-6 w-6 text-green-600" />, title: 'Exclusive Deals', description: 'Special discounts for Prime members' },
                      { icon: <Star className="h-6 w-6 text-yellow-600" />, title: 'Prime Day', description: 'Exclusive access to Prime Day deals' },
                      { icon: <DollarSign className="h-6 w-6 text-purple-600" />, title: 'Prime Music', description: 'Ad-free music streaming' },
                      { icon: <BookOpen className="h-6 w-6 text-pink-600" />, title: 'Prime Reading', description: 'Thousands of books and magazines' }
                    ].map((benefit, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 text-center">
                        <div className="flex justify-center mb-3">
                          {benefit.icon}
                        </div>
                        <h4 className="font-medium text-gray-900">{benefit.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{benefit.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium">
                    Manage Membership
                  </button>
                  <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium">
                    Upgrade Plan
                  </button>
                </div>
              </div>
            )}
            
            {activeTab === 'plans' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Prime Membership Plans</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {planOptions.map((plan) => (
                    <div 
                      key={plan.id} 
                      className={`border rounded-lg p-6 ${
                        plan.popular ? 'border-yellow-500 ring-2 ring-yellow-500 ring-opacity-50 relative' : 'border-gray-200'
                      }`}
                    >
                      {plan.popular && (
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-yellow-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                          MOST POPULAR
                        </div>
                      )}
                      <h3 className="font-bold text-gray-900 text-lg mb-2">{plan.name}</h3>
                      <p className="text-gray-600 mb-4">{plan.description}</p>
                      
                      <div className="mb-6">
                        <span className="text-3xl font-bold text-gray-900">${plan.price}</span>
                        <span className="text-gray-600">/{plan.id === 'annual' ? 'year' : 'month'}</span>
                      </div>
                      
                      <ul className="space-y-3 mb-6">
                        {plan.features.map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="h-5 w-5 text-green-600 mt-0.5 mr-2 flex-shrink-0" />
                            <span className="text-gray-700">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      
                      <button 
                        className={`w-full py-3 rounded-lg font-medium ${
                          plan.popular 
                            ? 'bg-yellow-500 hover:bg-yellow-600 text-gray-900' 
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {plan.id === 'annual' ? 'Continue with Annual' : 'Start Free Trial'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'benefits' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Prime Benefits</h2>
                
                <div className="space-y-6">
                  <div className="p-6 bg-blue-50 rounded-lg">
                    <div className="flex items-start">
                      <Package className="h-8 w-8 text-blue-600 mt-1 mr-4" />
                      <div>
                        <h3 className="font-bold text-blue-900 text-lg mb-2">Free Shipping</h3>
                        <p className="text-gray-700 mb-3">
                          Get FREE delivery on millions of items with no minimum purchase required. 
                          Plus, get FREE same-day, one-day, and two-day delivery on eligible items.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-1">
                          <li>FREE shipping on eligible items</li>
                          <li>Same-Day Delivery in select areas</li>
                          <li>One-Day and Two-Day Delivery</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-red-50 rounded-lg">
                    <div className="flex items-start">
                      <Zap className="h-8 w-8 text-red-600 mt-1 mr-4" />
                      <div>
                        <h3 className="font-bold text-red-900 text-lg mb-2">Prime Video</h3>
                        <p className="text-gray-700 mb-3">
                          Stream thousands of hit movies, TV shows, and award-winning Amazon Originals.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-1">
                          <li>Unlimited streaming of movies and TV shows</li>
                          <li>Ad-free viewing experience</li>
                          <li>Download and watch offline</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-green-50 rounded-lg">
                    <div className="flex items-start">
                      <Gift className="h-8 w-8 text-green-600 mt-1 mr-4" />
                      <div>
                        <h3 className="font-bold text-green-900 text-lg mb-2">Exclusive Deals</h3>
                        <p className="text-gray-700 mb-3">
                          Access to exclusive deals and early access to Lightning Deals.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-1">
                          <li>Early access to deals</li>
                          <li>Exclusive member pricing</li>
                          <li>Prime Day deals</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 bg-yellow-50 rounded-lg">
                    <div className="flex items-start">
                      <Star className="h-8 w-8 text-yellow-600 mt-1 mr-4" />
                      <div>
                        <h3 className="font-bold text-yellow-900 text-lg mb-2">Prime Music</h3>
                        <p className="text-gray-700 mb-3">
                          Ad-free music streaming with access to over 100 million songs.
                        </p>
                        <ul className="list-disc list-inside text-gray-700 space-y-1">
                          <li>Over 100 million songs</li>
                          <li>Ad-free listening</li>
                          <li>Download for offline listening</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {activeTab === 'billing' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Billing & Payment</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                  <div className="p-6 bg-gray-50 rounded-lg">
                    <h3 className="font-bold text-gray-900 mb-4">Current Plan</h3>
                    <p className="text-lg font-bold text-gray-900">{primeStatus.membershipType} Plan</p>
                    <p className="text-gray-600 mt-2">${primeStatus.billingAmount}/year</p>
                    <p className="text-gray-600">Next billing: {primeStatus.nextBillingDate}</p>
                  </div>
                  
                  <div className="p-6 bg-gray-50 rounded-lg">
                    <h3 className="font-bold text-gray-900 mb-4">Payment Method</h3>
                    <p className="text-gray-600">Credit Card ending in 1234</p>
                    <p className="text-gray-600">Expires 12/25</p>
                  </div>
                </div>
                
                <div className="mb-8">
                  <h3 className="font-bold text-gray-900 mb-4">Billing History</h3>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {primeStatus.history.map((item) => (
                          <tr key={item.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.date}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.type}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${item.amount.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="flex space-x-3">
                  <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium">
                    Update Payment Method
                  </button>
                  <button className="border border-gray-300 text-gray-700 px-6 py-3 rounded-lg font-medium">
                    Change Plan
                  </button>
                </div>
              </div>
            )}
            
            {activeTab === 'history' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Membership History</h2>
                
                <div className="space-y-6">
                  {primeStatus.history.map((item, index) => (
                    <div key={item.id} className="flex items-center border-b border-gray-200 pb-4 last:border-0 last:pb-0">
                      <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mr-4">
                        <Calendar className="h-6 w-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{item.type}</h3>
                        <p className="text-gray-600">{item.date}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">${item.amount.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {activeTab === 'referrals' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-6">Refer & Earn</h2>
                
                <div className="text-center p-8 bg-yellow-50 rounded-lg mb-6">
                  <Gift className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Earn $5 off your next purchase</h3>
                  <p className="text-gray-600 mb-4">
                    Share your unique referral link with friends and family. 
                    When they sign up for Prime, you'll both get $5 off your next purchase.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <input
                      type="text"
                      value="https://www.nexmart.com/prime/ref/ABC123"
                      readOnly
                      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm"
                    />
                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium">
                      Copy Link
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Users className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">12</p>
                    <p className="text-gray-600">Friends Referred</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <DollarSign className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">$60</p>
                    <p className="text-gray-600">Earned</p>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Check className="h-10 w-10 text-gray-600 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-gray-900">8</p>
                    <p className="text-gray-600">Active</p>
                  </div>
                </div>
                
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex">
                    <AlertTriangle className="h-5 w-5 text-blue-600 mr-2 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">Referral Terms</h4>
                      <p className="text-sm text-blue-800 mt-1">
                        Your referral credit will be applied to your account after your friend completes 
                        their first purchase. Credits can be used towards any purchase on NexMart.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrimeMembershipPage;