'use client';

import React, { useState, useEffect } from 'react';
import { Shield, RotateCcw, CheckCircle, AlertTriangle, Mail, Phone, User, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const CaptchaVerification = () => {
  const [activeTab, setActiveTab] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const [isCodeSent, setIsCodeSent] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');

  // Timer effect for resend
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isCodeSent && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsCodeSent(false);
      setTimeLeft(300); // Reset to 5 minutes
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCodeSent, timeLeft]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendCode = () => {
    // Simulate sending verification code
    if (activeTab === 'email' && email) {
      console.log(`Sending verification code to: ${email}`);
    } else if (activeTab === 'phone' && phone) {
      console.log(`Sending verification code to: ${phone}`);
    }
    
    setIsCodeSent(true);
    setTimeLeft(300); // Reset to 5 minutes
  };

  const handleVerifyCode = () => {
    setVerificationStatus('verifying');
    
    // Simulate verification process
    setTimeout(() => {
      // For demo purposes, we'll assume verification is successful
      setVerificationStatus('success');
    }, 1500);
  };

  const handleResendCode = () => {
    setIsCodeSent(false);
    setTimeLeft(300);
    handleSendCode();
  };

  if (verificationStatus === 'success') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
          <div className="bg-green-600 p-8 text-center">
            <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-white">Verification Successful!</h1>
          </div>

          <div className="p-8 text-center">
            <p className="text-gray-600 mb-6">
              Your account has been successfully verified. You can now access all NexMart features.
            </p>
            <Link 
              href="/miniapps/nexmart" 
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 inline-flex items-center justify-center"
            >
              Continue to NexMart
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-blue-600 p-8 text-center">
          <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-blue-600" />
          </div>
          <h1 className="text-2xl font-bold text-white">Verify Your Account</h1>
          <p className="text-blue-100 mt-2">Enter the code sent to your {activeTab}</p>
        </div>

        <div className="p-8">
          <div className="flex border-b mb-6">
            <button
              className={`pb-2 px-4 font-medium ${
                activeTab === 'email'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('email')}
            >
              <div className="flex items-center">
                <Mail className="h-4 w-4 mr-1" />
                Email
              </div>
            </button>
            <button
              className={`pb-2 px-4 font-medium ${
                activeTab === 'phone'
                  ? 'border-b-2 border-blue-500 text-blue-500'
                  : 'text-gray-500'
              }`}
              onClick={() => setActiveTab('phone')}
            >
              <div className="flex items-center">
                <Phone className="h-4 w-4 mr-1" />
                Phone
              </div>
            </button>
          </div>

          {activeTab === 'email' && (
            <div className="mb-6">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>
          )}

          {activeTab === 'phone' && (
            <div className="mb-6">
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="(123) 456-7890"
                  required
                />
              </div>
            </div>
          )}

          {!isCodeSent ? (
            <button
              onClick={handleSendCode}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center"
            >
              Send Verification Code
              <ArrowRight className="ml-2 h-5 w-5" />
            </button>
          ) : (
            <>
              <div className="mb-6">
                <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-1">
                  Verification Code
                </label>
                <input
                  id="verificationCode"
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                  placeholder="0 0 0 0 0 0"
                  maxLength={6}
                  required
                />
                <p className="text-sm text-gray-500 mt-2 text-center">
                  Enter the 6-digit code sent to your {activeTab}
                </p>
              </div>

              <div className="flex flex-col space-y-3">
                <button
                  onClick={handleVerifyCode}
                  disabled={verificationStatus === 'verifying'}
                  className={`w-full py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center ${
                    verificationStatus === 'verifying'
                      ? 'bg-blue-400 text-white'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {verificationStatus === 'verifying' ? (
                    <>
                      Verifying...
                    </>
                  ) : (
                    <>
                      Verify Account
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </button>

                <button
                  onClick={handleResendCode}
                  disabled={timeLeft > 0}
                  className={`w-full py-3 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 flex items-center justify-center ${
                    timeLeft > 0
                      ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                      : 'bg-white text-blue-600 border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <RotateCcw className="h-5 w-5 mr-2" />
                  Resend Code {timeLeft > 0 && `(${formatTime(timeLeft)})`}
                </button>
              </div>
            </>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Having trouble?{' '}
              <Link href="/miniapps/nexmart/help" className="font-medium text-blue-600 hover:text-blue-500">
                Contact support
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaptchaVerification;