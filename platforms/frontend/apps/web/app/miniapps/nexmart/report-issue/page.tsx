'use client';

import { useState } from 'react';
import { AlertTriangle, FileText, User, Mail, Phone, MapPin, Upload, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  submittedDate: string;
  resolutionDate?: string;
  attachments: string[];
}

const ReportIssuePage = () => {
  const [activeTab, setActiveTab] = useState<'report' | 'history'>('report');
  const [issueCategory, setIssueCategory] = useState('');
  const [issuePriority, setIssuePriority] = useState('medium');
  const [issueTitle, setIssueTitle] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [submittedIssues, setSubmittedIssues] = useState<Issue[]>([
    {
      id: '1',
      title: 'Payment Processing Error',
      description: 'Encountered an error while trying to process payment for order #NEX123456789',
      category: 'payment',
      priority: 'high',
      status: 'resolved',
      submittedDate: '2023-10-15',
      resolutionDate: '2023-10-16',
      attachments: ['payment-error-screenshot.png', 'error-log.txt']
    },
    {
      id: '2',
      title: 'Product Not Received',
      description: 'Package for order #NEX987654321 was marked as delivered but not received at address',
      category: 'delivery',
      priority: 'medium',
      status: 'in-progress',
      submittedDate: '2023-11-02',
      attachments: ['delivery-proof.jpg']
    },
    {
      id: '3',
      title: 'Account Login Issue',
      description: 'Unable to login to account after password reset. Keeps showing "Invalid credentials"',
      category: 'account',
      priority: 'medium',
      status: 'open',
      submittedDate: '2023-11-20',
      attachments: ['login-error-screenshot.png']
    }
  ]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setAttachments([...attachments, ...files]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(attachments.filter((_, i) => i !== index));
  };

  const submitIssue = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newIssue: Issue = {
      id: `issue-${Date.now()}`,
      title: issueTitle,
      description: issueDescription,
      category: issueCategory,
      priority: issuePriority as 'low' | 'medium' | 'high' | 'critical',
      status: 'open',
      submittedDate: new Date().toISOString().split('T')[0],
      attachments: attachments.map(file => file.name)
    };
    
    setSubmittedIssues([newIssue, ...submittedIssues]);
    
    // Reset form
    setIssueCategory('');
    setIssuePriority('medium');
    setIssueTitle('');
    setIssueDescription('');
    setAttachments([]);
    
    alert('Issue reported successfully! We will review your issue and get back to you shortly.');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-blue-100 text-blue-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-yellow-100 text-yellow-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'open': return <AlertCircle className="w-4 h-4" />;
      case 'in-progress': return <Clock className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'closed': return <CheckCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-600 to-orange-700 px-6 py-6 text-white">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <AlertTriangle className="w-7 h-7" />
              Report an Issue
            </h1>
            <p className="text-red-100 mt-1">Report problems with your NexMart experience</p>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'report'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('report')}
              >
                Report New Issue
              </button>
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'history'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('history')}
              >
                Issue History
              </button>
            </div>
          </div>

          {activeTab === 'report' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6">Report a New Issue</h2>
              
              <form onSubmit={submitIssue}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Issue Category</label>
                    <select
                      value={issueCategory}
                      onChange={(e) => setIssueCategory(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Select a category</option>
                      <option value="account">Account Issues</option>
                      <option value="payment">Payment Problems</option>
                      <option value="delivery">Delivery Issues</option>
                      <option value="product">Product Problems</option>
                      <option value="app">App/Website Issues</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                    <select
                      value={issuePriority}
                      onChange={(e) => setIssuePriority(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Issue Title</label>
                  <input
                    type="text"
                    value={issueTitle}
                    onChange={(e) => setIssueTitle(e.target.value)}
                    placeholder="Briefly describe the issue"
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Issue Description</label>
                  <textarea
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Provide detailed information about the issue..."
                    rows={5}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  ></textarea>
                </div>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Attachments</label>
                  <div className="border border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600 mb-2">Upload screenshots or documents</p>
                    <p className="text-sm text-gray-500 mb-3">Max file size: 10MB each</p>
                    <input
                      type="file"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 cursor-pointer"
                    >
                      Choose Files
                    </label>
                  </div>
                  
                  {attachments.length > 0 && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Files:</h4>
                      <ul className="space-y-2">
                        {attachments.map((file, index) => (
                          <li key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                            <span className="text-sm text-gray-600 truncate">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => removeAttachment(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    Submit Issue
                  </button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="p-6">
              <h2 className="text-xl font-semibold mb-6">Your Issue History</h2>
              
              {submittedIssues.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No issues reported yet</h3>
                  <p className="text-gray-600">Report an issue to see it appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {submittedIssues.map((issue) => (
                    <div key={issue.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-medium text-gray-900">{issue.title}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)} flex items-center gap-1`}>
                              {getStatusIcon(issue.status)}
                              {issue.status.charAt(0).toUpperCase() + issue.status.slice(1)}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm mb-2 line-clamp-2">{issue.description}</p>
                          
                          <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                                {issue.priority.charAt(0).toUpperCase() + issue.priority.slice(1)}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span>Category: {issue.category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <span>Submitted: {issue.submittedDate}</span>
                            </div>
                            {issue.resolutionDate && (
                              <div className="flex items-center gap-1">
                                <span>Resolved: {issue.resolutionDate}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex flex-col items-end">
                          <span className="text-xs text-gray-500">ID: {issue.id}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contact Options */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mb-4">
              <User className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Live Chat</h3>
            <p className="text-gray-600 mb-4">Chat with our support team in real-time</p>
            <button className="text-blue-600 font-medium hover:underline">Start Chat</button>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <Mail className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Email Support</h3>
            <p className="text-gray-600 mb-4">Send us an email for non-urgent issues</p>
            <div className="text-blue-600 font-medium">support@nexmart.com</div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mb-4">
              <Phone className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Phone Support</h3>
            <p className="text-gray-600 mb-4">Call our support team directly</p>
            <div className="text-blue-600 font-medium">1-800-NEXMART</div>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-4">Frequently Asked Questions</h2>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-gray-900 mb-1">How long does it take to resolve an issue?</h3>
              <p className="text-gray-600">Most issues are resolved within 24-48 hours. Critical issues are prioritized and addressed immediately.</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-1">Can I update my issue after submission?</h3>
              <p className="text-gray-600">Yes, you can add more information to your issue by replying to the confirmation email we send you.</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-1">What information should I include?</h3>
              <p className="text-gray-600">Please include as much detail as possible, including order numbers, screenshots, and steps to reproduce the issue.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportIssuePage;