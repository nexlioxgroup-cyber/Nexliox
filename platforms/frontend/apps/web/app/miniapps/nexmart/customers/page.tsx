'use client';

import React, { useState } from 'react';
import { Search, Filter, Plus, ShoppingCart, Package, Users, DollarSign, TrendingUp, TrendingDown, Eye, Heart, Star, MapPin, Edit3, Trash2, Copy, Save, AlertTriangle, Grid, List, MoreHorizontal, Calendar, User, CreditCard, Truck, CheckCircle, Clock, AlertCircle, Mail, Phone, Home, X } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  joinDate: string;
  orders: number;
  totalSpent: number;
  status: 'active' | 'inactive' | 'suspended';
  avatar: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
}

const mockCustomers: Customer[] = [
  {
    id: 'CUST-001',
    name: 'John Smith',
    email: 'john@example.com',
    phone: '(555) 123-4567',
    location: 'New York, NY',
    joinDate: '2023-05-15',
    orders: 12,
    totalSpent: 1245.50,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '123 Main St',
      city: 'New York',
      state: 'NY',
      zip: '10001'
    }
  },
  {
    id: 'CUST-002',
    name: 'Emily Johnson',
    email: 'emily@example.com',
    phone: '(555) 987-6543',
    location: 'Los Angeles, CA',
    joinDate: '2023-06-20',
    orders: 8,
    totalSpent: 876.25,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '456 Oak Ave',
      city: 'Los Angeles',
      state: 'CA',
      zip: '90001'
    }
  },
  {
    id: 'CUST-003',
    name: 'Michael Brown',
    email: 'michael@example.com',
    phone: '(555) 456-7890',
    location: 'Chicago, IL',
    joinDate: '2023-07-10',
    orders: 15,
    totalSpent: 2103.75,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '789 Pine Rd',
      city: 'Chicago',
      state: 'IL',
      zip: '60601'
    }
  },
  {
    id: 'CUST-004',
    name: 'Sarah Davis',
    email: 'sarah@example.com',
    phone: '(555) 321-0987',
    location: 'Houston, TX',
    joinDate: '2023-08-05',
    orders: 5,
    totalSpent: 423.80,
    status: 'inactive',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '321 Elm St',
      city: 'Houston',
      state: 'TX',
      zip: '77001'
    }
  },
  {
    id: 'CUST-005',
    name: 'David Wilson',
    email: 'david@example.com',
    phone: '(555) 654-3210',
    location: 'Phoenix, AZ',
    joinDate: '2023-09-12',
    orders: 22,
    totalSpent: 3156.90,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '654 Maple Dr',
      city: 'Phoenix',
      state: 'AZ',
      zip: '85001'
    }
  },
  {
    id: 'CUST-006',
    name: 'Jessica Miller',
    email: 'jessica@example.com',
    phone: '(555) 876-5432',
    location: 'Philadelphia, PA',
    joinDate: '2023-10-18',
    orders: 3,
    totalSpent: 210.45,
    status: 'suspended',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '987 Cedar Ln',
      city: 'Philadelphia',
      state: 'PA',
      zip: '19101'
    }
  },
  {
    id: 'CUST-007',
    name: 'Daniel Taylor',
    email: 'daniel@example.com',
    phone: '(555) 246-8101',
    location: 'San Antonio, TX',
    joinDate: '2023-11-22',
    orders: 18,
    totalSpent: 1876.30,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '147 Birch St',
      city: 'San Antonio',
      state: 'TX',
      zip: '78201'
    }
  },
  {
    id: 'CUST-008',
    name: 'Ashley Anderson',
    email: 'ashley@example.com',
    phone: '(555) 135-7924',
    location: 'San Diego, CA',
    joinDate: '2023-12-01',
    orders: 7,
    totalSpent: 654.20,
    status: 'active',
    avatar: '/api/placeholder/100/100',
    address: {
      street: '258 Spruce Ave',
      city: 'San Diego',
      state: 'CA',
      zip: '92101'
    }
  }
];

