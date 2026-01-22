'use client';

import React, { useState } from 'react';
import { 
  CreditCard, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  AlertTriangle,
  Shield,
  Eye,
  EyeOff
} from 'lucide-react';

interface PaymentMethod {
  id: string;
  type: 'credit' | 'debit' | 'paypal';
  lastFour: string;
  expiry: string;
  cardholderName: string;
  isDefault: boolean;
  brand: string;
}

const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm1',
    type: 'credit',
    lastFour: '1234',
    expiry: '12/25',
    cardholderName: 'John Doe',
    isDefault: true,
    brand: 'Visa'
  },
  {
    id: 'pm2',
    type: 'debit',
    lastFour: '5678',
    expiry: '06/24',
    cardholderName: 'John Doe',
    isDefault: false,
    brand: 'Mastercard'
  },
  {
    id: 'pm3',
    type: 'paypal',
    lastFour: '',
    expiry: '',
    cardholderName: 'john.doe@example.com',
    isDefault: false,
    brand: 'PayPal'
  }
];

const PaymentMethodsPage = () => {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(mockPaymentMethods);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [newPaymentMethod, setNewPaymentMethod] = useState<Omit<PaymentMethod, 'id' | 'isDefault'>>({
    type: 'credit',
    lastFour: '',
    expiry: '',
    cardholderName: '',
    brand: ''
  });
  const [showCVV, setShowCVV] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setNewPaymentMethod(prev => ({ ...prev, [name]: value }));
  };

  const handleAddPaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    const newMethod: PaymentMethod = {
      ...newPaymentMethod,
      id: `pm${paymentMethods.length + 1}`,
      isDefault: paymentMethods.length === 0
    };
    setPaymentMethods([...paymentMethods, newMethod]);
    setNewPaymentMethod({
      type: 'credit',
      lastFour: '',
      expiry: '',
      cardholderName: '',
      brand: ''
    });
    setIsAdding(false);
  };

  const handleEditPaymentMethod = (id: string) => {
    const method = paymentMethods.find(method => method.id === id);
    if (method) {
      const { id, isDefault, ...methodData } = method;
      setNewPaymentMethod(methodData);
      setIsEditing(id);
    }
  };

  const handleUpdatePaymentMethod = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditing) {
      setPaymentMethods(paymentMethods.map(method => 
        method.id === isEditing ? { ...newPaymentMethod, id: isEditing, isDefault: method.isDefault } : method
      ));
      setNewPaymentMethod({
        type: 'credit',
        lastFour: '',
        expiry: '',
        cardholderName: '',
        brand: ''
      });
      setIsEditing(null);
    }
  };

  const handleDeletePaymentMethod = (id: string) => {
    if (paymentMethods.length <= 1) {
      alert('You must have at least one payment method');
      return;
    }
    setPaymentMethods(paymentMethods.filter(method => method.id !== id));
  };

  const handleSetDefault = (id: string) => {
    setPaymentMethods(paymentMethods.map(method => ({
      ...method,
      isDefault: method.id === id
    })));
  };

  const getCardIcon = (brand: string) => {
    switch (brand.toLowerCase()) {
      case 'visa':
        return <div className="w-8 h-5 bg-blue-600 rounded flex items-center justify-center text-white text-xs font-bold">V</div>;
      case 'mastercard':
        return <div className="w-8 h-5 bg-red-500 rounded flex items-center justify-center text-white text-xs font-bold">M</div>;
      case 'amex':
        return <div className="w-8 h-5 bg-green-600 rounded flex items-center justify-center text-white text-xs font-bold">A</div>;
      case 'paypal':
        return <div className="w-8 h-5 bg-yellow-500 rounded flex items-center justify-center text-white text-xs font-bold">P</div>;
      default:
        return <CreditCard className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Payment Methods</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Payment Methods List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Your Payment Methods</h2>
                <button
                  className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                  onClick={() => setIsAdding(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Payment Method
                </button>
              </div>
              
              {isAdding && (
                <form onSubmit={handleAddPaymentMethod} className="mb-6 p-4 border border-gray-200 rounded-lg">
                  <h3 className="font-bold text-gray-900 mb-4">Add New Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
                      <select
                        name="type"
                        value={newPaymentMethod.type}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="credit">Credit Card</option>
                        <option value="debit">Debit Card</option>
                        <option value="paypal">PayPal</option>
                      </select>
                    </div>
                    
                    {newPaymentMethod.type !== 'paypal' ? (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                          <input
                            type="text"
                            name="lastFour"
                            value={newPaymentMethod.lastFour}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="1234"
                            maxLength={4}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                          <input
                            type="text"
                            name="expiry"
                            value={newPaymentMethod.expiry}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="MM/YY"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                          <input
                            type="text"
                            name="cardholderName"
                            value={newPaymentMethod.cardholderName}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Card Brand</label>
                          <select
                            name="brand"
                            value={newPaymentMethod.brand}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          >
                            <option value="">Select Brand</option>
                            <option value="Visa">Visa</option>
                            <option value="Mastercard">Mastercard</option>
                            <option value="Amex">American Express</option>
                            <option value="Discover">Discover</option>
                          </select>
                        </div>
                      </>
                    ) : (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">PayPal Email</label>
                        <input
                          type="email"
                          name="cardholderName"
                          value={newPaymentMethod.cardholderName}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Save Payment Method
                    </button>
                    <button
                      type="button"
                      className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium"
                      onClick={() => setIsAdding(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              
              {isEditing && (
                <form onSubmit={handleUpdatePaymentMethod} className="mb-6 p-4 border border-gray-200 rounded-lg">
                  <h3 className="font-bold text-gray-900 mb-4">Edit Payment Method</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
                      <select
                        name="type"
                        value={newPaymentMethod.type}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="credit">Credit Card</option>
                        <option value="debit">Debit Card</option>
                        <option value="paypal">PayPal</option>
                      </select>
                    </div>
                    
                    {newPaymentMethod.type !== 'paypal' ? (
                      <>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Card Number</label>
                          <input
                            type="text"
                            name="lastFour"
                            value={newPaymentMethod.lastFour}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="1234"
                            maxLength={4}
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date</label>
                          <input
                            type="text"
                            name="expiry"
                            value={newPaymentMethod.expiry}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="MM/YY"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name</label>
                          <input
                            type="text"
                            name="cardholderName"
                            value={newPaymentMethod.cardholderName}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="John Doe"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Card Brand</label>
                          <select
                            name="brand"
                            value={newPaymentMethod.brand}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                          >
                            <option value="">Select Brand</option>
                            <option value="Visa">Visa</option>
                            <option value="Mastercard">Mastercard</option>
                            <option value="Amex">American Express</option>
                            <option value="Discover">Discover</option>
                          </select>
                        </div>
                      </>
                    ) : (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">PayPal Email</label>
                        <input
                          type="email"
                          name="cardholderName"
                          value={newPaymentMethod.cardholderName}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="your.email@example.com"
                          required
                        />
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex space-x-3">
                    <button
                      type="submit"
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Update Payment Method
                    </button>
                    <button
                      type="button"
                      className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg font-medium"
                      onClick={() => setIsEditing(null)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
              
              <div className="space-y-4">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id} 
                    className={`border rounded-lg p-4 ${
                      method.isDefault ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center">
                          {getCardIcon(method.brand)}
                          <h3 className="font-medium text-gray-900 ml-2">
                            {method.type === 'paypal' ? method.brand : `${method.brand} ending in ${method.lastFour}`}
                          </h3>
                          {method.isDefault && (
                            <span className="ml-2 bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        {method.type !== 'paypal' ? (
                          <>
                            <p className="text-gray-600 mt-1">Expiry: {method.expiry}</p>
                            <p className="text-gray-600">{method.cardholderName}</p>
                          </>
                        ) : (
                          <p className="text-gray-600 mt-1">{method.cardholderName}</p>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <button
                          className="p-2 rounded-full hover:bg-gray-100"
                          onClick={() => handleSetDefault(method.id)}
                          disabled={method.isDefault}
                        >
                          <Check className={`h-4 w-4 ${method.isDefault ? 'text-blue-600' : 'text-gray-400'}`} />
                        </button>
                        <button
                          className="p-2 rounded-full hover:bg-gray-100"
                          onClick={() => handleEditPaymentMethod(method.id)}
                        >
                          <Edit3 className="h-4 w-4 text-gray-600" />
                        </button>
                        <button
                          className="p-2 rounded-full hover:bg-gray-100"
                          onClick={() => handleDeletePaymentMethod(method.id)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Payment Security */}
          <div>
            <div className="bg-white rounded-lg shadow p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Payment Security</h3>
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-start">
                    <Shield className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium text-blue-900 mb-1">Secure Processing</h4>
                      <p className="text-sm text-blue-800">
                        All payment information is encrypted and securely processed.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-green-50 rounded-lg">
                  <div className="flex items-start">
                    <Check className="h-5 w-5 text-green-600 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium text-green-900 mb-1">Verified Payments</h4>
                      <p className="text-sm text-green-800">
                        We verify your payment methods to prevent fraud and ensure security.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <div className="flex items-start">
                    <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5 mr-2" />
                    <div>
                      <h4 className="font-medium text-yellow-900 mb-1">Payment Updates</h4>
                      <p className="text-sm text-yellow-800">
                        Update expired cards to ensure uninterrupted service and successful transactions.
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Payment Methods</h4>
                  <ul className="text-sm text-gray-800 space-y-1">
                    <li className="flex items-center">
                      <CreditCard className="h-4 w-4 text-gray-500 mr-2" />
                      Credit Cards
                    </li>
                    <li className="flex items-center">
                      <CreditCard className="h-4 w-4 text-gray-500 mr-2" />
                      Debit Cards
                    </li>
                    <li className="flex items-center">
                      <div className="w-4 h-4 bg-yellow-500 rounded mr-2"></div>
                      PayPal
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentMethodsPage;