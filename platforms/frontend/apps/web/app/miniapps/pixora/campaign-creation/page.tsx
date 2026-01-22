'use client';

import React, { useState } from 'react';
import { 
  Target, 
  DollarSign, 
  Calendar, 
  Users, 
  Eye, 
  TrendingUp,
  Image,
  Hash,
  MapPin,
  Clock,
  Check,
  AlertCircle,
  Info
} from 'lucide-react';

type TargetAudience = {
  ageRange: [number, number];
  gender: 'all' | 'male' | 'female' | 'other';
  interests: string[];
  location: string[];
  language: string[];
};

type BudgetSettings = {
  dailyBudget: number;
  totalBudget: number;
  schedule: {
    startDate: string;
    endDate: string;
  };
};

const CampaignCreationPage = () => {
  const [step, setStep] = useState<number>(1);
  const [campaignName, setCampaignName] = useState('');
  const [campaignType, setCampaignType] = useState<'awareness' | 'engagement' | 'traffic' | 'conversion' | null>(null);
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);
  const [targetAudience, setTargetAudience] = useState<TargetAudience>({
    ageRange: [18, 65],
    gender: 'all',
    interests: [],
    location: [],
    language: ['English']
  });
  const [budgetSettings, setBudgetSettings] = useState<BudgetSettings>({
    dailyBudget: 10,
    totalBudget: 100,
    schedule: {
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  });
  const [interestInput, setInterestInput] = useState('');

  const campaignTypes = [
    { id: 'awareness', name: 'Brand Awareness', description: 'Increase awareness of your brand or product', icon: Eye },
    { id: 'engagement', name: 'Engagement', description: 'Increase likes, comments, and shares', icon: TrendingUp },
    { id: 'traffic', name: 'Traffic', description: 'Drive traffic to your website or app', icon: Users },
    { id: 'conversion', name: 'Conversions', description: 'Drive specific actions like purchases', icon: DollarSign }
  ];

  const availableInterests = [
    'Photography', 'Travel', 'Food', 'Fashion', 'Technology', 'Fitness', 'Art', 'Music', 
    'Sports', 'Gaming', 'Business', 'Education', 'Health', 'Parenting', 'Home & Garden'
  ];

  const handleAddInterest = () => {
    if (interestInput.trim() && !targetAudience.interests.includes(interestInput.trim())) {
      setTargetAudience({
        ...targetAudience,
        interests: [...targetAudience.interests, interestInput.trim()]
      });
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (interest: string) => {
    setTargetAudience({
      ...targetAudience,
      interests: targetAudience.interests.filter(i => i !== interest)
    });
  };

  const handleNextStep = () => {
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleCreateCampaign = () => {
    alert(`Campaign "${campaignName}" created successfully!`);
    // Reset form
    setStep(1);
    setCampaignName('');
    setCampaignType(null);
    setSelectedMedia(null);
    setTargetAudience({
      ageRange: [18, 65],
      gender: 'all',
      interests: [],
      location: [],
      language: ['English']
    });
    setBudgetSettings({
      dailyBudget: 10,
      totalBudget: 100,
      schedule: {
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      }
    });
  };

  const isStepValid = (stepNum: number): boolean => {
    switch (stepNum) {
      case 1:
        return campaignName.trim() !== '' && campaignType !== null;
      case 2:
        return selectedMedia !== null;
      case 3:
        return targetAudience.interests.length > 0;
      case 4:
        return budgetSettings.dailyBudget > 0 && budgetSettings.totalBudget > 0;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-pink-100 rounded-full mr-4">
              <Target className="h-8 w-8 text-pink-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Create Campaign</h1>
              <p className="text-gray-600 mt-2">
                Create a new advertising campaign to promote your content
              </p>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3, 4].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    step >= s ? 'bg-pink-600 text-white' : 'bg-gray-200 text-gray-600'
                  }`}
                >
                  {s}
                </div>
                {s < 4 && (
                  <div
                    className={`h-1 w-16 mx-2 ${
                      step > s ? 'bg-pink-600' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900">
              {step === 1 && 'Campaign Basics'}
              {step === 2 && 'Select Media'}
              {step === 3 && 'Target Audience'}
              {step === 4 && 'Budget & Schedule'}
            </h2>
            <p className="text-gray-600">
              {step === 1 && 'Name your campaign and choose the objective'}
              {step === 2 && 'Choose the media to promote in your campaign'}
              {step === 3 && 'Define your target audience for the campaign'}
              {step === 4 && 'Set your budget and schedule for the campaign'}
            </p>
          </div>

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Campaign Name
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Enter campaign name"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Campaign Objective
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {campaignTypes.map((type) => {
                    const IconComponent = type.icon;
                    return (
                      <div
                        key={type.id}
                        onClick={() => setCampaignType(type.id as any)}
                        className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                          campaignType === type.id
                            ? 'border-pink-500 bg-pink-50'
                            : 'border-gray-200 hover:border-pink-300'
                        }`}
                      >
                        <div className="flex items-start">
                          <div className="p-2 bg-pink-100 rounded-lg mr-3">
                            <IconComponent className="h-5 w-5 text-pink-600" />
                          </div>
                          <div>
                            <h3 className="font-medium text-gray-900">{type.name}</h3>
                            <p className="text-sm text-gray-600 mt-1">{type.description}</p>
                          </div>
                          {campaignType === type.id && (
                            <div className="ml-auto p-1 bg-pink-600 rounded-full">
                              <Check className="h-4 w-4 text-white" />
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Select Media to Promote
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      onClick={() => setSelectedMedia(`media${i}`)}
                      className={`border rounded-lg overflow-hidden cursor-pointer transition-colors ${
                        selectedMedia === `media${i}`
                          ? 'border-pink-500 ring-2 ring-pink-500'
                          : 'border-gray-200 hover:border-pink-300'
                      }`}
                    >
                      <div className="bg-gray-200 border-2 border-dashed rounded-t-lg w-full h-48" />
                      <div className="p-4">
                        <h3 className="font-medium text-gray-900">Media Post {i}</h3>
                        <p className="text-sm text-gray-600">Posted 2 days ago</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Target Demographics
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Age Range</label>
                    <div className="flex items-center space-x-4">
                      <input
                        type="number"
                        min="13"
                        max="99"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                        value={targetAudience.ageRange[0]}
                        onChange={(e) => setTargetAudience({
                          ...targetAudience,
                          ageRange: [parseInt(e.target.value) || 13, targetAudience.ageRange[1]]
                        })}
                      />
                      <span className="text-gray-500">to</span>
                      <input
                        type="number"
                        min="13"
                        max="99"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                        value={targetAudience.ageRange[1]}
                        onChange={(e) => setTargetAudience({
                          ...targetAudience,
                          ageRange: [targetAudience.ageRange[0], parseInt(e.target.value) || 99]
                        })}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Gender</label>
                    <select
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      value={targetAudience.gender}
                      onChange={(e) => setTargetAudience({
                        ...targetAudience,
                        gender: e.target.value as any
                      })}
                    >
                      <option value="all">All Genders</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Interests
                </label>
                <div className="flex">
                  <input
                    type="text"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                    placeholder="Add an interest"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddInterest()}
                  />
                  <button
                    onClick={handleAddInterest}
                    className="px-4 py-2 bg-pink-600 text-white rounded-r-lg hover:bg-pink-700"
                  >
                    Add
                  </button>
                </div>
                
                <div className="mt-3 flex flex-wrap gap-2">
                  {targetAudience.interests.map((interest) => (
                    <span
                      key={interest}
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-pink-100 text-pink-800"
                    >
                      {interest}
                      <button
                        onClick={() => handleRemoveInterest(interest)}
                        className="ml-2 text-pink-600 hover:text-pink-800"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Suggested Interests</p>
                  <div className="flex flex-wrap gap-2">
                    {availableInterests.map((interest) => (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => {
                          if (!targetAudience.interests.includes(interest)) {
                            setTargetAudience({
                              ...targetAudience,
                              interests: [...targetAudience.interests, interest]
                            });
                          }
                        }}
                        className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200"
                      >
                        {interest}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  type="text"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                  placeholder="Enter location (e.g., United States, New York)"
                />
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Budget
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Daily Budget ($)</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      value={budgetSettings.dailyBudget}
                      onChange={(e) => setBudgetSettings({
                        ...budgetSettings,
                        dailyBudget: parseFloat(e.target.value) || 0
                      })}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Total Budget ($)</label>
                    <input
                      type="number"
                      min="1"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      value={budgetSettings.totalBudget}
                      onChange={(e) => setBudgetSettings({
                        ...budgetSettings,
                        totalBudget: parseFloat(e.target.value) || 0
                      })}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Schedule
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">Start Date</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      value={budgetSettings.schedule.startDate}
                      onChange={(e) => setBudgetSettings({
                        ...budgetSettings,
                        schedule: {
                          ...budgetSettings.schedule,
                          startDate: e.target.value
                        }
                      })}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm text-gray-600 mb-2">End Date</label>
                    <input
                      type="date"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                      value={budgetSettings.schedule.endDate}
                      onChange={(e) => setBudgetSettings({
                        ...budgetSettings,
                        schedule: {
                          ...budgetSettings.schedule,
                          endDate: e.target.value
                        }
                      })}
                    />
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h3 className="font-medium text-blue-900">Campaign Summary</h3>
                    <p className="text-blue-800 mt-1">
                      Your campaign will run for {Math.ceil((new Date(budgetSettings.schedule.endDate).getTime() - new Date(budgetSettings.schedule.startDate).getTime()) / (1000 * 60 * 60 * 24))} days with a daily budget of ${budgetSettings.dailyBudget} and a total budget of ${budgetSettings.totalBudget}.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-between">
            <button
              onClick={handlePrevStep}
              disabled={step === 1}
              className={`px-6 py-3 rounded-lg font-medium ${
                step === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              Previous
            </button>
            
            {step < 4 ? (
              <button
                onClick={handleNextStep}
                disabled={!isStepValid(step)}
                className={`px-6 py-3 rounded-lg font-medium ${
                  isStepValid(step)
                    ? 'bg-pink-600 text-white hover:bg-pink-700'
                    : 'bg-pink-100 text-pink-400 cursor-not-allowed'
                }`}
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleCreateCampaign}
                className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 font-medium"
              >
                Create Campaign
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignCreationPage;