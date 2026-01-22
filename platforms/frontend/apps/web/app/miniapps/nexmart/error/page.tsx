'use client';

import React from 'react';
import { AlertTriangle, Home, RotateCcw, Package, ShoppingCart } from 'lucide-react';
import Link from 'next/link';

const NexMartErrorPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden text-center p-8">
        <div className="mx-auto bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Something went wrong</h1>
        <p className="text-gray-600 mb-8">
          We encountered an error while processing your request. Please try again or contact support if the issue persists.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link 
            href="/miniapps/nexmart" 
            className="flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Home className="h-5 w-5 mr-2" />
            Go to Home
          </Link>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center justify-center px-6 py-3 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <RotateCcw className="h-5 w-5 mr-2" />
            Try Again
          </button>
        </div>
        
        <div className="mt-8 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-center mb-4">
            <Package className="h-6 w-6 text-gray-400 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Need help with your order?</h2>
          </div>
          <p className="text-sm text-gray-500 mb-2">
            Error code: 500 | If this problem continues, please contact our support team.
          </p>
          <div className="flex justify-center space-x-4 mt-4">
            <Link 
              href="/miniapps/nexmart/help" 
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
            >
              <ShoppingCart className="h-4 w-4 mr-1" />
              Order Support
            </Link>
            <span className="text-gray-300">|</span>
            <Link 
              href="/miniapps/nexmart/help" 
              className="text-blue-600 hover:text-blue-800 text-sm flex items-center"
            >
              <AlertTriangle className="h-4 w-4 mr-1" />
              Contact Support
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NexMartErrorPage;