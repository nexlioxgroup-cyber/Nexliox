'use client';

import React, { useState } from 'react';
import { 
  Phone, 
  Mail, 
  MessageSquare, 
  Clock, 
  MapPin, 
  Star,
  Send,
  CheckCircle,
  AlertCircle,
  Users,
  Headphones
} from 'lucide-react';

const ContactCustomerServicePage = () => {
  const [contactMethod, setContactMethod] = useState('chat');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    category: 'general'
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const contactOptions = [
    {
      id: 'chat',
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      icon: <MessageSquare className="h-8 w-8 text-blue-600" />,
      waitTime: 'Under 1 minute',
      availability: '24/7'
    },
    {
      id: 'call',
      title: 'Phone Support',
      description: 'Speak directly with a support representative',
      icon: <Phone className="h-8 w-8 text-green-600" />,
      waitTime: 'Under 2 minutes',
      availability: '24/7'
    },
    {
      id: 'email',
      title: 'Email Support',
      description: 'Send us a message and we\'ll respond within 24 hours',
      icon: <Mail className="h-8 w-8 text-purple-600" />,
      waitTime: 'Within 24 hours',
      availability: '24/7'
    }
  ];

  const contactNumbers = [
    { label: 'General Support', number: '1-800-NEXMART (1-800-639-6278)' },
    { label: 'Order Support', number: '1-800-NEXORD (1-800-639-6737)' },
    { label: 'Technical Support', number: '1-800-NEXTECH (1-800-639-8324)' }
  ];

  const frequentlyAskedQuestions = [
    {
      question: 'How do I track my order?',
      answer: 'You can track your order by visiting the "Your Orders" section in your account or by entering your order number on our tracking page.'
    },
    {
      question: 'What is your return policy?',
      answer: 'We offer a 30-day return policy for most items. Items must be in original condition with all tags attached.'
    },
    {
      question: 'How do I change my shipping address?',
      answer: 'You can update your shipping address in the "Your Account" section under "Addresses".'
    },
    {
      question: 'Can I cancel my order?',
      answer: 'Orders can be canceled before they are shipped. Visit "Your Orders" to cancel eligible orders.'
    }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate form submission
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        category: 'general'
      });
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Contact Customer Service</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We're here to help you with any questions or concerns. Choose the best way to reach our support team.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Options */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">How Can We Help You?</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {contactOptions.map((option) => (
                  <div 
                    key={option.id}
                    className={`border rounded-lg p-6 text-center cursor-pointer transition-all ${
                      contactMethod === option.id 
                        ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500 ring-opacity-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setContactMethod(option.id)}
                  >
                    <div className="flex justify-center mb-4">
                      {option.icon}
                    </div>
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{option.title}</h3>
                    <p className="text-gray-600 mb-4">{option.description}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center justify-center">
                        <Clock className="h-4 w-4 text-gray-500 mr-2" />
                        <span>Wait time: {option.waitTime}</span>
                      </div>
                      <div className="flex items-center justify-center">
                        <span>Available: {option.availability}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Contact Form */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h3 className="font-bold text-gray-900 mb-4">Send us a message</h3>
                
                {isSubmitted ? (
                  <div className="text-center py-8">
                    <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h4 className="text-xl font-bold text-gray-900 mb-2">Message Sent!</h4>
                    <p className="text-gray-600">
                      Thank you for contacting us. We'll get back to you as soon as possible.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone (Optional)</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                          name="category"
                          value={formData.category}
                          onChange={handleInputChange}
                          className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="general">General Inquiry</option>
                          <option value="order">Order Support</option>
                          <option value="return">Returns & Refunds</option>
                          <option value="technical">Technical Issue</option>
                          <option value="account">Account Issue</option>
                          <option value="other">Other</option>
                        </select>
                      </div>
                    </div>
                    
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                      <input
                        type="text"
                        name="subject"
                        value={formData.subject}
                        onChange={handleInputChange}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                      <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        required
                      ></textarea>
                    </div>
                    
                    <button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium flex items-center justify-center"
                    >
                      <Send className="h-5 w-5 mr-2" />
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
            
            {/* FAQ Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
              
              <div className="space-y-6">
                {frequentlyAskedQuestions.map((faq, index) => (
                  <div key={index} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                    <h3 className="font-bold text-gray-900 text-lg mb-2">{faq.question}</h3>
                    <p className="text-gray-600">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {/* Sidebar */}
          <div>
            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Contact Information</h2>
              
              <div className="space-y-4">
                {contactNumbers.map((contact, index) => (
                  <div key={index} className="flex items-start">
                    <Phone className="h-5 w-5 text-gray-500 mt-0.5 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">{contact.label}</p>
                      <p className="text-gray-600">{contact.number}</p>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-gray-500 mt-0.5 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Mailing Address</p>
                    <p className="text-gray-600">NexMart Customer Service</p>
                    <p className="text-gray-600">123 Customer Care Blvd</p>
                    <p className="text-gray-600">New York, NY 10001</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Support Hours */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Support Hours</h2>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Monday - Friday</span>
                  <span className="font-medium">24/7</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Saturday</span>
                  <span className="font-medium">24/7</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Sunday</span>
                  <span className="font-medium">24/7</span>
                </div>
              </div>
              
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-2" />
                  <div>
                    <h4 className="font-medium text-blue-900">Holiday Hours</h4>
                    <p className="text-sm text-blue-800 mt-1">
                      Support is available 24/7, including holidays. Response times may vary during holiday periods.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Customer Satisfaction */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Customer Satisfaction</h2>
              
              <div className="text-center mb-4">
                <div className="text-4xl font-bold text-gray-900 mb-1">4.9/5</div>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${
                        i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                      }`} 
                    />
                  ))}
                </div>
                <p className="text-gray-600">Based on 10,000+ reviews</p>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Resolved on first contact</span>
                  <span className="font-medium">89%</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Average response time</span>
                  <span className="font-medium">Under 5 min</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Customer satisfaction</span>
                  <span className="font-medium">98%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactCustomerServicePage;