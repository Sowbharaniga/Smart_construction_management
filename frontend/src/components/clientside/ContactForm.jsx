import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Header from './Header';
import Footer from './Footer';
import { URL } from '../../../url';

const ContactForm = ({ className = '' }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNo: '',
    message: '',
  });

  const [errorMessage, setErrorMessage] = useState('');

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMessage('');
  };

  const validatePhoneNo = (phoneNo) => {
    const phoneRegex = /^\d{10}$|^\d{3}-\d{3}-\d{4}$/;
    return phoneRegex.test(phoneNo);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validatePhoneNo(formData.phoneNo)) {
      setErrorMessage('Please enter a valid phone number (e.g., 123-456-7890 or 1234567890)');
      return;
    }

    try {
      const response = await axios.post(URL+"/requestform", formData, {
        headers: { 'Content-Type': 'application/json' },
      });

      console.log('Form Submitted:', response.data);

      alert('Your request has been submitted successfully!');

      setFormData({
        name: '',
        email: '',
        phoneNo: '',
        message: '',
      });
      setErrorMessage('');
    } catch (error) {
      console.error('Error:', error);
      setErrorMessage('There was an error submitting your request. Please try again.');
    }
  };


  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <Header />

      {/* Main Content with padding to account for fixed header */}
      <div className="flex-grow pt-20"> {/* Adjusted to match the Header height */}
        <div className="max-w-7xl mx-auto px-6 md:px-8 py-16">
          {/* Page Title Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Contact Us</h1>
            <div className="w-20 h-1 bg-orange-500 mx-auto mb-6"></div>
            <p className="text-gray-600 text-lg max-w-2xl mx-auto">
              Have a project in mind? We'd love to hear from you. Get in touch with our team and let's discuss how we can bring your vision to life.
            </p>
          </div>

          <div className="flex flex-col lg:flex-row gap-16 mb-16">
            {/* Left Section - Contact Info */}
            <div className="w-full lg:w-1/2">
              <div className="space-y-12"> {/* Increased spacing between sections */}
                <div>
                  <h2 className="text-2xl font-bold mb-8">Our Offices</h2>
                  
                  {/* Phone Number */}
                  <div className="flex items-start mb-10"> {/* Added margin-bottom */}
                    <div className="bg-orange-500 rounded-full p-4 mr-6 flex-shrink-0 w-16 h-16 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">Phone number</h3>
                      <p className="text-lg">91-9876543210</p>
                    </div>
                  </div>
                  
                  {/* Email Address */}
                  <div className="flex items-start mb-10"> {/* Added margin-bottom */}
                    <div className="bg-orange-500 rounded-full p-4 mr-6 flex-shrink-0 w-16 h-16 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">Email address</h3>
                      <p className="text-lg">smartconstruct@gmail.com</p>
                    </div>
                  </div>
                  
                  {/* Sales Office */}
                  <div className="flex items-start mb-10"> {/* Added margin-bottom */}
                    <div className="bg-orange-500 rounded-full p-4 mr-6 flex-shrink-0 w-16 h-16 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">Smart Constructions - Sales</h3>
                      <p className="text-lg">82/238,  Road No 12,</p>
                      <p className="text-lg">MLA Colony, Banjara Hills, Chennai</p>
                    </div>
                  </div>
                  
                  {/* Operations Office */}
                  <div className="flex items-start mb-10"> {/* Added margin-bottom */}
                    <div className="bg-orange-500 rounded-full p-4 mr-6 flex-shrink-0 w-16 h-16 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold mb-2">Smart Constructions - Operations Wing</h3>
                      <p className="text-lg">123 Construction, Sathyamangalam, Erode</p>
                    </div>
                  </div>
                </div>

                {/* Business Hours */}
                <div className="bg-gray-50 p-6 rounded-lg mt-8"> {/* Added margin-top */}
                  <h3 className="text-xl font-bold mb-4">Business Hours</h3>
                  <div className="space-y-2 text-gray-700">
                    <div className="flex justify-between">
                      <span>Monday - Friday</span>
                      <span className="font-semibold">9:00 AM - 6:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Saturday</span>
                      <span className="font-semibold">10:00 AM - 4:00 PM</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Sunday</span>
                      <span className="font-semibold text-red-500">Closed</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Right Section - Contact Form */}
            <div className="w-full lg:w-1/2">
              <div className="bg-white p-8 rounded-lg shadow-sm border">
                <h2 className="text-3xl font-bold mb-3">GET IN TOUCH</h2>
                <div className="w-20 h-1 bg-orange-500 mb-6"></div>
                <p className="text-gray-600 mb-6">
                  Fill out the form below and our team will get back to you within 24 hours.
                </p>
                
                {errorMessage && (
                  <div className="bg-red-100 text-red-700 p-3 rounded-lg mb-6">{errorMessage}</div>
                )}
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      value={formData.name}
                      className="w-full border border-gray-300 p-4 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      onChange={handleChange}
                      placeholder="Your full name"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      className="w-full border border-gray-300 p-4 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="phoneNo" className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      id="phoneNo"
                      name="phoneNo"
                      type="tel"
                      value={formData.phoneNo}
                      className="w-full border border-gray-300 p-4 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      onChange={handleChange}
                      placeholder="123-456-7890 or 1234567890"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-2">
                      Message *
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows="5"
                      value={formData.message}
                      className="w-full border border-gray-300 p-4 rounded-md focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-colors"
                      onChange={handleChange}
                      placeholder="Tell us about your project or inquiry..."
                      required
                    ></textarea>
                  </div>
                  
                  <div>
                    <button
                      type="submit"
                      className="px-12 py-4 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-md transition duration-300 transform hover:scale-105"
                    >
                      SUBMIT MESSAGE
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Full Width */}
      <div className="w-full">
        <Footer />
      </div>
    </div>
  );
};

export default ContactForm;