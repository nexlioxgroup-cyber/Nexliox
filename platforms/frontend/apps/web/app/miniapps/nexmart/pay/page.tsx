'use client';

import { useState } from 'react';
import { CreditCard, Wallet, DollarSign, Shield, Bell, Settings, Eye, EyeOff, QrCode, Send, Users, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank' | 'paypal';
  lastFour: string;
  expiry: string;
  brand: string;
  isDefault: boolean;
}

interface Transaction {
  id: string;
  type: 'sent' | 'received' | 'payment' | 'refund';
  amount: number;
  date: string;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  recipient?: string;
}

const NexMartPayPage = () => {
  const [balance, setBalance] = useState(1245.67);
  const [showBalance, setShowBalance] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'send' | 'receive' | 'history'>('overview');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      lastFour: '4238',
      expiry: '12/25',
      brand: 'Visa',
      isDefault: true,
    },
    {
      id: '2',
      type: 'card',
      lastFour: '7890',
      expiry: '05/26',
      brand: 'Mastercard',
      isDefault: false,
    },
    {
      id: '3',
      type: 'bank',
      lastFour: '5678',
      expiry: 'N/A',
      brand: 'Chase Bank',
      isDefault: false,
    },
  ]);
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: '1',
      type: 'payment',
      amount: 89.99,
      date: '2023-11-15',
      description: 'Wireless Headphones',
      status: 'completed',
      recipient: 'NexMart Electronics'
    },
    {
      id: '2',
      type: 'received',
      amount: 25.00,
      date: '2023-11-10',
      description: 'Refund',
      status: 'completed',
      recipient: 'John Smith'
    },
    {
      id: '3',
      type: 'sent',
      amount: 15.00,
      date: '2023-11-05',
      description: 'Dinner Payment',
      status: 'completed',
      recipient: 'Sarah Johnson'
    },
    {
      id: '4',
      type: 'payment',
      amount: 129.99,
      date: '2023-10-28',
      description: 'Smart Watch',
      status: 'completed',
      recipient: 'NexMart Tech'
    },
    {
      id: '5',
      type: 'refund',
      amount: 49.99,
      date: '2023-10-20',
      description: 'Returned Item',
      status: 'completed',
      recipient: 'NexMart Store'
    }
  ]);

  const handleSendMoney = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recipient || !amount) {
      alert('Please enter recipient and amount');
      return;
    }
    
    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      type: 'sent',
      amount: parseFloat(amount),
      date: new Date().toISOString().split('T')[0],
      description: `Money sent to ${recipient}`,
      status: 'completed',
      recipient: recipient
    };
    
    setTransactions([newTransaction, ...transactions]);
    setBalance(balance - parseFloat(amount));
    
    // Reset form
    setRecipient('');
    setAmount('');
    
    alert('Money sent successfully!');
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'sent': return <Send className="w-5 h-5 text-red-500" />;
      case 'received': return <DollarSign className="w-5 h-5 text-green-500" />;
      case 'payment': return <CreditCard className="w-5 h-5 text-blue-500" />;
      case 'refund': return <DollarSign className="w-5 h-5 text-purple-500" />;
      default: return <DollarSign className="w-5 h-5 text-gray-500" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'sent': return 'text-red-600';
      case 'received': return 'text-green-600';
      case 'payment': return 'text-blue-600';
      case 'refund': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-6 py-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold flex items-center gap-2">
                  <Wallet className="w-7 h-7" />
                  NexMart Pay
                </h1>
                <p className="text-green-100 mt-1">Your digital wallet for seamless payments</p>
              </div>
              <div className="flex gap-3">
                <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Bell className="w-5 h-5" />
                </button>
                <button className="p-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors">
                  <Settings className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Balance Card */}
          <div className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600">Available Balance</p>
                <div className="flex items-center gap-2 mt-1">
                  <h2 className="text-3xl font-bold text-gray-900">
                    {showBalance ? formatCurrency(balance) : '****.**'}
                  </h2>
                  <button onClick={() => setShowBalance(!showBalance)} className="text-gray-500">
                    {showBalance ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                  Send
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                  Request
                </button>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'overview'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'send'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('send')}
              >
                Send Money
              </button>
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'receive'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('receive')}
              >
                Request Money
              </button>
              <button
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'history'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('history')}
              >
                Transaction History
              </button>
            </div>
          </div>

          <div className="p-6">
            {activeTab === 'overview' && (
              <div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <Send className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="font-medium text-gray-900">Send Money</h3>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">Quickly send money to friends</p>
                    <p className="text-sm text-gray-600">No fees for NexMart Pay transfers</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-green-600" />
                      </div>
                      <h3 className="font-medium text-gray-900">Request Money</h3>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">Get paid instantly</p>
                    <p className="text-sm text-gray-600">Request payments from others</p>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <QrCode className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="font-medium text-gray-900">Scan & Pay</h3>
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">Pay with QR code</p>
                    <p className="text-sm text-gray-600">Scan to make instant payments</p>
                  </div>
                </div>

                <div className="mb-8">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
                    <button className="text-blue-600 hover:underline">View All</button>
                  </div>
                  
                  <div className="space-y-3">
                    {transactions.slice(0, 3).map((transaction) => (
                      <div key={transaction.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          {getTransactionIcon(transaction.type)}
                          <div>
                            <p className="font-medium text-gray-900">{transaction.description}</p>
                            <p className="text-sm text-gray-600">{transaction.date}</p>
                          </div>
                        </div>
                        <div className={`font-medium ${getTransactionColor(transaction.type)}`}>
                          {transaction.type === 'sent' || transaction.type === 'payment' ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h2>
                  
                  <div className="space-y-3">
                    {paymentMethods.map((method) => (
                      <div key={method.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                            {method.type === 'card' ? <CreditCard className="w-5 h-5 text-gray-600" /> : 
                             method.type === 'bank' ? <DollarSign className="w-5 h-5 text-gray-600" /> : 
                             <Wallet className="w-5 h-5 text-gray-600" />}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">{method.brand} ending in {method.lastFour}</p>
                            <p className="text-sm text-gray-600">{method.type === 'card' ? `Expires ${method.expiry}` : 'Bank Account'}</p>
                          </div>
                        </div>
                        {method.isDefault && (
                          <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Default</span>
                        )}
                      </div>
                    ))}
                  </div>
                  
                  <button className="w-full mt-4 py-3 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-gray-400 hover:text-gray-700">
                    + Add Payment Method
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'send' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Send Money</h2>
                
                <form onSubmit={handleSendMoney}>
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Recipient</label>
                    <input
                      type="text"
                      value={recipient}
                      onChange={(e) => setRecipient(e.target.value)}
                      placeholder="Enter email, phone, or username"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Amount</label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">$</span>
                      <input
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="0.00"
                        className="w-full pl-8 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        min="0.01"
                        step="0.01"
                      />
                    </div>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <select className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      {paymentMethods.map((method) => (
                        <option key={method.id} value={method.id}>
                          {method.brand} ending in {method.lastFour} {method.isDefault ? '(Default)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Note (Optional)</label>
                    <input
                      type="text"
                      placeholder="Add a note for the recipient"
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      Send Money
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'receive' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Request Money</h2>
                
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <div className="flex flex-col items-center justify-center py-8">
                    <div className="w-48 h-48 bg-white p-4 rounded-lg mb-6">
                      <QrCode className="w-full h-full text-gray-800" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">Scan to Pay Me</h3>
                    <p className="text-gray-600">Share this QR code to receive payments</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">Request via Link</h3>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value="https://nexmart.pay/req-abc123"
                        readOnly
                        className="flex-1 p-3 border border-gray-300 rounded-lg"
                      />
                      <button className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        Copy
                      </button>
                    </div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-3">Request via Email</h3>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        placeholder="Enter email"
                        className="flex-1 p-3 border border-gray-300 rounded-lg"
                      />
                      <button className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                <h2 className="text-xl font-semibold mb-6">Transaction History</h2>
                
                <div className="space-y-4">
                  {transactions.map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                          {getTransactionIcon(transaction.type)}
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900">{transaction.description}</h3>
                          <p className="text-sm text-gray-600">{transaction.recipient} • {transaction.date}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-medium ${getTransactionColor(transaction.type)}`}>
                          {transaction.type === 'sent' || transaction.type === 'payment' ? '-' : '+'}
                          {formatCurrency(transaction.amount)}
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {transaction.status === 'completed' ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : transaction.status === 'pending' ? (
                            <Clock className="w-4 h-4 text-yellow-500" />
                          ) : (
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          )}
                          <span className="text-xs text-gray-500 capitalize">{transaction.status}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Security Section */}
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-6 h-6 text-green-600" />
            <h2 className="text-xl font-semibold">Security & Protection</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Fraud Protection</h3>
              <p className="text-gray-600">Your payments are protected by advanced fraud detection technology that monitors for suspicious activity.</p>
            </div>
            <div>
              <h3 className="font-medium text-gray-900 mb-2">Encryption</h3>
              <p className="text-gray-600">All transactions are secured with bank-level encryption to protect your financial information.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NexMartPayPage;