'use client';

import React, { useState } from 'react';
import { User, Mail, Briefcase, MapPin, Calendar, Clock, FileText, Upload, CheckCircle, XCircle, AlertCircle, Building, Users, Star, Send, ChevronLeft, ChevronRight } from 'lucide-react';

// Mock data for job application
const mockJob = {
  id: 1,
  title: 'Senior Frontend Developer',
  company: 'Tech Innovations Inc.',
  location: 'San Francisco, CA',
  type: 'Full-time',
  salary: '$120,000 - $150,000',
  posted: '2 days ago',
  description: 'We are looking for an experienced frontend developer to join our team building cutting-edge web applications using React and TypeScript.',
  requirements: [
    '5+ years of experience with React and TypeScript',
    'Experience with modern build tools (Webpack, Vite, etc.)',
    'Knowledge of state management solutions (Redux, Zustand, etc.)',
    'Experience with testing frameworks (Jest, React Testing Library)',
    'Familiarity with CI/CD pipelines',
  ],
  benefits: ['Health Insurance', '401k', 'Stock Options', 'Remote Work', 'Flexible Hours'],
  applicationSteps: [
    { id: 1, name: 'Application', completed: true },
    { id: 2, name: 'Resume', completed: true },
    { id: 3, name: 'Cover Letter', completed: false },
    { id: 4, name: 'Questions', completed: false },
    { id: 5, name: 'Review', completed: false },
    { id: 6, name: 'Submit', completed: false },
  ],
};

