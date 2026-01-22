'use client';

import { useState } from 'react';
import { AlertTriangle, Lock, User, Calendar } from 'lucide-react';

const StreamSphereRestrictedContentPage = () => {
  const [showAgeVerification, setShowAgeVerification] = useState(false);
  const [age, setAge] = useState('');
  const [verificationError, setVerificationError] = useState('');

  const handleAgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ageNum = parseInt(age);
    
    if (isNaN(ageNum) || ageNum < 13) {
      setVerificationError('You must be at least 13 years old to view this content');
    } else if (ageNum < 18) {
      setVerificationError('You must be at least 18 years old to view this content');
    } else {
      // In a real app, this would verify the age and allow access
      alert('Age verified successfully! You can now view this content.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-gray-800 rounded-xl p-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="bg-red-900/30 p-4 rounded-full">
            <AlertTriangle className="h-12 w-12 text-red-500" />
          </div>
        </div>
        
        <h1 className="text-2xl font-bold text-white mb-4">Restricted Content</h1>
        <p className="text-gray-300 mb-2">
          This content may contain material not suitable for all ages.
        </p>
        <p className="text-gray-400 mb-8">
          Age verification is required to access this content.
        </p>
        
        <div className="bg-gray-700 rounded-lg p-6 mb-8 text-left">
          <div className="flex items-start mb-4">
            <Lock className="h-6 w-6 text-red-500 mt-1 mr-3 flex-shrink-0" />
            <div>
              <h2 className="text-lg font-bold text-white mb-2">Age Restriction</h2>
              <p className="text-gray-300">
                This video has been designated as age-restricted by the uploader or by StreamSphere based on community guidelines. 
                To view this content, you must verify that you are 18 years of age or older.
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <Calendar className="h-6 w-6 text-blue-500 mt-1 mr-3 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-white mb-1">Why is this restricted?</h3>
              <p className="text-gray-300 text-sm">
                Content may include mature themes, strong language, violence, or other adult content. 
                StreamSphere follows local laws and community standards to determine age restrictions.
              </p>
            </div>
          </div>
        </div>
        
        {!showAgeVerification ? (
          <div>
            <button
              onClick={() => setShowAgeVerification(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-8 rounded-full transition-colors mb-4"
            >
              Verify Age to Continue
            </button>
            <p className="text-gray-400 text-sm">
              By continuing, you confirm that you are 18+ years old and agree to our terms of service.
            </p>
          </div>
        ) : (
          <div className="max-w-md mx-auto">
            <form onSubmit={handleAgeSubmit}>
              <div className="mb-4">
                <label className="block text-gray-300 text-left mb-2" htmlFor="age">
                  Enter your age
                </label>
                <input
                  id="age"
                  type="number"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-gray-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Your age"
                  min="1"
                  max="120"
                />
                {verificationError && (
                  <p className="text-red-500 text-sm mt-2 text-left">{verificationError}</p>
                )}
              </div>
              
              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded-full transition-colors"
                >
                  Verify Age
                </button>
                <button
                  type="button"
                  onClick={() => setShowAgeVerification(false)}
                  className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-medium py-3 px-4 rounded-full transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
            
            <div className="mt-6 pt-6 border-t border-gray-700">
              <p className="text-gray-400 text-sm mb-4">
                <strong>Need help?</strong> If you're having trouble accessing age-restricted content, 
                please contact our support team.
              </p>
              <button className="text-red-500 hover:text-red-400 text-sm font-medium">
                Contact Support
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StreamSphereRestrictedContentPage;