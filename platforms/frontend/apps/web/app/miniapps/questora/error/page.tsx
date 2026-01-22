'use client';

import React from 'react';
import { AlertTriangle, Home, RotateCcw, Search } from 'lucide-react';

const ErrorPage = () => {
  const handleGoHome = () => {
    // In a real app, this would navigate to the home page
    window.location.href = '/miniapps/questora';
  };

  const handleRetry = () => {
    // In a real app, this would retry the failed operation
    window.location.reload();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
          <AlertTriangle className="h-8 w-8 text-red-600" />
        </div>
        <h2 className="mt-6 text-2xl font-bold text-gray-900">Oops! Something went wrong</h2>
        <p className="mt-2 text-gray-600">
          We're sorry, but there was an error processing your request. Please try again.
        </p>
        
        <div className="mt-8">
          <div className="flex flex-col space-y-4">
            <button
              onClick={handleGoHome}
              className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Home className="h-4 w-4 mr-2" />
              Go to Home
            </button>
            
            <button
              onClick={handleRetry}
              className="flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-sm text-gray-500">
          <p>If the problem persists, you can:</p>
          <div className="mt-2 flex justify-center space-x-4">
            <a href="/miniapps/questora/help" className="text-blue-600 hover:text-blue-500">
              Visit Help Center
            </a>
            <span>•</span>
            <a href="mailto:support@questora.com" className="text-blue-600 hover:text-blue-500">
              Contact Support
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorPage;