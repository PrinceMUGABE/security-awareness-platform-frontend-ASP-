/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { FaUsers } from 'react-icons/fa';
import { MdDashboard } from 'react-icons/md';
import { BiSolidInstitution } from 'react-icons/bi';
import { HiMiniClipboardDocument } from 'react-icons/hi2';
import { SiGoogleclassroom } from 'react-icons/si';
import { PiStudentFill } from 'react-icons/pi';
import { GiNotebook } from 'react-icons/gi';
import { LiaUserNurseSolid } from 'react-icons/lia';
import { BiCommentError } from "react-icons/bi";
import { 
  RiMenuFoldLine,
  RiMenuUnfoldLine,
  RiLogoutBoxRLine
} from 'react-icons/ri';
import { Link, useLocation } from 'react-router-dom';
import Logo from '../../assets/pictures/Logo.png';

function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation(); // Import and use useLocation
  const [activeLink, setActiveLink] = useState(null);
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const storedUserData = localStorage.getItem('userData');
    if (storedUserData) {
      setUserData(JSON.parse(storedUserData));
    }
  }, []);

  const Sidebar_Links = [
    { id: 1, name: 'Dashboard', path: '/admin', icon: <MdDashboard size={20} /> },
    { id: 2, name: 'Users', path: '/admin/users', icon: <FaUsers size={20} /> },
    { id: 4, name: 'Training', path: '/admin/training', icon: <GiNotebook size={20} /> },
    { id: 5, name: 'Learners', path: '/admin/worker', icon: <LiaUserNurseSolid size={20} /> },
    { id: 6, name: 'Training Candidates', path: '/admin/learner', icon: <PiStudentFill size={20} /> },
    { id: 7, name: 'Exam', path: '/admin/exams', icon: <BiSolidInstitution size={20} /> },
    { id: 8, name: 'Exam Results', path: '/admin/results', icon: <HiMiniClipboardDocument size={20} /> },
    { id: 9, name: 'Feedbacks', path: '/admin/feedback', icon: <BiCommentError size={20} /> },
    { id: 10, name: 'Profile', path: '/admin/profile', icon: <HiMiniClipboardDocument size={20} /> },
  ];

  // Update active link based on current route
  useEffect(() => {
    const currentPath = location.pathname;
    
    // Find the index of the link that matches the current path
    const linkIndex = Sidebar_Links.findIndex(link => {
      // Exact match for dashboard
      if (link.path === '/admin' && currentPath === '/admin') {
        return true;
      }
      // For other paths, check if current path starts with the link path
      if (link.path !== '/admin' && currentPath.startsWith(link.path)) {
        return true;
      }
      return false;
    });
    
    setActiveLink(linkIndex !== -1 ? linkIndex : null);
  }, [location.pathname, Sidebar_Links]);

  const handleNavigationClick = () => {
    // Close sidebar on mobile after clicking a link
    if (window.innerWidth < 768) {
      toggleSidebar();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userData');
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <div 
        className={`fixed left-0 top-0 z-30 h-screen pt-4 bg-white shadow-xl transition-all duration-300 ease-in-out
        ${isOpen ? 'w-64 translate-x-0' : 
          typeof window !== 'undefined' && window.innerWidth < 768 ? '-translate-x-full' : 'w-20 translate-x-0'}`}
      >
        {/* Sidebar Content */}
        <div className="h-full flex flex-col overflow-hidden">
          {/* Logo and Toggle */}
          <div className="flex items-center justify-between px-4 pb-6 border-b">
            <div className="flex items-center space-x-2">
              <img src={Logo} alt="Logo" className="h-10" />
              {isOpen && <span className="text-gray-800 font-bold text-lg">Admin Portal</span>}
            </div>
            <button 
              onClick={toggleSidebar}
              className="text-gray-600 hover:text-indigo-500 p-2 rounded-lg"
            >
              {isOpen ? <RiMenuFoldLine size={20} /> : <RiMenuUnfoldLine size={20} />}
            </button>
          </div>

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
                        ? 'bg-indigo-100 text-indigo-500 border-r-4 border-indigo-500' 
                        : 'text-gray-600 hover:bg-gray-100 hover:text-indigo-500'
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
              className={`w-full flex items-center p-3 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-indigo-500 transition-colors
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

export default Sidebar;