export default function ProLinkJobApplicationFlowPage() {
  const [job] = useState(mockJob);
  const [currentStep, setCurrentStep] = useState(1);
  const [resume, setResume] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [applicationData, setApplicationData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    experience: '',
    portfolio: '',
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setResume(e.target.files[0]);
    }
  };

  const handleAnswerChange = (questionId: string, value: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const nextStep = () => {
    if (currentStep < job.applicationSteps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Job Details</h3>
              <div className="flex items-center">
                <div className="bg-gray-200 border-2 border-dashed rounded-xl w-16 h-16" />
                <div className="ml-4">
                  <h2 className="text-xl font-bold">{job.title}</h2>
                  <div className="flex items-center mt-1">
                    <Building className="w-4 h-4 text-gray-500 mr-1" />
                    <span className="text-gray-700 mr-4">{job.company}</span>
                    <MapPin className="w-4 h-4 text-gray-500 mr-1" />
                    <span className="text-gray-700">{job.location}</span>
                  </div>
                  <div className="flex items-center mt-1 text-gray-600">
                    <span className="mr-4">{job.type}</span>
                    <span>{job.salary}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Job Description</h3>
              <p className="text-gray-700">{job.description}</p>
              
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-3">Requirements</h4>
                <ul className="list-disc pl-5 space-y-2">
                  {job.requirements.map((req, index) => (
                    <li key={index} className="text-gray-700">{req}</li>
                  ))}
                </ul>
              </div>
              
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-3">Benefits</h4>
                <div className="flex flex-wrap gap-2">
                  {job.benefits.map((benefit, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      
      case 2:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Personal Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">First Name</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.firstName}
                    onChange={(e) => setApplicationData({...applicationData, firstName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Last Name</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.lastName}
                    onChange={(e) => setApplicationData({...applicationData, lastName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.email}
                    onChange={(e) => setApplicationData({...applicationData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.phone}
                    onChange={(e) => setApplicationData({...applicationData, phone: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                  <input
                    type="text"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.location}
                    onChange={(e) => setApplicationData({...applicationData, location: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Years of Experience</label>
                  <input
                    type="number"
                    className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    value={applicationData.experience}
                    onChange={(e) => setApplicationData({...applicationData, experience: e.target.value})}
                  />
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Upload Resume</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                {resume ? (
                  <div className="flex items-center justify-center">
                    <FileText className="w-8 h-8 text-blue-500 mr-3" />
                    <div>
                      <p className="font-medium">{resume.name}</p>
                      <p className="text-gray-600 text-sm">{(resume.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 mb-2">Drag and drop your resume here, or click to browse</p>
                    <p className="text-gray-500 text-sm mb-4">PDF, DOC, DOCX up to 10MB</p>
                    <label className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer">
                      Choose File
                      <input
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={handleFileUpload}
                      />
                    </label>
                  </>
                )}
              </div>
              <p className="text-gray-600 text-sm mt-3">Your resume will be shared with the employer</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Portfolio (Optional)</h3>
              <input
                type="url"
                placeholder="https://yourportfolio.com"
                className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={applicationData.portfolio}
                onChange={(e) => setApplicationData({...applicationData, portfolio: e.target.value})}
              />
              <p className="text-gray-600 text-sm mt-2">Link to your portfolio, GitHub, or personal website</p>
            </div>
          </div>
        );
      
      case 3:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Cover Letter</h3>
              <p className="text-gray-600 mb-4">Write a personalized cover letter to introduce yourself and explain why you're a good fit for this position.</p>
              <textarea
                className="w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[300px]"
                placeholder="Dear Hiring Manager,
                
I am writing to express my interest in the Senior Frontend Developer position at Tech Innovations Inc. With over 5 years of experience in React and TypeScript development, I am excited about the opportunity to contribute to your team..."
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
              ></textarea>
              <div className="flex justify-between items-center mt-3">
                <p className="text-gray-600 text-sm">Write at least 100 characters</p>
                <p className="text-gray-600 text-sm">{coverLetter.length} characters</p>
              </div>
            </div>
          </div>
        );
      
      case 4:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Application Questions</h3>
              <p className="text-gray-600 mb-6">Please answer the following questions to help the employer learn more about you.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Why are you interested in this position?</label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                    value={answers['interest'] || ''}
                    onChange={(e) => handleAnswerChange('interest', e.target.value)}
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">What makes you the best candidate for this role?</label>
                  <textarea
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                    value={answers['candidate'] || ''}
                    onChange={(e) => handleAnswerChange('candidate', e.target.value)}
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">What is your expected salary?</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., $120,000 - $150,000"
                    value={answers['salary'] || ''}
                    onChange={(e) => handleAnswerChange('salary', e.target.value)}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">When would you be available to start?</label>
                  <input
                    type="text"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Immediately, 2 weeks, 1 month"
                    value={answers['availability'] || ''}
                    onChange={(e) => handleAnswerChange('availability', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      
      case 5:
        return (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Review Your Application</h3>
              <p className="text-gray-600 mb-6">Please review all the information you've provided before submitting your application.</p>
              
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Personal Information</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Name</p>
                      <p className="font-medium">{applicationData.firstName} {applicationData.lastName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{applicationData.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium">{applicationData.phone}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Location</p>
                      <p className="font-medium">{applicationData.location}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Resume</h4>
                  <p className="font-medium">{resume ? resume.name : 'Not uploaded'}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Cover Letter</h4>
                  <p className="text-gray-700 line-clamp-3">{coverLetter || 'Not provided'}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Application Questions</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Why are you interested in this position?</p>
                      <p className="font-medium">{answers['interest'] || 'Not answered'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">What makes you the best candidate for this role?</p>
                      <p className="font-medium">{answers['candidate'] || 'Not answered'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 6:
        return (
          <div className="space-y-6">
            <div className="bg-green-50 rounded-lg p-6 text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h3>
              <p className="text-gray-600 mb-4">Thank you for applying for the {job.title} position at {job.company}.</p>
              <p className="text-gray-600">We have received your application and will review it shortly. You will be notified about the next steps.</p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">What happens next?</h3>
              <div className="space-y-3">
                <div className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">1</div>
                  <div>
                    <p className="font-medium">Application Review</p>
                    <p className="text-gray-600">The hiring team will review your application and resume</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">2</div>
                  <div>
                    <p className="font-medium">Potential Interview</p>
                    <p className="text-gray-600">If selected, you'll be contacted for an interview</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 mt-0.5">3</div>
                  <div>
                    <p className="font-medium">Follow-up</p>
                    <p className="text-gray-600">You'll receive updates on your application status</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-lg mb-4">Application Details</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Application ID</p>
                  <p className="font-medium">#APP-{new Date().getTime()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Date Applied</p>
                  <p className="font-medium">{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return true;
      case 2:
        return applicationData.firstName && applicationData.lastName && applicationData.email && resume !== null;
      case 3:
        return coverLetter.length > 50;
      case 4:
        return answers['interest'] && answers['candidate'];
      case 5:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">Job Application</h1>
          <div className="flex items-center">
            <span className="text-sm text-gray-600 mr-2">Step {currentStep} of {job.applicationSteps.length}</span>
            <div className="w-32 bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full" 
                style={{ width: `${(currentStep / job.applicationSteps.length) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          {/* Progress steps */}
          <div className="flex justify-between mb-8">
            {job.applicationSteps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center flex-1">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  step.id < currentStep 
                    ? 'bg-green-500 text-white' 
                    : step.id === currentStep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-700'
                }`}>
                  {step.id < currentStep ? <CheckCircle className="w-5 h-5" /> : step.id}
                </div>
                <span className={`mt-2 text-sm ${
                  step.id === currentStep ? 'font-medium text-blue-600' : 'text-gray-600'
                }`}>
                  {step.name}
                </span>
                {index < job.applicationSteps.length - 1 && (
                  <div className={`absolute w-1/3 h-0.5 top-4 -z-10 ${
                    step.id < currentStep ? 'bg-green-500' : 'bg-gray-200'
                  }`} style={{ left: '50%' }}></div>
                )}
              </div>
            ))}
          </div>

          {renderStep()}

          {currentStep < 6 && (
            <div className="flex justify-between mt-8">
              <button
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`px-6 py-3 rounded-lg font-medium ${
                  currentStep === 1
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                }`}
              >
                <div className="flex items-center">
                  <ChevronLeft className="w-5 h-5 mr-2" />
                  Back
                </div>
              </button>
              
              <button
                onClick={nextStep}
                disabled={!canProceed()}
                className={`px-6 py-3 rounded-lg font-medium flex items-center ${
                  canProceed()
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                }`}
              >
                {currentStep === 5 ? (
                  <>
                    Submit Application
                    <Send className="w-5 h-5 ml-2" />
                  </>
                ) : (
                  <>
                    Continue
                    <ChevronRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}