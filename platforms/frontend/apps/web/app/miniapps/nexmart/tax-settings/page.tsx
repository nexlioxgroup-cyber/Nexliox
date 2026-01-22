'use client';

import React, { useState } from 'react';
import { DollarSign, Calculator, MapPin, Globe, Shield, Package, CreditCard, User, Settings, Info, AlertCircle, CheckCircle, XCircle, Clock } from 'lucide-react';

interface TaxRegion {
  id: string;
  name: string;
  code: string;
  rate: number;
  enabled: boolean;
  description: string;
}

interface TaxRule {
  id: string;
  name: string;
  type: 'product' | 'shipping' | 'service';
  rate: number;
  regions: string[];
  enabled: boolean;
}

const TaxSettings = () => {
  const [taxRegions, setTaxRegions] = useState<TaxRegion[]>([
    {
      id: '1',
      name: 'California',
      code: 'CA',
      rate: 8.25,
      enabled: true,
      description: 'State tax rate for California'
    },
    {
      id: '2',
      name: 'New York',
      code: 'NY',
      rate: 8.25,
      enabled: true,
      description: 'State tax rate for New York'
    },
    {
      id: '3',
      name: 'Texas',
      code: 'TX',
      rate: 6.25,
      enabled: false,
      description: 'State tax rate for Texas'
    },
    {
      id: '4',
      name: 'International',
      code: 'INT',
      rate: 0,
      enabled: true,
      description: 'Default rate for international orders'
    }
  ]);

  const [taxRules, setTaxRules] = useState<TaxRule[]>([
    {
      id: '1',
      name: 'Standard Product Tax',
      type: 'product',
      rate: 8.25,
      regions: ['CA', 'NY'],
      enabled: true
    },
    {
      id: '2',
      name: 'Shipping Tax',
      type: 'shipping',
      rate: 0,
      regions: ['CA'],
      enabled: true
    },
    {
      id: '3',
      name: 'Digital Service Tax',
      type: 'service',
      rate: 5.0,
      regions: ['CA', 'NY'],
      enabled: true
    }
  ]);

  const [showRegionForm, setShowRegionForm] = useState(false);
  const [showRuleForm, setShowRuleForm] = useState(false);
  const [newRegion, setNewRegion] = useState({
    name: '',
    code: '',
    rate: 0,
    description: ''
  });
  const [newRule, setNewRule] = useState({
    name: '',
    type: 'product',
    rate: 0,
    regions: [] as string[]
  });

  const toggleRegion = (id: string) => {
    setTaxRegions(prev => 
      prev.map(region => 
        region.id === id ? { ...region, enabled: !region.enabled } : region
      )
    );
  };

  const toggleRule = (id: string) => {
    setTaxRules(prev => 
      prev.map(rule => 
        rule.id === id ? { ...rule, enabled: !rule.enabled } : rule
      )
    );
  };

  const addRegion = () => {
    if (newRegion.name && newRegion.code && newRegion.rate >= 0) {
      const region: TaxRegion = {
        id: (taxRegions.length + 1).toString(),
        name: newRegion.name,
        code: newRegion.code,
        rate: newRegion.rate,
        enabled: true,
        description: newRegion.description
      };
      setTaxRegions([...taxRegions, region]);
      setNewRegion({ name: '', code: '', rate: 0, description: '' });
      setShowRegionForm(false);
    }
  };

  const addRule = () => {
    if (newRule.name && newRule.rate >= 0) {
      const rule: TaxRule = {
        id: (taxRules.length + 1).toString(),
        name: newRule.name,
        type: newRule.type as 'product' | 'shipping' | 'service',
        rate: newRule.rate,
        regions: newRule.regions,
        enabled: true
      };
      setTaxRules([...taxRules, rule]);
      setNewRule({ name: '', type: 'product', rate: 0, regions: [] });
      setShowRuleForm(false);
    }
  };

  const removeRegion = (id: string) => {
    setTaxRegions(prev => prev.filter(region => region.id !== id));
  };

  const removeRule = (id: string) => {
    setTaxRules(prev => prev.filter(rule => rule.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center">
            <div className="p-3 bg-blue-100 rounded-lg mr-4">
              <DollarSign className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Tax Settings</h1>
              <p className="text-gray-600 mt-2">Configure tax rates and rules for your business</p>
            </div>
          </div>
        </div>

        {/* Tax Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 mr-4">
                <Calculator className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">24</p>
                <p className="text-gray-500 text-sm">Active Tax Regions</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 mr-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">18</p>
                <p className="text-gray-500 text-sm">Active Tax Rules</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 mr-4">
                <Globe className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-gray-500 text-sm">International Rates</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tax Regions Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg mr-3">
                <MapPin className="h-5 w-5 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold">Tax Regions</h2>
            </div>
            <button 
              onClick={() => setShowRegionForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
            >
              <Settings className="h-4 w-4 mr-2" />
              Add Region
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Region</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Code</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {taxRegions.map((region) => (
                  <tr key={region.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{region.name}</div>
                      <div className="text-sm text-gray-500">{region.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {region.code}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {region.rate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        region.enabled 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {region.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => toggleRegion(region.id)}
                          className={`p-1 rounded ${
                            region.enabled 
                              ? 'text-red-600 hover:text-red-900' 
                              : 'text-green-600 hover:text-green-900'
                          }`}
                        >
                          {region.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button 
                          onClick={() => removeRegion(region.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tax Rules Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg mr-3">
                <Settings className="h-5 w-5 text-green-600" />
              </div>
              <h2 className="text-xl font-semibold">Tax Rules</h2>
            </div>
            <button 
              onClick={() => setShowRuleForm(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center"
            >
              <Settings className="h-4 w-4 mr-2" />
              Add Rule
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rule Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Regions</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {taxRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="font-medium text-gray-900">{rule.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 capitalize">
                      {rule.type}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {rule.rate}%
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {rule.regions.join(', ')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        rule.enabled 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {rule.enabled ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button 
                          onClick={() => toggleRule(rule.id)}
                          className={`p-1 rounded ${
                            rule.enabled 
                              ? 'text-red-600 hover:text-red-900' 
                              : 'text-green-600 hover:text-green-900'
                          }`}
                        >
                          {rule.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button 
                          onClick={() => removeRule(rule.id)}
                          className="text-red-600 hover:text-red-900 p-1"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Tax Information Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-6">
            <div className="p-2 bg-yellow-100 rounded-lg mr-3">
              <Info className="h-5 w-5 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold">Tax Information</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Tax Calculation Method</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="calculationMethod"
                    value="exclusive"
                    defaultChecked
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Tax Exclusive (Tax added to product price)
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="calculationMethod"
                    value="inclusive"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Tax Inclusive (Tax included in product price)
                  </label>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 mb-3">Tax Rounding</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="roundingMethod"
                    value="round"
                    defaultChecked
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Round to nearest cent
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    name="roundingMethod"
                    value="up"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                  />
                  <label className="ml-2 text-sm text-gray-700">
                    Always round up
                  </label>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h3 className="font-medium text-gray-900 mb-3">Tax Exempt Categories</h3>
            <div className="flex flex-wrap gap-2">
              {['Clothing', 'Food', 'Medicine', 'Books', 'Electronics'].map((category) => (
                <label key={category} className="flex items-center">
                  <input
                    type="checkbox"
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 rounded"
                  />
                  <span className="ml-2 text-sm text-gray-700">{category}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 flex justify-end">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center">
            <Settings className="h-5 w-5 mr-2" />
            Save Tax Settings
          </button>
        </div>

        {/* Add Region Modal */}
        {showRegionForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Add New Tax Region</h3>
                  <button 
                    onClick={() => setShowRegionForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Region Name</label>
                    <input
                      type="text"
                      value={newRegion.name}
                      onChange={(e) => setNewRegion({...newRegion, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., California"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Region Code</label>
                    <input
                      type="text"
                      value={newRegion.code}
                      onChange={(e) => setNewRegion({...newRegion, code: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., CA"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                    <input
                      type="number"
                      value={newRegion.rate}
                      onChange={(e) => setNewRegion({...newRegion, rate: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 8.25"
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <input
                      type="text"
                      value={newRegion.description}
                      onChange={(e) => setNewRegion({...newRegion, description: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Description of this tax region"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowRegionForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addRegion}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Add Region
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Add Rule Modal */}
        {showRuleForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
              <div className="p-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold">Add New Tax Rule</h3>
                  <button 
                    onClick={() => setShowRuleForm(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
                    <input
                      type="text"
                      value={newRule.name}
                      onChange={(e) => setNewRule({...newRule, name: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Standard Product Tax"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Rule Type</label>
                    <select
                      value={newRule.type}
                      onChange={(e) => setNewRule({...newRule, type: e.target.value as 'product' | 'shipping' | 'service'})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="product">Product Tax</option>
                      <option value="shipping">Shipping Tax</option>
                      <option value="service">Service Tax</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
                    <input
                      type="number"
                      value={newRule.rate}
                      onChange={(e) => setNewRule({...newRule, rate: parseFloat(e.target.value) || 0})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 8.25"
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Applicable Regions</label>
                    <select
                      multiple
                      value={newRule.regions}
                      onChange={(e) => setNewRule({
                        ...newRule, 
                        regions: Array.from(e.target.selectedOptions, option => option.value)
                      })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32"
                    >
                      {taxRegions.map(region => (
                        <option key={region.id} value={region.code}>{region.name} ({region.code})</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    onClick={() => setShowRuleForm(false)}
                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={addRule}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                  >
                    Add Rule
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaxSettings;