'use client';

import { useState } from 'react';
import { Search, MessageCircle, Phone, Mail, HelpCircle, Star, ChevronRight, FileText, Shield, Users, Clock } from 'lucide-react';

export default function HelpSupportPage() {
  const [searchQuery, setSearchQuery] = useState('');
  
  const faqs = [
    {
      id: 1,
      question: "How do I create a new chat?",
      answer: "To create a new chat, tap on the chat icon in the bottom navigation bar, then tap the 'New Chat' button in the top right corner."
    },
    {
      id: 2,
      question: "How can I join a community?",
      answer: "You can join communities by tapping on the Communities tab and browsing available communities. Tap 'Join' on any community you'd like to be part of."
    },
    {
      id: 3,
      question: "How do I change my privacy settings?",
      answer: "Go to Settings > Privacy & Security to adjust your privacy preferences including who can see your profile photo, status, and more."
    },
    {
      id: 4,
      question: "How do I block a contact?",
      answer: "Open the chat with the contact, tap on their name/profile, and select 'Block Contact' from the options."
    }
  ];

  const supportOptions = [
    {
      id: 1,
      title: "Contact Support",
      description: "Get help from our support team",
      icon: <MessageCircle className="w-6 h-6" />,
      color: "text-blue-500"
    },
    {
      id: 2,
      title: "Call Us",
      description: "Speak directly with a support agent",
      icon: <Phone className="w-6 h-6" />,
      color: "text-green-500"
    },
    {
      id: 3,
      title: "Email Us",
      description: "Send us an email with your query",
      icon: <Mail className="w-6 h-6" />,
      color: "text-purple-500"
    },
    {
      id: 4,
      title: "Report a Problem",
      description: "Report technical issues or bugs",
      icon: <Shield className="w-6 h-6" />,
      color: "text-red-500"
    }
  ];

  const filteredFaqs = faqs.filter(faq => 
    faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center">
        <button className="p-2 -ml-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-semibold ml-2">Help & Support</h1>
      </div>

      <div className="p-4">
        {/* Search Bar */}
        <div className="relative mb-4">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search help topics..."
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none transition"
          />
        </div>

        {/* Support Options */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Contact Support</h2>
            <p className="text-gray-500 text-sm mt-1">Get help with your account</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            {supportOptions.map((option) => (
              <div key={option.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center">
                  <div className={`p-2 rounded-lg bg-gray-100 mr-3 ${option.color}`}>
                    {option.icon}
                  </div>
                  <div>
                    <div className="font-medium">{option.title}</div>
                    <div className="text-sm text-gray-500">{option.description}</div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center">
              <HelpCircle className="w-5 h-5 text-gray-500 mr-2" />
              <h2 className="text-lg font-semibold">Frequently Asked Questions</h2>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredFaqs.length > 0 ? (
              filteredFaqs.map((faq) => (
                <div key={faq.id} className="p-4">
                  <h3 className="font-medium text-gray-900">{faq.question}</h3>
                  <p className="text-gray-600 mt-2">{faq.answer}</p>
                </div>
              ))
            ) : (
              <div className="p-6 text-center">
                <HelpCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No FAQs match your search</p>
              </div>
            )}
          </div>
        </div>

        {/* Help Resources */}
        <div className="bg-white rounded-lg shadow-sm">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Help Resources</h2>
            <p className="text-gray-500 text-sm mt-1">Additional resources to help you</p>
          </div>
          
          <div className="divide-y divide-gray-200">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-gray-100 mr-3 text-blue-500">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium">User Guide</div>
                  <div className="text-sm text-gray-500">Learn how to use Pinglo</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-gray-100 mr-3 text-green-500">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium">Community Forum</div>
                  <div className="text-sm text-gray-500">Discuss with other users</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
            
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center">
                <div className="p-2 rounded-lg bg-gray-100 mr-3 text-yellow-500">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-medium">24/7 Support</div>
                  <div className="text-sm text-gray-500">We're always here to help</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </div>
          </div>
        </div>

        {/* Rating Section */}
        <div className="mt-6 bg-white rounded-lg shadow-sm p-4">
          <h2 className="text-lg font-semibold mb-3">Rate Your Support Experience</h2>
          <div className="flex justify-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} className="text-gray-300 hover:text-yellow-400 focus:outline-none">
                <Star className="w-8 h-8" fill="currentColor" />
              </button>
            ))}
          </div>
          <p className="text-center text-gray-500 text-sm mt-2">Help us improve our support services</p>
        </div>
      </div>
    </div>
  );
}