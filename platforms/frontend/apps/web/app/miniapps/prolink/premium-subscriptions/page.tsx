'use client';

import React, { useState } from 'react';
import { 
  Crown, 
  Star, 
  CheckCircle, 
  Users, 
  TrendingUp, 
  Zap,
  CreditCard,
  DollarSign,
  Calendar,
  Shield,
  Award,
  Package,
  Settings,
  Bell,
  Mail,
  BarChart3
} from 'lucide-react';

type SubscriptionPlan = {
  id: string;
  name: string;
  price: number;
  period: string;
  features: string[];
  popular: boolean;
  icon: React.ReactNode;
};

type Subscription = {
  id: string;
  planName: string;
  price: number;
  period: string;
  status: 'active' | 'expired' | 'cancelled';
  startDate: string;
  endDate: string;
  nextBilling: string;
  paymentMethod: string;
};

const PremiumSubscriptionsPage = () => {
  const [activeTab, setActiveTab] = useState<'plans' | 'my-subscriptions'>('plans');
  const [currentPlan, setCurrentPlan] = useState<string | null>('pro');

  const subscriptionPlans: SubscriptionPlan[] = [
    {
      id: 'free',
      name: 'Basic',
      price: 0,
      period: 'month',
      features: [
        '100 connections',
        'Basic search filters',
        'Standard messaging',
        '1 newsletter per month',
        'Basic analytics'
      ],
      popular: false,
      icon: <Users className="h-6 w-6" />
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 29.99,
      period: 'month',
      features: [
        'Unlimited connections',
        'Advanced search filters',
        'Priority messaging',
        '5 newsletters per month',
        'Advanced analytics',
        'Lead generation tools',
        'Campaign creation'
      ],
      popular: true,
      icon: <Star className="h-6 w-6" />
    },
    {
      id: 'business',
      name: 'Business',
      price: 79.99,
      period: 'month',
      features: [
        'Everything in Pro',
        'Team collaboration',
        'Custom analytics',
        'Unlimited newsletters',
        'Lead gen forms',
        'Premium support',
        'Custom integrations'
      ],
      popular: false,
      icon: <Award className="h-6 w-6" />
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: 199.99,
      period: 'month',
      features: [
        'Everything in Business',
        'Dedicated account manager',
        'Custom API access',
        'SSO integration',
        'Advanced security',
        'White-label options',
        'Custom contracts'
      ],
      popular: false,
      icon: <Shield className="h-6 w-6" />
    }
  ];

  const userSubscriptions: Subscription[] = [
    {
      id: '1',
      planName: 'Pro Plan',
      price: 29.99,
      period: 'monthly',
      status: 'active',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      nextBilling: '2024-02-01',
      paymentMethod: 'Visa ending in 1234'
    },
    {
      id: '2',
      planName: 'Business Plan',
      price: 79.99,
      period: 'monthly',
      status: 'active',
      startDate: '2024-01-01',
      endDate: '2024-12-31',
      nextBilling: '2024-02-01',
      paymentMethod: 'Mastercard ending in 5678'
    }
  ];

  const handleSubscribe = (planId: string) => {
    alert(`Subscribing to ${planId} plan`);
    setCurrentPlan(planId);
  };

  const handleCancel = (subscriptionId: string) => {
    if (window.confirm('Are you sure you want to cancel this subscription?')) {
      alert(`Subscription ${subscriptionId} cancelled`);
    }
  };

  const handleUpgrade = (planId: string) => {
    alert(`Upgrading to ${planId} plan`);
    setCurrentPlan(planId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <Crown className="h-8 w-8 text-yellow-500 mr-3" />
            Premium Subscriptions
          </h1>
          <p className="text-gray-600 mt-2">
            Choose the right plan for your professional networking needs
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-yellow-100 rounded-full">
                <Crown className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Current Plan</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {currentPlan ? subscriptionPlans.find(p => p.id === currentPlan)?.name : 'Basic'}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <DollarSign className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Monthly Cost</p>
                <p className="text-2xl font-semibold text-gray-900">
                  ${currentPlan ? subscriptionPlans.find(p => p.id === currentPlan)?.price || 0 : 0}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full">
                <Calendar className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Next Billing</p>
                <p className="text-2xl font-semibold text-gray-900">Feb 1</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-full">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Active Benefits</p>
                <p className="text-2xl font-semibold text-gray-900">12</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-8">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'plans'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('plans')}
          >
            Subscription Plans
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'my-subscriptions'
                ? 'border-b-2 border-blue-500 text-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('my-subscriptions')}
          >
            My Subscriptions
          </button>
        </div>

        {activeTab === 'plans' ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
            {subscriptionPlans.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white rounded-lg shadow-sm border ${
                  plan.popular ? 'border-yellow-300 ring-2 ring-yellow-100' : 'border-gray-200'
                } p-6 relative`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <span className="bg-yellow-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                      MOST POPULAR
                    </span>
                  </div>
                )}
                
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center">
                    <div className={`p-2 rounded-full ${
                      plan.id === 'pro' ? 'bg-yellow-100 text-yellow-600' :
                      plan.id === 'business' ? 'bg-blue-100 text-blue-600' :
                      plan.id === 'enterprise' ? 'bg-purple-100 text-purple-600' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {plan.icon}
                    </div>
                    <h3 className="ml-3 text-xl font-bold text-gray-900">{plan.name}</h3>
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900">${plan.price}</span>
                    <span className="text-gray-600 ml-1">/{plan.period}</span>
                  </div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>
                
                <button
                  onClick={() => handleSubscribe(plan.id)}
                  className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-colors ${
                    plan.id === 'pro'
                      ? 'bg-yellow-500 hover:bg-yellow-600'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {currentPlan === plan.id ? 'Current Plan' : 'Subscribe Now'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">My Subscriptions</h2>
              <p className="text-gray-600 mt-1">Manage your active subscriptions</p>
            </div>
            
            <div className="divide-y divide-gray-200">
              {userSubscriptions.map((subscription) => (
                <div key={subscription.id} className="p-6">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="mb-4 md:mb-0">
                      <h3 className="text-lg font-medium text-gray-900">{subscription.planName}</h3>
                      <p className="text-gray-600">
                        ${subscription.price}/{subscription.period}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                        <span>Start: {subscription.startDate}</span>
                        <span>End: {subscription.endDate}</span>
                        <span>Next billing: {subscription.nextBilling}</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          subscription.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : subscription.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {subscription.status.charAt(0).toUpperCase() + subscription.status.slice(1)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => handleUpgrade(subscription.planName.toLowerCase().split(' ')[0])}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                      >
                        Upgrade
                      </button>
                      <button
                        onClick={() => handleCancel(subscription.id)}
                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <div className="flex items-center text-sm text-gray-500">
                      <CreditCard className="h-4 w-4 mr-2" />
                      Payment method: {subscription.paymentMethod}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="p-6 bg-gray-50 border-t border-gray-200">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Subscription Benefits</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Unlimited connections</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Advanced analytics</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Priority messaging</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Lead generation tools</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Campaign creation</span>
                </div>
                <div className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 mr-2 flex-shrink-0" />
                  <span className="text-gray-700">Premium support</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Upgrade to Premium?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-blue-100 rounded-full mr-4">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Enhanced Visibility</h3>
              </div>
              <p className="text-gray-600">
                Get featured in search results, receive more connection requests, and increase your profile views.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-green-100 rounded-full mr-4">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Unlimited Connections</h3>
              </div>
              <p className="text-gray-600">
                Connect with as many professionals as you want without hitting the connection limit.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-purple-100 rounded-full mr-4">
                  <BarChart3 className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Advanced Analytics</h3>
              </div>
              <p className="text-gray-600">
                Track your profile performance, connection rates, and engagement metrics in detail.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-yellow-100 rounded-full mr-4">
                  <Zap className="h-6 w-6 text-yellow-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Priority Messaging</h3>
              </div>
              <p className="text-gray-600">
                Send messages to anyone, even if you're not connected, with premium messaging features.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-red-100 rounded-full mr-4">
                  <Package className="h-6 w-6 text-red-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Lead Generation</h3>
              </div>
              <p className="text-gray-600">
                Create custom forms to capture leads directly from your profile and content.
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
              <div className="flex items-center mb-4">
                <div className="p-3 bg-indigo-100 rounded-full mr-4">
                  <Award className="h-6 w-6 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Exclusive Features</h3>
              </div>
              <p className="text-gray-600">
                Access premium tools like campaign creation, advanced search filters, and more.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PremiumSubscriptionsPage;