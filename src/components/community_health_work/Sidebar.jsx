/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Link, useLocation } from 'react-router-dom';
import { 
  RiHome2Fill,
  RiFileList2Line,
  RiUser3Line,
  RiLogoutBoxRLine,
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiAwardLine,
  RiDashboardLine
} from 'react-icons/ri';
import Logo from '../../assets/pictures/Logo.png';
import NCSALogo from '../../assets/pictures/Logo.png';
import { BiCommentError } from "react-icons/bi";

function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();
  const [userData, setUserData] = useState(null);
  const [activeLink, setActiveLink] = useState(null);

  useEffect(() => {
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      const parsedData = JSON.parse(storedUserData);
      setUserData(parsedData);
    }
  }, []);

  const Sidebar_Links = [
    // { id: 1, name: 'Dashboard', path: "/learner/dashboard", icon: <RiDashboardLine /> },
    { id: 1, name: 'Courses', path: "/learner/training", icon: <RiHome2Fill /> },
    { id: 2, name: 'My Trainings', path: '/learner/trainings', icon: <RiFileList2Line /> },
    { id: 3, name: 'Certificates', path: '/learner/myCertificates', icon: <RiAwardLine /> },
    { id: 4, name: 'Feedbacks', path: '/learner/feedback', icon: <BiCommentError size={20} /> },
    { id: 5, name: 'Profile', path: '/learner/profile', icon: <RiUser3Line /> },
  ];

  // Update active link based on current route
  useEffect(() => {
    const currentPath = location.pathname;
    
    // Find the index of the link that matches the current path
    const linkIndex = Sidebar_Links.findIndex(link => {
      // Check if current path starts with the link path
      return currentPath.startsWith(link.path);
    });
    
    setActiveLink(linkIndex !== -1 ? linkIndex : null);
  }, [location.pathname, Sidebar_Links]);

  const handleLogout = () => {
    localStorage.removeItem('userData');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  const handleNavigationClick = () => {
    // Close sidebar on mobile after clicking a link
    if (window.innerWidth < 768) {
      toggleSidebar();
    }
  };

  return (
    <>
      {/* Mobile Overlay - Only shown on mobile when sidebar is open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container - Different behavior for mobile vs desktop */}
      <div 
        className={`fixed left-0 top-0 z-30 h-screen pt-4 bg-gradient-to-b from-blue-900 to-blue-950 shadow-xl transition-all duration-300 ease-in-out
        ${isOpen ? 'w-64 translate-x-0' : 
          typeof window !== 'undefined' && window.innerWidth < 768 ? '-translate-x-full' : 'w-20 translate-x-0'}`}
      >
        {/* Sidebar Content */}
        <div className="h-full flex flex-col overflow-hidden">
          {/* Logo and Toggle */}
          <div className="flex items-center justify-between px-4 pb-6 border-b border-blue-700">
            <div className="flex items-center space-x-2">
              <img src={NCSALogo} alt="NCSA Logo" className="h-10" />
              {isOpen && <span className="text-white font-bold text-lg">NCSA</span>}
            </div>
            <button 
              onClick={toggleSidebar}
              className="text-blue-200 hover:text-white p-2 rounded-lg"
            >
              {isOpen ? <RiMenuFoldLine size={20} /> : <RiMenuUnfoldLine size={20} />}
            </button>
          </div>

          {/* User Profile - Only shown when sidebar is expanded */}
          {isOpen && userData && (
            <div className="px-4 py-4 border-b border-blue-700">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-700 text-white rounded-full w-10 h-10 flex items-center justify-center">
                  {userData.email.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-medium truncate">{userData.email}</p>
                  <p className="text-blue-300 text-xs truncate">
                    {userData.phone || 'Phone not available'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-2 px-2">
              {Sidebar_Links.map((link, index) => (
                <li key={link.id}>
                  <Link
                    to={link.path}
                    onClick={handleNavigationClick}
                    className={`flex items-center p-3 rounded-lg transition-colors
                      ${activeLink === index 
                        ? 'bg-blue-700 text-white border-r-4 border-blue-300' 
                        : 'text-blue-200 hover:bg-blue-800 hover:text-white'
                      }
                      ${isOpen ? 'justify-start space-x-4' : 'flex-col justify-center'}`}
                  >
                    <span className="text-xl">{link.icon}</span>
                    <span className={`${isOpen ? 'text-sm' : 'text-xs mt-1'}`}>{link.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Logout Button */}
          <div className="px-2 pb-4">
            <button
              onClick={handleLogout}
              className={`w-full flex items-center p-3 rounded-lg text-blue-200 hover:bg-blue-800 hover:text-white transition-colors
                ${isOpen ? 'justify-start space-x-4' : 'flex-col justify-center'}`}
            >
              <RiLogoutBoxRLine className="text-xl" />
              <span className={`${isOpen ? 'text-sm' : 'text-xs mt-1'}`}>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

Sidebar.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  toggleSidebar: PropTypes.func.isRequired,
};

export default Sidebar;