'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  Shield, 
  User, 
  Lock, 
  CheckCircle, 
  ExternalLink,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

const TermsPrivacyPage = () => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>('terms');
  const [expandedSections, setExpandedSections] = useState<number[]>([]);

  const toggleSection = (index: number) => {
    if (expandedSections.includes(index)) {
      setExpandedSections(expandedSections.filter(i => i !== index));
    } else {
      setExpandedSections([...expandedSections, index]);
    }
  };

  const termsContent = [
    {
      title: "Acceptance of Terms",
      content: "By accessing and using this application, you accept and agree to be bound by the terms and provisions of this agreement. If you do not agree to abide by these terms, you are not authorized to use this application."
    },
    {
      title: "User Responsibilities",
      content: "You are responsible for maintaining the confidentiality of your account and password and for restricting access to your computer. You agree to accept responsibility for all activities that occur under your account or password."
    },
    {
      title: "Prohibited Activities",
      content: "You agree not to use the service to: upload, post, email, or otherwise transmit any material that is unlawful, harmful, threatening, abusive, harassing, tortuous, defamatory, vulgar, obscene, libelous, invasive of another's privacy, or is harmful to minors in any way."
    },
    {
      title: "Account Termination",
      content: "We may, in our sole discretion, terminate or suspend your account and refuse any and all current or future use of our service for any reason at any time. Such termination of the service will cause the deletion of your posted content and account information."
    },
    {
      title: "Limitation of Liability",
      content: "In no event shall our company, its directors, employees, or agents be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses."
    }
  ];

  const privacyContent = [
    {
      title: "Information We Collect",
      content: "We collect information you provide directly to us, such as when you create an account, update your profile, or communicate with other users. This includes your name, email address, phone number, profile picture, and any other information you choose to provide."
    },
    {
      title: "How We Use Your Information",
      content: "We use the information we collect to provide, maintain, and improve our services, to communicate with you, to ensure the security of our services, and to comply with legal obligations. We may also use your information to send you marketing communications."
    },
    {
      title: "Data Security",
      content: "We implement appropriate security measures to protect against unauthorized access, alteration, disclosure, or destruction of your personal information. However, no method of transmission over the internet or method of electronic storage is 100% secure."
    },
    {
      title: "Data Sharing",
      content: "We do not share your personal information with third parties except as described in this privacy policy. We may share your information with service providers who perform services on our behalf, or when required by law."
    },
    {
      title: "Your Rights",
      content: "You have the right to access, update, or delete your personal information at any time. You may also object to the processing of your personal information or request that we restrict the processing of your personal information."
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full mr-4">
              <FileText className="h-8 w-8 text-green-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Terms & Privacy</h1>
              <p className="text-gray-600 mt-2">
                Understand our terms of service and privacy policy
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'terms'
                ? 'border-b-2 border-green-500 text-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('terms')}
          >
            Terms of Service
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ml-4 ${
              activeTab === 'privacy'
                ? 'border-b-2 border-green-500 text-green-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('privacy')}
          >
            Privacy Policy
          </button>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'terms' ? (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Terms of Service</h2>
                <p className="text-gray-600">
                  Last updated: January 15, 2024
                </p>
              </div>
              
              <div className="space-y-4">
                {termsContent.map((section, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <button
                      className="flex items-center justify-between w-full text-left"
                      onClick={() => toggleSection(index)}
                    >
                      <h3 className="font-semibold text-gray-900 flex items-center">
                        <span className="mr-2">{index + 1}.</span>
                        {section.title}
                      </h3>
                      {expandedSections.includes(index) ? (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      )}
                    </button>
                    
                    {expandedSections.includes(index) && (
                      <div className="mt-3 pl-7">
                        <p className="text-gray-700">{section.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Privacy Policy</h2>
                <p className="text-gray-600">
                  Last updated: January 15, 2024
                </p>
              </div>
              
              <div className="space-y-4">
                {privacyContent.map((section, index) => (
                  <div key={index} className="border-b border-gray-200 pb-4 last:border-b-0">
                    <button
                      className="flex items-center justify-between w-full text-left"
                      onClick={() => toggleSection(index)}
                    >
                      <h3 className="font-semibold text-gray-900 flex items-center">
                        <span className="mr-2">{index + 1}.</span>
                        {section.title}
                      </h3>
                      {expandedSections.includes(index) ? (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      )}
                    </button>
                    
                    {expandedSections.includes(index) && (
                      <div className="mt-3 pl-7">
                        <p className="text-gray-700">{section.content}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button className="flex-1 py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
            Accept Terms & Privacy
          </button>
          <button className="flex-1 py-3 px-4 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-50 font-medium">
            Download PDF
          </button>
        </div>

        {/* Info Section */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-medium text-blue-900">Important Information</h3>
              <p className="text-blue-800 mt-1">
                By using our service, you acknowledge that you have read, understood, and agree to be bound by these terms and privacy policy. 
                These terms may be updated periodically, and continued use of the service constitutes acceptance of any changes.
              </p>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="mt-6 bg-gray-50 border border-gray-200 rounded-lg p-6">
          <h3 className="font-medium text-gray-900 mb-3">Questions?</h3>
          <p className="text-gray-600 mb-4">
            If you have questions about our terms or privacy policy, please contact us.
          </p>
          <button className="flex items-center text-green-600 hover:text-green-700 font-medium">
            Contact Support <ExternalLink className="h-4 w-4 ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsPrivacyPage;