'use client';

import React, { useState } from 'react';
import { FileText, Shield, Users, DollarSign, Package, Clock, Calendar, Settings, Info, CheckCircle, XCircle, AlertCircle, Download, Mail, Phone, MapPin } from 'lucide-react';

interface PolicySection {
  id: string;
  title: string;
  content: string;
  lastUpdated: string;
}

const TermsPolicies = () => {
  const [activeTab, setActiveTab] = useState('terms');
  const [expandedSections, setExpandedSections] = useState<string[]>([]);

  const toggleSection = (id: string) => {
    if (expandedSections.includes(id)) {
      setExpandedSections(expandedSections.filter(sectionId => sectionId !== id));
    } else {
      setExpandedSections([...expandedSections, id]);
    }
  };

  const termsContent: PolicySection[] = [
    {
      id: 'user-obligations',
      title: 'User Obligations',
      content: `
        <p>By using our services, you agree to:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>Provide accurate and complete information</li>
          <li>Maintain the security of your account credentials</li>
          <li>Use the services in compliance with applicable laws</li>
          <li>Not engage in any fraudulent or illegal activities</li>
          <li>Respect the intellectual property rights of others</li>
        </ul>
        <p class="mt-3">You are responsible for all activities that occur under your account.</p>
      `,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'payment-terms',
      title: 'Payment Terms',
      content: `
        <p>Our payment terms include:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>All prices are in US dollars unless otherwise specified</li>
          <li>Payment is due at the time of purchase</li>
          <li>We accept all major credit cards and digital payment methods</li>
          <li>Refunds are processed according to our refund policy</li>
          <li>We reserve the right to change prices with prior notice</li>
        </ul>
        <p class="mt-3">We use secure payment processing to protect your financial information.</p>
      `,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'product-warranty',
      title: 'Product Warranty',
      content: `
        <p>Our warranty policy:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>All products come with a manufacturer's warranty</li>
          <li>Warranty periods vary by product category</li>
          <li>Warranty coverage includes manufacturing defects</li>
          <li>Warranty does not cover damage from misuse or normal wear</li>
          <li>Contact customer service to initiate warranty claims</li>
        </ul>
        <p class="mt-3">For detailed warranty information, refer to the product documentation.</p>
      `,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'dispute-resolution',
      title: 'Dispute Resolution',
      content: `
        <p>In case of disputes:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>We encourage direct communication to resolve issues</li>
          <li>Our customer service team is available to mediate</li>
          <li>Binding arbitration may be required for certain disputes</li>
          <li>Small claims court remains available for applicable cases</li>
          <li>Claims must be filed within the applicable statute of limitations</li>
        </ul>
        <p class="mt-3">We are committed to resolving disputes fairly and efficiently.</p>
      `,
      lastUpdated: '2024-01-15'
    }
  ];

  const policiesContent: PolicySection[] = [
    {
      id: 'return-policy',
      title: 'Return Policy',
      content: `
        <p>Our return policy:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>Returns accepted within 30 days of delivery</li>
          <li>Items must be in original condition and packaging</li>
          <li>Original receipt required for all returns</li>
          <li>Some items may be non-returnable (perishables, personal items)</li>
          <li>Return shipping costs may apply in certain situations</li>
        </ul>
        <p class="mt-3">To initiate a return, contact our customer service team.</p>
      `,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'shipping-policy',
      title: 'Shipping Policy',
      content: `
        <p>Our shipping policy:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>Orders typically ship within 1-2 business days</li>
          <li>Standard shipping takes 3-7 business days</li>
          <li>Expedited shipping options available</li>
          <li>International shipping available to select countries</li>
          <li>Shipping costs calculated at checkout</li>
        </ul>
        <p class="mt-3">We provide tracking information for all shipments.</p>
      `,
      lastUpdated: '2024-01-15'
    },
    {
      id: 'cancellation-policy',
      title: 'Cancellation Policy',
      content: `
        <p>Our cancellation policy:</p>
        <ul class="list-disc pl-5 mt-2 space-y-1">
          <li>Orders can be canceled before shipping</li>
          <li>Cancellation requests must be submitted within 24 hours</li>
          <li>Full refund provided for canceled orders</li>
          <li>Processing may take 5-10 business days</li>
          <li>Some pre-order items may have different cancellation terms</li>
        </ul>
        <p class="mt-3">Contact us immediately if you need to cancel an order.</p>
      `,
      lastUpdated: '2024-01-15'
    }
  ];

  const tabs = [
    { id: 'terms', label: 'Terms of Service', icon: <FileText className="h-4 w-4" /> },
    { id: 'policies', label: 'Policies', icon: <Shield className="h-4 w-4" /> },
    { id: 'legal', label: 'Legal Information', icon: <Users className="h-4 w-4" /> }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Terms & Policies</h1>
              <p className="text-gray-600 mt-2">Review our terms of service and policies</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Terms of Service Tab */}
        {activeTab === 'terms' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-blue-100 rounded-lg mr-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <h2 className="text-xl font-semibold">Terms of Service</h2>
              </div>
              
              <div className="prose max-w-none mb-6">
                <p className="text-gray-700 mb-4">
                  These Terms of Service ("Terms") govern your access to and use of the NexMart platform, 
                  including our website, mobile application, and any related services.
                </p>
                <p className="text-gray-700 mb-4">
                  By accessing or using our services, you agree to be bound by these Terms and all 
                  applicable laws and regulations. If you do not agree with these Terms, you are 
                  prohibited from using or accessing this site.
                </p>
              </div>
              
              <div className="space-y-4">
                {termsContent.map((section) => (
                  <div key={section.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center">
                        <h3 className="font-medium text-gray-900">{section.title}</h3>
                        <span className="ml-2 text-xs text-gray-500">
                          Last updated: {new Date(section.lastUpdated).toLocaleDateString()}
                        </span>
                      </div>
                      <div className={`transform transition-transform ${expandedSections.includes(section.id) ? 'rotate-180' : ''}`}>
                        <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>
                    
                    {expandedSections.includes(section.id) && (
                      <div className="px-4 pb-4">
                        <div 
                          className="text-gray-700 mt-2"
                          dangerouslySetInnerHTML={{ __html: section.content }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 rounded-lg p-6">
              <div className="flex">
                <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-blue-800">Important Notice</h3>
                  <p className="text-blue-700 text-sm mt-1">
                    These Terms of Service may be updated periodically. We will notify you of any 
                    significant changes. Continued use of our services after changes constitutes 
                    acceptance of the updated Terms.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Policies Tab */}
        {activeTab === 'policies' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-green-100 rounded-lg mr-3">
                  <Shield className="h-5 w-5 text-green-600" />
                </div>
                <h2 className="text-xl font-semibold">Policies</h2>
              </div>
              
              <div className="prose max-w-none mb-6">
                <p className="text-gray-700 mb-4">
                  Our policies outline the rules and guidelines that govern our services. 
                  These policies are designed to ensure a safe and positive experience for all users.
                </p>
              </div>
              
              <div className="space-y-4">
                {policiesContent.map((section) => (
                  <div key={section.id} className="border border-gray-200 rounded-lg">
                    <button
                      onClick={() => toggleSection(section.id)}
                      className="w-full flex justify-between items-center p-4 text-left hover:bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center">
                        <h3 className="font-medium text-gray-900">{section.title}</h3>
                        <span className="ml-2 text-xs text-gray-500">
                          Last updated: {new Date(section.lastUpdated).toLocaleDateString()}
                        </span>
                      </div>
                      <div className={`transform transition-transform ${expandedSections.includes(section.id) ? 'rotate-180' : ''}`}>
                        <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </button>
                    
                    {expandedSections.includes(section.id) && (
                      <div className="px-4 pb-4">
                        <div 
                          className="text-gray-700 mt-2"
                          dangerouslySetInnerHTML={{ __html: section.content }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-yellow-50 rounded-lg p-6">
              <div className="flex">
                <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
                <div>
                  <h3 className="font-medium text-yellow-800">Policy Changes</h3>
                  <p className="text-yellow-700 text-sm mt-1">
                    We reserve the right to modify these policies at any time. 
                    Changes will be effective immediately upon posting to the website. 
                    Your continued use of our services constitutes acceptance of the modified policies.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Legal Information Tab */}
        {activeTab === 'legal' && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center mb-6">
                <div className="p-2 bg-purple-100 rounded-lg mr-3">
                  <Users className="h-5 w-5 text-purple-600" />
                </div>
                <h2 className="text-xl font-semibold">Legal Information</h2>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Company Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start">
                      <MapPin className="h-5 w-5 text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Address</p>
                        <p className="text-gray-600">1234 Commerce Street, Suite 500<br />San Francisco, CA 94103</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Phone className="h-5 w-5 text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Phone</p>
                        <p className="text-gray-600">+1 (800) 123-4567</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Mail className="h-5 w-5 text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Email</p>
                        <p className="text-gray-600">legal@nexmart.com</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Info className="h-5 w-5 text-gray-500 mt-0.5 mr-2 flex-shrink-0" />
                      <div>
                        <p className="font-medium">Business Registration</p>
                        <p className="text-gray-600">NexMart Inc., ID: 12-3456789</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Governing Law</h3>
                  <p className="text-gray-700">
                    These Terms shall be governed by and construed in accordance with the laws of 
                    California, United States, without giving effect to any principles of conflicts of law.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-medium text-gray-900 mb-3">Contact Information</h3>
                  <p className="text-gray-700 mb-4">
                    If you have any questions about these Terms or our policies, please contact us:
                  </p>
                  <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-6">
                    <button className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                      <Mail className="h-4 w-4 mr-2" />
                      Contact Legal Team
                    </button>
                    <button className="flex items-center justify-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
                      <Download className="h-4 w-4 mr-2" />
                      Download Full Terms
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
          <button className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            Print Policy
          </button>
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
            <Download className="h-5 w-5 mr-2" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsPolicies;