'use client';

import React from 'react';
import { AlertTriangle, ShieldX, Home, Phone, Mail, RotateCcw } from 'lucide-react';
import Link from 'next/link';

const RestrictedAccountPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden text-center p-8">
        <div className="mx-auto bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
          <ShieldX className="h-8 w-8 text-red-600" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Account Restricted</h1>
        <p className="text-gray-600 mb-6">
          Your account has been temporarily restricted. Please contact our support team for more information.
        </p>
        
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5 mr-2 flex-shrink-0" />
            <p className="text-red-700 text-sm">
              This restriction may be due to unusual activity, policy violations, or security concerns. 
              We take the safety and security of our community seriously.
            </p>
          </div>
        </div>
        
        <div className="space-y-4 mb-8">
          <h2 className="text-lg font-semibold text-gray-900">What you can do:</h2>
          <ul className="text-left text-gray-600 text-sm space-y-2">
            <li className="flex items-start">
              <div className="bg-blue-100 text-blue-600 rounded-full p-1 mr-3 mt-0.5">
                <span className="text-xs font-bold">1</span>
              </div>
              <span>Review our Community Guidelines and Terms of Service</span>
            </li>
            <li className="flex items-start">
              <div className="bg-blue-100 text-blue-600 rounded-full p-1 mr-3 mt-0.5">
                <span className="text-xs font-bold">2</span>
              </div>
              <span>Contact our support team for assistance</span>
            </li>
            <li className="flex items-start">
              <div className="bg-blue-100 text-blue-600 rounded-full p-1 mr-3 mt-0.5">
                <span className="text-xs font-bold">3</span>
              </div>
              <span>Wait for the review process to complete if you've already submitted an appeal</span>
            </li>
          </ul>
        </div>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link 
            href="/miniapps/nexmart" 
            className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="h-5 w-5 mr-2" />
            Go to Home
          </Link>
          <Link 
            href="/miniapps/nexmart/help" 
            className="flex items-center justify-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Phone className="h-5 w-5 mr-2" />
            Contact Support
          </Link>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            If you believe this is an error, please contact our support team.
          </p>
          <div className="mt-2 flex justify-center space-x-4">
            <a href="mailto:support@nexmart.com" className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
              <Mail className="h-4 w-4 mr-1" />
              support@nexmart.com
            </a>
            <span className="text-gray-300">|</span>
            <a href="tel:+1-800-123-4567" className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
              <Phone className="h-4 w-4 mr-1" />
              1-800-123-4567
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestrictedAccountPage;