'use client';

import React, { useState } from 'react';
import { Crown, Star, Sparkles, Zap, Coffee, Gift, Users, TrendingUp, Check, Award } from 'lucide-react';

// Mock data for premium tiers
const premiumTiers = [
  {
    id: 'basic',
    name: 'HiveSphere Basic',
    description: 'Essential premium features',
    price: 0,
    features: [
      'Ad-free browsing',
      'Access to premium communities',
      'Special badges on comments',
      'Monthly karma bonus'
    ],
    isPopular: false,
  },
  {
    id: 'gold',
    name: 'HiveSphere Gold',
    description: 'Enhanced experience',
    price: 4.99,
    features: [
      'All Basic features',
      'Ad-free browsing',
      'Premium badge on profile',
      'Custom awards',
      'Karma bonus',
      'Early access to new features'
    ],
    isPopular: true,
  },
  {
    id: 'platinum',
    name: 'HiveSphere Platinum',
    description: 'Ultimate experience',
    price: 9.99,
    features: [
      'All Gold features',
      'Exclusive content',
      'Priority customer support',
      'Special HiveSphere swag',
      'Double karma bonus',
      'Unlimited custom awards'
    ],
    isPopular: false,
  },
  {
    id: 'diamond',
    name: 'HiveSphere Diamond',
    description: 'Premium experience',
    price: 24.99,
    features: [
      'All Platinum features',
      'VIP customer support',
      'HiveSphere ambassador status',
      'Exclusive events access',
      'Triple karma bonus',
      'Personal account manager'
    ],
    isPopular: false,
  }
];

const premiumBenefits = [
  {
    title: 'Ad-Free Experience',
    description: 'Enjoy HiveSphere without interruptions',
    icon: <Sparkles className="h-6 w-6 text-yellow-500" />
  },
  {
    title: 'Exclusive Communities',
    description: 'Access to premium-only communities',
    icon: <Users className="h-6 w-6 text-purple-500" />
  },
  {
    title: 'Special Badges',
    description: 'Stand out with premium badges',
    icon: <Award className="h-6 w-6 text-blue-500" />
  },
  {
    title: 'Karma Bonus',
    description: 'Earn extra karma on your posts',
    icon: <TrendingUp className="h-6 w-6 text-green-500" />
  }
];

const PremiumPage = () => {
  const [selectedTier, setSelectedTier] = useState('gold');
  const [billingCycle, setBillingCycle] = useState('monthly');

  const selectedTierData = premiumTiers.find(tier => tier.id === selectedTier) || premiumTiers[1];

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-3 rounded-full">
            <Crown className="h-10 w-10 text-white" />
          </div>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
          Upgrade to Premium
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Unlock exclusive features and support HiveSphere with a premium subscription
        </p>
      </div>

      {/* Billing Cycle Selector */}
      <div className="flex justify-center mb-8">
        <div className="inline-flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setBillingCycle('monthly')}
            className={`px-6 py-2 rounded-md text-sm font-medium ${
              billingCycle === 'monthly'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setBillingCycle('annual')}
            className={`px-6 py-2 rounded-md text-sm font-medium ${
              billingCycle === 'annual'
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Annual (Save 20%)
          </button>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {premiumBenefits.map((benefit, index) => (
          <div key={index} className="bg-white border border-gray-300 rounded-lg p-6 text-center">
            <div className="flex justify-center mb-4">
              {benefit.icon}
            </div>
            <h3 className="font-medium text-gray-900 mb-2">{benefit.title}</h3>
            <p className="text-sm text-gray-600">{benefit.description}</p>
          </div>
        ))}
      </div>

      {/* Tier Selection */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Choose Your Plan</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {premiumTiers.map((tier) => (
            <div
              key={tier.id}
              className={`border rounded-xl p-6 cursor-pointer transition-all ${
                selectedTier === tier.id
                  ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/20'
                  : 'border-gray-300 hover:border-gray-400'
              } ${tier.isPopular ? 'relative' : ''}`}
              onClick={() => setSelectedTier(tier.id)}
            >
              {tier.isPopular && (
                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-4 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div className="text-center">
                <h3 className="text-lg font-bold text-gray-900">{tier.name}</h3>
                <p className="text-gray-600 text-sm mt-1">{tier.description}</p>
                <div className="mt-4">
                  <span className="text-3xl font-bold text-gray-900">
                    ${tier.price}
                  </span>
                  <span className="text-gray-600">/month</span>
                </div>
                <ul className="mt-6 space-y-3">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-center">
                      <Check className="h-5 w-5 text-green-500 mr-2" />
                      <span className="text-sm text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                <button
                  className={`mt-6 w-full py-3 rounded-lg font-medium ${
                    selectedTier === tier.id
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-900 hover:bg-gray-200'
                  }`}
                >
                  {selectedTier === tier.id ? 'Selected' : 'Select Plan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Plan Summary */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white text-center">
        <h3 className="text-xl font-bold mb-2">You've selected: {selectedTierData.name}</h3>
        <p className="mb-4">
          {billingCycle === 'annual' 
            ? `Save 20% with annual billing: $${(selectedTierData.price * 12 * 0.8).toFixed(2)}/year` 
            : `Billed monthly: $${selectedTierData.price}/month`}
        </p>
        <button className="bg-white text-blue-600 hover:bg-gray-100 font-bold py-3 px-8 rounded-lg">
          Continue to Payment
        </button>
        <p className="text-blue-100 text-sm mt-3">
          Your subscription will auto-renew. Cancel anytime.
        </p>
      </div>

      {/* FAQ Section */}
      <div className="mt-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
        <div className="space-y-4">
          <div className="border border-gray-300 rounded-lg p-4">
            <h3 className="font-medium text-gray-900">What is HiveSphere Premium?</h3>
            <p className="text-gray-600 mt-2">
              HiveSphere Premium is a subscription that gives you access to special features and helps support the platform.
            </p>
          </div>
          <div className="border border-gray-300 rounded-lg p-4">
            <h3 className="font-medium text-gray-900">Can I cancel my subscription anytime?</h3>
            <p className="text-gray-600 mt-2">
              Yes, you can cancel your subscription at any time. Your premium benefits will remain active until the end of your current billing period.
            </p>
          </div>
          <div className="border border-gray-300 rounded-lg p-4">
            <h3 className="font-medium text-gray-900">What is the difference between the tiers?</h3>
            <p className="text-gray-600 mt-2">
              Each tier offers progressively more benefits. The Gold tier is perfect for most users, while Platinum and Diamond offer additional perks for power users.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumPage;