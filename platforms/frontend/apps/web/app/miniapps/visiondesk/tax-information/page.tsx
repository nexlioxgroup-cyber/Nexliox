'use client';

import React, { useState } from 'react';
import { FileText, User, Globe, MapPin, Calendar, Download, Upload, CheckCircle, AlertCircle, ExternalLink, Edit3, Trash2, Plus, DollarSign, Shield, Info } from 'lucide-react';

const TaxInformation = () => {
  const [activeTab, setActiveTab] = useState('tax-profile');
  const [taxInfo, setTaxInfo] = useState({
    legalName: 'John Doe',
    taxIdType: 'SSN',
    taxId: '***-**-6789',
    taxResidency: 'United States',
    address: '123 Main St, New York, NY 10001',
    taxForm: 'Form W-9',
    status: 'verified'
  });

  // Mock data for tax documents
  const taxDocuments = [
    {
      id: 1,
      name: 'Form W-9',
      type: 'Tax Form',
      status: 'verified',
      dateSubmitted: 'Jan 15, 2023',
      expires: 'Never',
      downloadUrl: '#'
    },
    {
      id: 2,
      name: 'Tax Certificate',
      type: 'Certificate',
      status: 'verified',
      dateSubmitted: 'Mar 22, 2023',
      expires: 'Dec 31, 2024',
      downloadUrl: '#'
    },
    {
      id: 3,
      name: 'Proof of Residency',
      type: 'Proof',
      status: 'pending',
      dateSubmitted: 'Apr 5, 2023',
      expires: 'Never',
      downloadUrl: '#'
    }
  ];

  // Mock data for tax compliance
  const taxCompliance = {
    withholdingRate: '0%',
    reportingThreshold: '$600',
    taxYear: '2023',
    estimatedTaxForm: '1099-MISC',
    nextFilingDate: 'Jan 31, 2024'
  };

  const updateTaxInfo = (field: string, value: string) => {
    setTaxInfo({
      ...taxInfo,
      [field]: value
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 flex items-center">
            <FileText className="mr-3 text-blue-600" size={32} />
            Tax Information
          </h1>
          <p className="text-gray-600 mt-2">Manage your tax profile and documentation</p>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'tax-profile'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('tax-profile')}
          >
            Tax Profile
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'tax-documents'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('tax-documents')}
          >
            Tax Documents
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'compliance'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('compliance')}
          >
            Compliance
          </button>
          <button
            className={`px-4 py-2 font-medium text-sm ${
              activeTab === 'resources'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => setActiveTab('resources')}
          >
            Resources
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          {activeTab === 'tax-profile' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Tax Profile</h2>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Edit3 className="mr-2" size={18} />
                  Edit Profile
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Legal Name</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    value={taxInfo.legalName}
                    onChange={(e) => updateTaxInfo('legalName', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Type</label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={taxInfo.taxIdType}
                    onChange={(e) => updateTaxInfo('taxIdType', e.target.value)}
                  >
                    <option>SSN</option>
                    <option>EIN</option>
                    <option>ITIN</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax ID Number</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    value={taxInfo.taxId}
                    onChange={(e) => updateTaxInfo('taxId', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Tax Residency Country</label>
                  <select 
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={taxInfo.taxResidency}
                    onChange={(e) => updateTaxInfo('taxResidency', e.target.value)}
                  >
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>Canada</option>
                    <option>Australia</option>
                    <option>Germany</option>
                    <option>France</option>
                    <option>Japan</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                  <textarea 
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                    value={taxInfo.address}
                    onChange={(e) => updateTaxInfo('address', e.target.value)}
                  ></textarea>
                </div>
              </div>

              {/* Tax Status */}
              <div className="mt-8 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center">
                  <CheckCircle className="text-green-600 mr-2" size={20} />
                  <h3 className="font-medium text-gray-900">Tax Status: {taxInfo.status.charAt(0).toUpperCase() + taxInfo.status.slice(1)}</h3>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  Your tax information has been verified. You can update your information at any time.
                </p>
              </div>

              {/* Tax Form Information */}
              <div className="mt-6">
                <h3 className="text-lg font-medium text-gray-900 mb-3">Tax Form Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tax Form Type</label>
                    <p className="text-gray-900">{taxInfo.taxForm}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Updated</label>
                    <p className="text-gray-900">Jan 15, 2023</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tax-documents' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Tax Documents</h2>
                <button className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  <Upload className="mr-2" size={18} />
                  Upload Document
                </button>
              </div>

              <div className="space-y-4">
                {taxDocuments.map((doc) => (
                  <div key={doc.id} className="flex justify-between items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                    <div className="flex items-center">
                      <div className="p-2 bg-blue-100 rounded-lg mr-3">
                        <FileIcon />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{doc.name}</h4>
                        <p className="text-sm text-gray-500">{doc.type} • Submitted: {doc.dateSubmitted}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(doc.status)}`}>
                        {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                      </span>
                      <div className="text-sm text-gray-500">
                        Expires: {doc.expires}
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <Download size={16} className="mr-1" />
                        Download
                      </button>
                      <button className="text-gray-500 hover:text-gray-700 flex items-center">
                        <Trash2 size={16} className="mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Upload New Document */}
              <div className="mt-8 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Upload New Document</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Document Type</label>
                    <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                      <option>Form W-9</option>
                      <option>Form W-8BEN</option>
                      <option>Tax Certificate</option>
                      <option>Proof of Residency</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                    <input 
                      type="text" 
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" 
                      placeholder="Enter description"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Upload Document</label>
                    <div className="flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-lg">
                      <div className="space-y-1 text-center">
                        <Upload className="mx-auto h-12 w-12 text-gray-400" />
                        <div className="flex text-sm text-gray-600">
                          <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500">
                            <span>Upload a file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-gray-500">
                          PDF, JPG, PNG up to 10MB
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex justify-end">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Upload Document
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'compliance' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Tax Compliance</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Withholding Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Withholding Rate</label>
                      <p className="text-2xl font-bold text-gray-900">{taxCompliance.withholdingRate}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Reporting Threshold</label>
                      <p className="text-lg font-medium text-gray-900">{taxCompliance.reportingThreshold}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Estimated Tax Form</label>
                      <p className="text-lg font-medium text-gray-900">{taxCompliance.estimatedTaxForm}</p>
                    </div>
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Filing Information</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Tax Year</label>
                      <p className="text-lg font-medium text-gray-900">{taxCompliance.taxYear}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Next Filing Date</label>
                      <p className="text-lg font-medium text-gray-900">{taxCompliance.nextFilingDate}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Filing Status</label>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Up to date
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Compliance Requirements */}
              <div className="mt-6 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Compliance Requirements</h3>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <CheckCircle className="text-green-500 mt-1 mr-3" size={20} />
                    <div>
                      <h4 className="font-medium text-gray-900">Tax Form Submission</h4>
                      <p className="text-sm text-gray-600">Form W-9 submitted and verified</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="text-green-500 mt-1 mr-3" size={20} />
                    <div>
                      <h4 className="font-medium text-gray-900">Tax Residency Verification</h4>
                      <p className="text-sm text-gray-600">Tax residency status confirmed</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="text-green-500 mt-1 mr-3" size={20} />
                    <div>
                      <h4 className="font-medium text-gray-900">Address Verification</h4>
                      <p className="text-sm text-gray-600">Address verified with supporting documentation</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tax Resources */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex">
                  <Info className="text-blue-500 mr-2 mt-1" size={20} />
                  <div>
                    <h4 className="font-medium text-gray-900">Tax Information</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      For more information about tax obligations and requirements, please review our tax documentation or consult with a tax professional.
                      Your tax information is used to determine applicable withholding rates and to generate required tax forms.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'resources' && (
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-6">Tax Resources</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Tax Forms</h3>
                  <ul className="space-y-3">
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <FileIcon className="text-blue-500 mr-3" />
                        <span className="font-medium text-gray-900">Form W-9</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <Download size={16} className="mr-1" />
                        Download
                      </button>
                    </li>
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <FileIcon className="text-blue-500 mr-3" />
                        <span className="font-medium text-gray-900">Form W-8BEN</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <Download size={16} className="mr-1" />
                        Download
                      </button>
                    </li>
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div className="flex items-center">
                        <FileIcon className="text-blue-500 mr-3" />
                        <span className="font-medium text-gray-900">Form 1099-MISC</span>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <Download size={16} className="mr-1" />
                        Download
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Guides & Help</h3>
                  <ul className="space-y-3">
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Tax Information Guide</h4>
                        <p className="text-sm text-gray-600">How to fill out tax forms</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <ExternalLink size={16} className="mr-1" />
                        View
                      </button>
                    </li>
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Tax Withholding FAQ</h4>
                        <p className="text-sm text-gray-600">Common questions about withholding</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <ExternalLink size={16} className="mr-1" />
                        View
                      </button>
                    </li>
                    <li className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">Tax Reporting Thresholds</h4>
                        <p className="text-sm text-gray-600">Information about reporting requirements</p>
                      </div>
                      <button className="text-blue-600 hover:text-blue-900 flex items-center">
                        <ExternalLink size={16} className="mr-1" />
                        View
                      </button>
                    </li>
                  </ul>
                </div>
              </div>

              {/* External Resources */}
              <div className="mt-6 border border-gray-200 rounded-lg p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">External Resources</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-900">IRS Forms</h4>
                    <p className="text-sm text-gray-600 mt-1">Official IRS tax forms and instructions</p>
                    <button className="mt-2 text-blue-600 hover:text-blue-900 text-sm flex items-center">
                      Visit IRS Website
                      <ExternalLink size={14} className="ml-1" />
                    </button>
                  </div>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <h4 className="font-medium text-gray-900">Tax Professional</h4>
                    <p className="text-sm text-gray-600 mt-1">Consult with a tax professional for your specific situation</p>
                    <button className="mt-2 text-blue-600 hover:text-blue-900 text-sm flex items-center">
                      Find a Tax Professional
                      <ExternalLink size={14} className="ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// FileIcon component for tax documents
const FileIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

export default TaxInformation;