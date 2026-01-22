'use client';

import React, { useState, useEffect } from 'react';
import { 
  Shield, 
  CheckCircle, 
  Clock, 
  Mail, 
  Phone, 
  User, 
  AlertCircle, 
  RefreshCw,
  Lock
} from 'lucide-react';

const VerificationOTPPage = () => {
  const [verificationMethod, setVerificationMethod] = useState<'sms' | 'email' | 'call'>('sms');
  const [phoneNumber, setPhoneNumber] = useState('+1 (555) 123-4567');
  const [email, setEmail] = useState('user@example.com');
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(30);
  const [isVerified, setIsVerified] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  const handleCodeChange = (index: number, value: string) => {
    if (/^\d*$/.test(value) && value.length <= 1) {
      const newCode = [...code];
      newCode[index] = value;
      setCode(newCode);
      
      // Move to next input if value is entered
      if (value && index < 5) {
        const nextInput = document.getElementById(`code-input-${index + 1}`);
        if (nextInput) (nextInput as HTMLInputElement).focus();
      }
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`code-input-${index - 1}`);
      if (prevInput) (prevInput as HTMLInputElement).focus();
    }
  };

  const handleResendCode = () => {
    setIsResending(true);
    setError('');
    setTimeout(() => {
      setIsResending(false);
      setCountdown(30);
      setCode(['', '', '', '', '', '']);
      alert('Verification code has been resent');
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const codeString = code.join('');
    
    if (codeString.length !== 6) {
      setError('Please enter the full 6-digit code');
      return;
    }
    
    // Simulate verification
    setTimeout(() => {
      setIsVerified(true);
      setError('');
    }, 1000);
  };

  const target = verificationMethod === 'sms' || verificationMethod === 'call' ? phoneNumber : email;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
            <Shield className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-gray-900">Verify Your Account</h1>
          <p className="mt-2 text-gray-600">
            Enter the 6-digit code sent to your {verificationMethod === 'email' ? 'email' : 'phone'}
          </p>
        </div>

        {/* Verification Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <Lock className="h-5 w-5 text-blue-600 mt-0.5" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Verification Required</h3>
              <p className="mt-1 text-sm text-blue-700">
                We've sent a verification code to <span className="font-medium">{target}</span>. 
                The code will expire in 10 minutes.
              </p>
            </div>
          </div>
        </div>

        {/* Verification Method Selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Verification Method</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setVerificationMethod('sms')}
              className={`flex items-center justify-center p-3 rounded-lg border ${
                verificationMethod === 'sms'
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Phone className="h-5 w-5 mr-2" />
              SMS
            </button>
            <button
              type="button"
              onClick={() => setVerificationMethod('email')}
              className={`flex items-center justify-center p-3 rounded-lg border ${
                verificationMethod === 'email'
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              <Mail className="h-5 w-5 mr-2" />
              Email
            </button>
          </div>
        </div>

        {/* OTP Form */}
        {!isVerified ? (
          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Verification Code
              </label>
              <div className="flex justify-between space-x-3">
                {code.map((digit, index) => (
                  <input
                    key={index}
                    id={`code-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleCodeChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-full h-12 text-center text-xl font-bold border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    autoFocus={index === 0}
                  />
                ))}
              </div>
              {error && (
                <div className="mt-2 flex items-center text-sm text-red-600">
                  <AlertCircle className="h-4 w-4 mr-1" />
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={code.some(d => d === '')}
              className={`w-full py-3 px-4 rounded-lg font-medium ${
                code.some(d => d === '')
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              Verify Account
            </button>
          </form>
        ) : (
          <div className="text-center py-8">
            <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="mt-4 text-xl font-semibold text-gray-900">Account Verified!</h2>
            <p className="mt-2 text-gray-600">
              Your account has been successfully verified. You can now continue to the app.
            </p>
            <button className="mt-6 w-full py-3 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">
              Continue to App
            </button>
          </div>
        )}

        {/* Resend Code */}
        <div className="mt-6 text-center">
          {countdown > 0 ? (
            <p className="text-sm text-gray-600">
              Resend code in <span className="font-medium">{countdown}s</span>
            </p>
          ) : (
            <button
              type="button"
              onClick={handleResendCode}
              disabled={isResending}
              className="text-sm font-medium text-green-600 hover:text-green-700 disabled:opacity-50"
            >
              {isResending ? (
                <span className="flex items-center justify-center">
                  <RefreshCw className="h-4 w-4 mr-1 animate-spin" />
                  Sending...
                </span>
              ) : (
                'Resend Code'
              )}
            </button>
          )}
        </div>

        {/* Alternative Verification */}
        <div className="mt-8 pt-6 border-t border-gray-200">
          <p className="text-sm text-gray-600 text-center">
            Didn't receive the code? Try{' '}
            <button className="font-medium text-green-600 hover:text-green-700">
              calling instead
            </button>
          </p>
        </div>

        {/* Security Tip */}
        <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2 flex-shrink-0" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800">Security Tip</h3>
              <p className="mt-1 text-sm text-yellow-700">
                Never share your verification code with anyone. This code is only valid for 10 minutes.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerificationOTPPage;