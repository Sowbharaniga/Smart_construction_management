import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';

function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const [activeItem, setActiveItem] = useState('HOME');
  const [unviewedCount, setUnviewedCount] = useState(0);
  const token = localStorage.getItem('token');

  const scrollToAbout = () => {
    if (location.pathname === '/') {
      const aboutSection = document.getElementById('about-section');
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: 'smooth' });
        setActiveItem('ABOUT');
      }
    } else {
      navigate('/');
      setTimeout(() => {
        const aboutSection = document.getElementById('about-section');
        if (aboutSection) {
          aboutSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  const scrollToRecentProjects = () => {
    if (location.pathname === '/') {
      const recentProjectsSection = document.getElementById('recent-projects-section');
      if (recentProjectsSection) {
        recentProjectsSection.scrollIntoView({ behavior: 'smooth' });
        setActiveItem('RECENTPROJECTS');
      }
    } else {
      navigate('/');
      setTimeout(() => {
        const recentProjectsSection = document.getElementById('recent-projects-section');
        if (recentProjectsSection) {
          recentProjectsSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  };

  // Scroll detection for home page sections
  useEffect(() => {
    const handleScroll = () => {
      if (location.pathname === '/') {
        const scrollPosition = window.scrollY + 100; // Offset for header height
        
        // Get section positions
        const heroSection = document.getElementById('hero-section');
        const aboutSection = document.getElementById('about-section');
        const recentProjectsSection = document.getElementById('recent-projects-section');
        const contactSection = document.getElementById('contact-section');

        // Determine which section is currently in view
        if (recentProjectsSection && scrollPosition >= recentProjectsSection.offsetTop) {
          setActiveItem('RECENTPROJECTS');
        } else if (aboutSection && scrollPosition >= aboutSection.offsetTop) {
          setActiveItem('ABOUT');
        } else {
          setActiveItem('HOME');
        }
      }
    };

    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    
    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [location.pathname]);

  useEffect(() => {
    // Set active item based on current route (for page navigation)
    if (location.pathname === '/') {
      // Check if we're scrolled to a specific section via URL
      if (location.search === '?scrollTo=about') {
        setActiveItem('ABOUT');
      } else if (location.search === '?scrollTo=recent-projects') {
        setActiveItem('RECENTPROJECTS');
      }
      // Scroll-based active item is handled by the scroll event listener
    } else if (location.pathname === '/about') {
      setActiveItem('ABOUT');
    } else if (location.pathname === '/contact') {
      setActiveItem('CONTACTUS');
    } else if (location.pathname === '/clientdashboard' || location.pathname.startsWith('/clientdashboard/')) {
      setActiveItem('MYPROJECTS');
    }

    // Fetch unviewed count if logged in
    if (token) {
      axios.get('http://localhost:3001/api/projects/client/projects', {
        headers: { Authorization: `Bearer ${token}` },
        params: { clientId: JSON.parse(localStorage.getItem('user')).id },
      }).then(response => {
        const totalUnviewed = response.data.totalUnviewed || 0;
        setUnviewedCount(totalUnviewed);
      }).catch(error => {
        console.error('Error fetching unviewed count:', error);
      });
    }

    // Add event listener for unviewed count updates
    const handleUpdateUnviewedCount = (event) => {
      setUnviewedCount(event.detail);
    };
    window.addEventListener('updateUnviewedCount', handleUpdateUnviewedCount);

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('updateUnviewedCount', handleUpdateUnviewedCount);
    };
  }, [location, token]);

  const handleMyProjects = () => {
    if (!token) {
      navigate('/login');
    } else {
      navigate('/clientdashboard');
    }
  };

  const handleHomeClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setActiveItem('HOME');
    } else {
      navigate('/');
      // Scroll to top after navigation
      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 100);
      setActiveItem('HOME');
    }
  };

  const handleContactClick = () => {
    if (location.pathname === '/contact') {
      // If already on contact page, scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Navigate to contact page and scroll to top after navigation
      navigate('/contact');
      // Use setTimeout to ensure the page has loaded before scrolling
      setTimeout(() => {
        window.scrollTo(0, 0);
      }, 100);
    }
    setActiveItem('CONTACTUS');
  };

  return (
    <div className="relative overflow-x-hidden">
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#002333]/90 backdrop-blur-sm">
        <div className="container mx-auto px-4 lg:px-8 h-20 flex items-center justify-between">
          <div 
            onClick={handleHomeClick}
            className="flex items-center gap-2 cursor-pointer"
          >
            <Building2 className="text-white hover:text-orange-500 transition-colors" size={28} />
            <span className="text-white text-2xl font-bold">Smart Constructions</span>
          </div>

          <div className="hidden lg:flex items-center gap-6">
            <nav className="flex items-center gap-8">
              {/* HOME */}
              <button
                onClick={handleHomeClick}
                className={`relative text-white text-sm py-2 px-3 group hover:text-orange-500 transition-colors ${
                  activeItem === 'HOME' ? 'text-orange-500' : ''
                }`}
              >
                HOME
                <span
                  className={`absolute bottom-0 left-0 w-full h-1 bg-orange-500 transform origin-left transition-transform duration-300 ${
                    activeItem === 'HOME' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                ></span>
              </button>

              {/* ABOUT US */}
              <button
                onClick={scrollToAbout}
                className={`relative text-white text-sm py-2 px-3 group hover:text-orange-500 transition-colors ${
                  activeItem === 'ABOUT' ? 'text-orange-500' : ''
                }`}
              >
                ABOUT US
                <span
                  className={`absolute bottom-0 left-0 w-full h-1 bg-orange-500 transform origin-left transition-transform duration-300 ${
                    activeItem === 'ABOUT' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                ></span>
              </button>

              {/* RECENT PROJECTS */}
              <button
                onClick={scrollToRecentProjects}
                className={`relative text-white text-sm py-2 px-3 group hover:text-orange-500 transition-colors ${
                  activeItem === 'RECENTPROJECTS' ? 'text-orange-500' : ''
                }`}
              >
                RECENT PROJECTS
                <span
                  className={`absolute bottom-0 left-0 w-full h-1 bg-orange-500 transform origin-left transition-transform duration-300 ${
                    activeItem === 'RECENTPROJECTS' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                ></span>
              </button>

              {/* CONTACT US */}
              <button
                onClick={handleContactClick}
                className={`relative text-white text-sm py-2 px-3 group hover:text-orange-500 transition-colors ${
                  activeItem === 'CONTACTUS' ? 'text-orange-500' : ''
                }`}
              >
                CONTACT US
                <span
                  className={`absolute bottom-0 left-0 w-full h-1 bg-orange-500 transform origin-left transition-transform duration-300 ${
                    activeItem === 'CONTACTUS' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                ></span>
              </button>

              {/* MY PROJECTS */}
              <button
                onClick={handleMyProjects}
                className={`relative text-white text-sm py-2 px-3 group hover:text-orange-500 transition-colors flex items-center ${
                  activeItem === 'MYPROJECTS' ? 'text-orange-500' : ''
                }`}
              >
                MY PROJECTS
                {unviewedCount > 0 && (
                  <span className="ml-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                    {unviewedCount}
                  </span>
                )}
                <span
                  className={`absolute bottom-0 left-0 w-full h-1 bg-orange-500 transform origin-left transition-transform duration-300 ${
                    activeItem === 'MYPROJECTS' ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                ></span>
              </button>
            </nav>

            {token ? (
              <button
                className="ml-6 text-white text-sm bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-md transition-colors border border-transparent hover:border-orange-400"
                onClick={() => {
                  localStorage.removeItem("token");
                  localStorage.removeItem("loginstatus");
                  localStorage.removeItem("user");
                  window.location.href = "/login";
                }}
              >
                LOGOUT
              </button>
            ) : (
              <button
                onClick={() => navigate('/login')}
                className="text-white text-sm bg-orange-500 hover:bg-orange-600 px-6 py-2 rounded-md transition-colors border border-transparent hover:border-orange-400 ml-6"
              >
                LOGIN
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Header;