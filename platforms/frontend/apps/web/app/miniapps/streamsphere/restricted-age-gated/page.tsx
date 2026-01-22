'use client';

import { useState } from 'react';

const StreamSphereRestrictedAgeGatedPage = () => {
  const [age, setAge] = useState('');
  const [showContent, setShowContent] = useState(false);

  const handleAgeVerification = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = parseInt(age);
    if (ageNum >= 18) {
      setShowContent(true);
    } else {
      alert('You must be 18 or older to view this content.');
    }
  };

  if (showContent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-2xl mx-auto p-8 bg-white rounded-lg shadow-lg text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Age Verified</h1>
          <p className="text-gray-600 mb-6">
            You have been verified as 18 or older. You can now view this content.
          </p>
          <div className="bg-gray-200 border-2 border-dashed rounded-xl w-full h-64 flex items-center justify-center text-gray-500">
            Restricted content would appear here
          </div>
          <button 
            onClick={() => setShowContent(false)}
            className="mt-6 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            Back to Verification
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md mx-auto p-8 bg-white rounded-lg shadow-lg">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
            <svg className="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Age Verification Required</h1>
          <p className="mt-2 text-gray-600">
            This content is restricted to viewers who are 18 years or older.
            Please verify your age to continue.
          </p>
        </div>

        <form onSubmit={handleAgeVerification} className="mt-8 space-y-6">
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
              Enter your age
            </label>
            <input
              type="number"
              id="age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              min="1"
              max="120"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="e.g., 25"
              required
            />
          </div>

          <div className="text-sm text-gray-500">
            <p>
              By continuing, you confirm that you are 18 years or older and agree to our 
              <a href="#" className="text-blue-600 hover:text-blue-800"> Terms of Service</a> and 
              <a href="#" className="text-blue-600 hover:text-blue-800"> Privacy Policy</a>.
            </p>
          </div>

          <div className="flex flex-col space-y-3">
            <button
              type="submit"
              className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Verify Age
            </button>
            <button
              type="button"
              onClick={() => alert('Returning to previous page')}
              className="w-full px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Go Back
            </button>
          </div>
        </form>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <h3 className="text-sm font-medium text-gray-900 mb-2">Why is age verification required?</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li className="flex items-start">
              <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Content may contain mature themes
            </li>
            <li className="flex items-start">
              <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Content may include strong language
            </li>
            <li className="flex items-start">
              <svg className="h-5 w-5 text-gray-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Content may be unsuitable for minors
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default StreamSphereRestrictedAgeGatedPage;