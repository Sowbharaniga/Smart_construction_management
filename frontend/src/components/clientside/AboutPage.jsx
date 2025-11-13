import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, Users, Award, Clock } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import aboutimage from '../../images/aboutimage.jpg';

const AboutPage = () => {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Back Button */}
      <div className="container mx-auto px-4 lg:px-8 pt-24">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-8 transition-colors"
        >
          <ArrowLeft size={20} />
          Back to Home
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-gray-50 py-16">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-orange-500 font-semibold text-sm uppercase tracking-wider">
              About Our Company
            </span>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mt-2 mb-6">
              Building Excellence Since 2012
            </h1>
            <div className="w-20 h-1 bg-orange-500 mx-auto"></div>
          </div>

          <div className="flex flex-col lg:flex-row gap-12 items-center">
            <div className="lg:w-1/2">
              <img
                src={aboutimage}
                alt="Our construction team"
                className="w-full h-auto rounded-lg shadow-lg"
              />
            </div>
            <div className="lg:w-1/2">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">
                Masters of Commercial & Industrial Construction
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                For over 12 years, we have been at the forefront of construction excellence, 
                delivering innovative and sustainable building solutions across Tamil Nadu. 
                Our journey began with a simple vision: to transform the construction industry 
                through quality craftsmanship, transparent processes, and unwavering commitment 
                to our clients' success.
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Today, we stand proud as one of Chennai's most trusted construction partners, 
                having successfully completed over 350 projects ranging from residential complexes 
                to large-scale industrial facilities.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-white">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div className="p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Building2 className="text-orange-500" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">350+</h3>
              <p className="text-gray-600">Projects Completed</p>
            </div>
            <div className="p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-orange-500" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">50+</h3>
              <p className="text-gray-600">Expert Team Members</p>
            </div>
            <div className="p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="text-orange-500" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">12+</h3>
              <p className="text-gray-600">Years Experience</p>
            </div>
            <div className="p-6">
              <div className="bg-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="text-orange-500" size={32} />
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">98%</h3>
              <p className="text-gray-600">On-Time Delivery</p>
            </div>
          </div>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="py-16 bg-gray-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Our Story & Mission</h2>
            
            <div className="space-y-8">
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Foundation</h3>
                <p className="text-gray-600 leading-relaxed">
                  Established in 2012, our company was founded on the principles of integrity, 
                  quality, and innovation. What started as a small construction team has grown 
                  into a full-service construction management firm serving clients across 
                  residential, commercial, and industrial sectors.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h3>
                <p className="text-gray-600 leading-relaxed">
                  To deliver exceptional construction solutions that exceed client expectations 
                  through innovative design, quality craftsmanship, and sustainable practices. 
                  We are committed to building spaces that inspire, function efficiently, and 
                  stand the test of time.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h3>
                <p className="text-gray-600 leading-relaxed">
                  To be the most trusted construction partner in Tamil Nadu, recognized for 
                  our commitment to excellence, safety, and client satisfaction. We aim to 
                  continuously innovate and adapt to the evolving needs of the construction industry.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Our Values</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Quality & Excellence</h4>
                    <p className="text-gray-600 text-sm">
                      We never compromise on quality and strive for excellence in every project.
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Transparency</h4>
                    <p className="text-gray-600 text-sm">
                      Open communication and honest practices build lasting relationships.
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Innovation</h4>
                    <p className="text-gray-600 text-sm">
                      Embracing new technologies and methods to deliver better results.
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg shadow-sm">
                    <h4 className="font-bold text-gray-900 mb-2">Safety First</h4>
                    <p className="text-gray-600 text-sm">
                      Ensuring the well-being of our team and clients is our top priority.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-16 bg-orange-500">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Start Your Project?</h2>
          <p className="text-orange-100 mb-8 max-w-2xl mx-auto">
            Let's discuss how we can bring your construction vision to life with our expertise and dedication.
          </p>
          <button
            onClick={() => navigate('/contact')}
            className="bg-white text-orange-500 hover:bg-gray-100 px-8 py-3 rounded font-semibold transition-colors"
          >
            CONTACT US TODAY
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default AboutPage;