const CustomersPage = () => {
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLocation, setFilterLocation] = useState<string>('all');
  const [expandedCustomerId, setExpandedCustomerId] = useState<string | null>(null);

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          customer.phone.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || customer.status === filterStatus;
    const matchesLocation = filterLocation === 'all' || customer.location.includes(filterLocation);
    
    return matchesSearch && matchesStatus && matchesLocation;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'inactive': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const locations = Array.from(new Set(customers.map(customer => customer.location.split(',')[1].trim())));

  const toggleExpand = (customerId: string) => {
    setExpandedCustomerId(expandedCustomerId === customerId ? null : customerId);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
              <p className="text-gray-600 mt-2">Manage and view customer information</p>
            </div>
            <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <Plus className="h-4 w-4" />
              Add Customer
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {customers.reduce((sum, customer) => sum + customer.orders, 0)}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-purple-100 rounded-lg">
                <DollarSign className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${customers.reduce((sum, customer) => sum + customer.totalSpent, 0).toLocaleString()}
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 bg-orange-100 rounded-lg">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg. Spent</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(customers.reduce((sum, customer) => sum + customer.totalSpent, 0) / customers.length).toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </select>
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                >
                  <option value="all">All Locations</option>
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Customers List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Customer
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Location
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Orders
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Spent
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredCustomers.map((customer) => (
                  <React.Fragment key={customer.id}>
                    <tr className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <img className="h-10 w-10 rounded-full" src={customer.avatar} alt={customer.name} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                            <div className="text-sm text-gray-500">Joined {new Date(customer.joinDate).toLocaleDateString()}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{customer.email}</div>
                        <div className="text-sm text-gray-500">{customer.phone}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {customer.location}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {customer.orders}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        ${customer.totalSpent.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(customer.status)}`}>
                          {customer.status.charAt(0).toUpperCase() + customer.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button 
                          className="text-blue-600 hover:text-blue-900 mr-3"
                          onClick={() => toggleExpand(customer.id)}
                        >
                          {expandedCustomerId === customer.id ? 'Hide' : 'View'}
                        </button>
                        <button className="text-gray-600 hover:text-gray-900">
                          <MoreHorizontal className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                    {expandedCustomerId === customer.id && (
                      <tr>
                        <td colSpan={7} className="px-6 py-4 bg-gray-50">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Customer Details</h3>
                              <div className="space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Name:</span>
                                  <span className="font-medium">{customer.name}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Email:</span>
                                  <span className="font-medium">{customer.email}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Phone:</span>
                                  <span className="font-medium">{customer.phone}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Join Date:</span>
                                  <span className="font-medium">{new Date(customer.joinDate).toLocaleDateString()}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Total Orders:</span>
                                  <span className="font-medium">{customer.orders}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600">Total Spent:</span>
                                  <span className="font-medium">${customer.totalSpent.toFixed(2)}</span>
                                </div>
                              </div>
                            </div>
                            
                            <div>
                              <h3 className="font-medium text-gray-900 mb-3">Address</h3>
                              <div className="space-y-1">
                                <p>{customer.address.street}</p>
                                <p>{customer.address.city}, {customer.address.state} {customer.address.zip}</p>
                              </div>
                            </div>
                            
                            <div className="md:col-span-2">
                              <h3 className="font-medium text-gray-900 mb-3">Recent Orders</h3>
                              <div className="overflow-x-auto">
                                <table className="min-w-full">
                                  <thead>
                                    <tr className="bg-gray-100">
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-gray-200">
                                    {[1, 2, 3].map((i) => (
                                      <tr key={i}>
                                        <td className="px-4 py-2 text-sm text-gray-900">ORD-{customer.id.split('-')[1]}0{i}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">{new Date(Date.now() - i * 86400000).toLocaleDateString()}</td>
                                        <td className="px-4 py-2 text-sm text-gray-500">${(customer.totalSpent / customer.orders * (i/3)).toFixed(2)}</td>
                                        <td className="px-4 py-2 text-sm">
                                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                            Delivered
                                          </span>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Empty State */}
        {filteredCustomers.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <div className="mx-auto h-12 w-12 text-gray-400">
              <Users className="h-12 w-12" />
            </div>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No customers found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterStatus !== 'all' || filterLocation !== 'all'
                ? 'Try adjusting your search or filter to find what you\'re looking for.'
                : 'Get started by adding your first customer.'}
            </p>
            <div className="mt-6">
              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                <Plus className="h-4 w-4 mr-2" />
                Add Customer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomersPage;