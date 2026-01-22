'use client';

import React, { useState } from 'react';
import { 
  Phone, 
  Globe, 
  CheckCircle, 
  AlertCircle, 
  Info,
  Lock
} from 'lucide-react';

const PhoneNumberEntryPage = () => {
  const [countryCode, setCountryCode] = useState('+1');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showCountrySelector, setShowCountrySelector] = useState(false);

  const countries = [
    { code: '+1', name: 'United States', flag: '🇺🇸' },
    { code: '+44', name: 'United Kingdom', flag: '🇬🇧' },
    { code: '+33', name: 'France', flag: '🇫🇷' },
    { code: '+49', name: 'Germany', flag: '🇩🇪' },
    { code: '+81', name: 'Japan', flag: '🇯🇵' },
    { code: '+86', name: 'China', flag: '🇨🇳' },
    { code: '+91', name: 'India', flag: '🇮🇳' },
    { code: '+55', name: 'Brazil', flag: '🇧🇷' },
    { code: '+7', name: 'Russia', flag: '🇷🇺' },
    { code: '+39', name: 'Italy', flag: '🇮🇹' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Validate phone number format
    if (!phoneNumber || phoneNumber.length < 10) {
      setError('Please enter a valid phone number');
      return;
    }
    
    // Validate phone number is not already in use
    if (phoneNumber === '1234567890') {
      setError('This phone number is already in use');
      return;
    }
    
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsSubmitting(false);
      alert(`Verification code sent to ${countryCode} ${phoneNumber}`);
    }, 1000);
  };

  const handleCountrySelect = (code: string) => {
    setCountryCode(code);
    setShowCountrySelector(false);
  };

  const formatPhoneNumber = (value: string) => {
    // Remove all non-digit characters
    const phoneNumber = value.replace(/\D/g, '');
    
    // Format as (XXX) XXX-XXXX
    if (phoneNumber.length === 0) return '';
    if (phoneNumber.length <= 3) return `(${phoneNumber}`;
    if (phoneNumber.length <= 6) return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
    return `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhoneNumber(formatted);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
            <Phone className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Enter Your Phone Number</h1>
          <p className="mt-2 text-gray-600">
            We'll send a verification code to your phone
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone Number
            </label>
            <div className="flex space-x-3">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowCountrySelector(!showCountrySelector)}
                  className="w-full px-4 py-3 text-left bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 flex items-center"
                >
                  <span className="mr-2">{countries.find(c => c.code === countryCode)?.flag}</span>
                  <span>{countryCode}</span>
                </button>
                
                {showCountrySelector && (
                  <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-auto">
                    {countries.map((country) => (
                      <div
                        key={country.code}
                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center"
                        onClick={() => handleCountrySelect(country.code)}
                      >
                        <span className="mr-2">{country.flag}</span>
                        <span>{country.code}</span>
                        <span className="ml-2">{country.name}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="(123) 456-7890"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  required
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-center text-sm text-red-600">
              <AlertCircle className="h-4 w-4 mr-1" />
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 px-4 rounded-lg font-medium ${
              isSubmitting
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700'
            }`}
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Sending...
              </span>
            ) : (
              'Send Verification Code'
            )}
          </button>
        </form>

        {/* Info Section */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <Info className="h-5 w-5 text-blue-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-blue-800">Why we need your phone number</h3>
              <p className="mt-1 text-sm text-blue-700">
                Your phone number will be used to verify your account and for secure login. 
                We'll only send you messages related to your account.
              </p>
            </div>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="mt-4 flex items-center text-xs text-gray-500">
          <Lock className="h-3 w-3 mr-1" />
          Your phone number is encrypted and never shared with third parties
        </div>

        {/* Alternative Sign-in */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600">
            Prefer to sign in another way?
          </p>
          <button className="mt-2 text-green-600 hover:text-green-700 font-medium text-sm">
            Use Email Instead
          </button>
        </div>

        {/* Terms */}
        <div className="mt-6 text-xs text-gray-500 text-center">
          By continuing, you accept our Terms of Service and Privacy Policy
        </div>
      </div>
    </div>
  );
};

export default PhoneNumberEntryPage;