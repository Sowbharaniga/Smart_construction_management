import React, { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer'; 
import aboutimage from '../../images/aboutimage.jpg'
import backgroundimage from '../../images/backgroundimage.jpg'
import recentproject1 from '../../images/recentproject1.jpg'
import recentproject2 from '../../images/recentproject2.jpg'
import recentproject3 from '../../images/recentproject3.jpg'
import recentproject4 from '../../images/recentproject4.jpg'

const HomePageContent = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [showMoreContent, setShowMoreContent] = useState(false);

  useEffect(() => {
    // Check if we need to scroll to a specific section
    if (location.search === '?scrollTo=recent-projects') {
      setTimeout(() => {
        const recentProjectsSection = document.getElementById('recent-projects-section');
        if (recentProjectsSection) {
          recentProjectsSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [location.search]);

  const handleLearnMore = () => {
    setShowMoreContent(!showMoreContent);
  };

  const handleReadMore = () => {
    navigate('/about');
  };

  const projects = [
    {
      id: 1,
      image: `${recentproject1}`,
      location: "No. 45, North Usman Road, T. Nagar,Chennai – 600017,",
      area: "40,000 Sft",
      alt: "Modern apartment building with decorative facade at night",
      description: "Luxury apartment complex with modern amenities and sustainable design.",
      status: "Completed"
    },
    {
      id: 2,
      image:`${recentproject2}`,
      location: "No. 27, L.B. Road, Adyar,Chennai – 600020,",
      area: "28,500 Sft",
      alt: "Contemporary house with balcony and planters",
      description: "Contemporary residential development with green spaces.",
      status: "In Progress"
    },
    {
      id: 3,
      image:`${recentproject3}`,
      location: "Plot No. 12, 2nd Avenue, Anna Nagar,Chennai – 600040,",
      area: "32,000 Sft",
      alt: "White villa with landscaped garden",
      description: "Premium villas with smart home integration and landscaped gardens.",
      status: "Completed"
    },
    {
      id: 4,
      image:`${recentproject4}`,
      location: "No. 18, Velachery Main Road, Velachery,Chennai – 600042,",
      area: "24,600 Sft",
      alt: "Modern duplex with wooden accents",
      description: "Modern residential complex with sustainable materials.",
      status: "In Progress"
    }
  ];

  const handleViewProject = (projectId) => {
    // Check if user is logged in
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    navigate(`/clientdashboard/projects/${projectId}`);
  };

  const handleViewAllProjects = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    navigate('/clientdashboard');
  };

  const handleContactUs = () => {
    navigate('/contact');
  };

  return (
    <div className="relative overflow-x-hidden">
      {/* Header Component */}
      <Header />

      {/* Hero Section */}
      <div className="h-screen relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={backgroundimage}
            alt="Construction site worker"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/60"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-20 container mx-auto px-4 lg:px-8">
          <div className="mt-32 lg:mt-40 max-w-2xl">
            <span className="text-orange-500 font-semibold text-sm tracking-wider">
              IT'S AN AMAZING SERVICE!
            </span>

            <h1 className="text-white text-4xl lg:text-5xl font-bold mt-4 leading-tight">
              Construction Solution We
              <br />
              Build Your Dream
            </h1>

            <p className="text-gray-300 mt-6 max-w-xl text-base">
              Transform the way you manage construction projects with real-time tracking, transparent updates, and seamless communication between contractors and clients.
            </p>

            <div className="flex gap-4 mt-8">
              <button
                onClick={handleReadMore}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded text-sm font-semibold transition-colors"
              >
                READ MORE
              </button>

              <button
                onClick={handleContactUs}
                className="bg-transparent hover:bg-orange-500/10 text-white border border-orange-500 px-8 py-3 rounded text-sm font-semibold transition-colors"
              >
                GET STARTED
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* About Us Section */}
      <div id="about-section">
        <section className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row gap-12 mb-16">
              <div className="lg:w-1/2 space-y-6">
                <div>
                  <span className="text-orange-500 font-semibold text-sm uppercase tracking-wider">
                    About Us
                  </span>
                  <h2 className="text-4xl font-bold text-gray-900 mt-2 mb-6">
                    Masters of Commercial & Industrial Construction
                  </h2>
                </div>

                <p className="text-gray-600 leading-relaxed">
                  With 12 years of focused expertise, we have become the go-to partner for ambitious commercial 
                  and industrial projects, successfully delivering over 350 builds. Our team of specialists employs 
                  robust project management methodologies and advanced pre-construction planning to mitigate risks 
                  and deliver facilities that enhance productivity, safety, and ROI for your business.
                </p>

                <p className="text-gray-600 leading-relaxed">
                  We understand the critical importance of budget adherence, strict timelines, and minimal operational disruption. 
                  management team provides regular updates on construction progress, ensuring you're always 
                  in the loop. From residential builds to commercial projects, we deliver quality results 
                  that stand the test of time.
                </p>

                {/* EXPANDABLE CONTENT */}
                {showMoreContent && (
                  <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-2xl font-bold text-gray-900 mt-6">Our Core Expertise</h3>
                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">🏗️ Commercial Construction</h4>
                        <p className="text-gray-600 text-sm">Office buildings, retail spaces, and commercial complexes</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">🏭 Industrial Projects</h4>
                        <p className="text-gray-600 text-sm">Factories, warehouses, and industrial facilities</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">🏠 Residential Development</h4>
                        <p className="text-gray-600 text-sm">Apartments, villas, and housing complexes</p>
                      </div>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-semibold text-gray-900 mb-2">🌱 Sustainable Building</h4>
                        <p className="text-gray-600 text-sm">Green construction and eco-friendly practices</p>
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold text-gray-900 mt-6">Why Choose Us</h3>
                    <ul className="text-gray-600 list-disc list-inside space-y-2">
                      <li>12+ years of construction industry experience</li>
                      <li>350+ successful projects completed</li>
                      <li>Quality assurance and compliance guarantee</li>
                      <li>Transparent project management</li>
                      <li>On-time delivery with budget adherence</li>
                      <li>24/7 client support and communication</li>
                    </ul>

                    <div className="bg-orange-50 border-l-4 border-orange-500 p-4 mt-4">
                      <p className="text-gray-700 font-semibold">
                        "We don't just build structures; we build relationships and deliver dreams that stand the test of time."
                      </p>
                    </div>
                  </div>
                )}

                {/* LEARN MORE BUTTON */}
                <button 
                  onClick={handleLearnMore}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded text-sm font-semibold transition-colors mt-4 flex items-center gap-2"
                >
                  {showMoreContent ? 'SHOW LESS' : 'LEARN MORE'}
                  <svg 
                    className={`w-4 h-4 transition-transform duration-300 ${showMoreContent ? 'rotate-180' : ''}`} 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
              <div className="lg:w-1/2">
                <div className="relative h-[500px] rounded-lg overflow-hidden group">
                  <img
                    src={aboutimage}
                    alt="Construction site"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500"></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Projects Section */}
      <div id="recent-projects-section">
        <div className="flex flex-col min-h-screen bg-white">
          {/* Header */}
          <div className="py-1 bg-gray-50">
            <div className="container mx-auto px-4">
              <div className="text-center mb-8">
                <p className="text-orange-500 font-medium">RECENT PROJECTS</p>
                <h2 className="text-3xl font-bold text-gray-900 mt-2">Featured Construction Projects</h2>
                <div className="w-20 h-1 bg-orange-500 mx-auto mt-4"></div>
              </div>
            </div>
          </div>

          {/* Portfolio Grid */}
          <div className="container mx-auto px-4 py-8">
            <div className="grid grid-cols-12 gap-6">
              {/* Left column - wider and aligned with second right image */}
              <div className="col-span-6 md:col-span-5">
                <div className="relative group overflow-hidden h-[600px]">
                  <img 
                    src={projects[0].image}
                    alt={projects[0].alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-10 transition-opacity duration-300 group-hover:bg-opacity-40"></div>
                  
                  <div className="absolute bottom-0 left-0 w-full p-4 bg-white bg-opacity-90 transform translate-y-full transition-transform duration-300 group-hover:translate-y-0">
                    <h3 className="text-lg font-bold text-gray-900">{projects[0].location}</h3>
                    <p className="text-gray-700">{projects[0].area}</p>
                  </div>
                </div>
              </div>
              
              {/* Right column */}
              <div className="col-span-6 md:col-span-7">
                <div className="grid grid-cols-2 gap-6">
                  {/* Top row */}
                  <div className="relative group overflow-hidden h-64">
                    <img 
                      src={projects[1].image}
                      alt={projects[1].alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-10 transition-opacity duration-300 group-hover:bg-opacity-40"></div>
                    
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-white bg-opacity-90 transform translate-y-full transition-transform duration-300 group-hover:translate-y-0">
                      <h3 className="text-lg font-bold text-gray-900">{projects[1].location}</h3>
                      <p className="text-gray-700">{projects[1].area}</p>
                    </div>
                  </div>
                  
                  <div className="relative group overflow-hidden h-64">
                    <img 
                      src={projects[2].image}
                      alt={projects[2].alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-10 transition-opacity duration-300 group-hover:bg-opacity-40"></div>
                    
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-white bg-opacity-90 transform translate-y-full transition-transform duration-300 group-hover:translate-y-0">
                      <h3 className="text-lg font-bold text-gray-900">{projects[2].location}</h3>
                      <p className="text-gray-700">{projects[2].area}</p>
                    </div>
                  </div>
                  
                  {/* Bottom row */}
                  <div className="relative group overflow-hidden h-62">
                    <img 
                      src={projects[3].image}
                      alt={projects[3].alt}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-10 transition-opacity duration-300 group-hover:bg-opacity-40"></div>
                    
                    <div className="absolute bottom-0 left-0 w-full p-4 bg-white bg-opacity-90 transform translate-y-full transition-transform duration-300 group-hover:translate-y-0">
                      <h3 className="text-lg font-bold text-gray-900">{projects[3].location}</h3>
                      <p className="text-gray-700">{projects[3].area}</p>
                    </div>
                  </div>
                  
                  <div className="relative h-68">
                    <div className="border-2 border-orange-500 p-4 w-full h-full flex flex-col items-center justify-center bg-white">
                      <h2 className="text-xl font-bold text-gray-900 mb-2">Projects Portfolio</h2>
                      <p className="text-gray-700 mb-4">Enter this creative space to explore</p>
                      <button 
                        onClick={handleViewAllProjects}
                        className="bg-orange-500 text-white font-bold py-2 px-4 hover:bg-orange-600 transition duration-300 border border-orange-600"
                      >
                        VIEW MY PROJECTS
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Us Section */}
      <div className="py-16 bg-gray-100">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-orange-500 font-semibold text-sm tracking-wider">GET IN TOUCH</span>
            <h2 className="text-3xl lg:text-4xl font-bold mt-2 text-[#002333]">Start Your Project With Us</h2>
            <div className="w-20 h-1 bg-orange-500 mx-auto mt-4"></div>
            <p className="text-gray-600 max-w-2xl mx-auto mt-6">
              Ready to bring your construction dream to life? Our team of experts is here to help you turn your vision into reality. Contact us today to discuss your project needs.
            </p>
          </div>

          {/* Contact Button */}
          <div className="flex justify-center mt-8">
            <button
              onClick={handleContactUs}
              className="bg-orange-500 hover:bg-orange-600 text-white px-10 py-4 rounded text-sm font-semibold transition-colors flex items-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              CONTACT US NOW
            </button>
          </div>
        </div>
      </div>
      
      <Footer/>
    </div>
  );
};

export default HomePageContent;