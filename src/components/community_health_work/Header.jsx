/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { 
  FaUserCircle, 
  FaSignOutAlt, 
  FaComments,
  FaCalendarAlt,
  FaBook,
  FaFileAlt,
  FaGraduationCap,
  FaStar,
  FaChalkboardTeacher,
  FaChevronDown,
  FaChevronRight
} from "react-icons/fa";
import { MdDashboard } from "react-icons/md";
import { X, Menu, LogOut, ChevronDown, Bell } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import Logo from "../../assets/pictures/logo.png";

const Customer_Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [eventsDropdownOpen, setEventsDropdownOpen] = useState(false);
  const [learningDropdownOpen, setLearningDropdownOpen] = useState(false);
  const [mobileEventsOpen, setMobileEventsOpen] = useState(false);
  const [mobileLearningOpen, setMobileLearningOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  
  // Retrieve user data from local storage
  const userData = JSON.parse(localStorage.getItem("userData")) || {};
  const userId = userData.id || "";
  const userName = userData.name || "User";

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userData"));
    if (userData && userData.phone) {
      setPhone(userData.phone);
    }
  }, []);

  const toggleDropdown = (e) => {
    e.stopPropagation();
    setDropdownOpen(!dropdownOpen);
  };

  const toggleEventsDropdown = (e) => {
    e.stopPropagation();
    setEventsDropdownOpen(!eventsDropdownOpen);
    setLearningDropdownOpen(false);
  };

  const toggleLearningDropdown = (e) => {
    e.stopPropagation();
    setLearningDropdownOpen(!learningDropdownOpen);
    setEventsDropdownOpen(false);
  };

  const toggleMobileEvents = () => {
    setMobileEventsOpen(!mobileEventsOpen);
    setMobileLearningOpen(false);
  };

  const toggleMobileLearning = () => {
    setMobileLearningOpen(!mobileLearningOpen);
    setMobileEventsOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("userData");
    localStorage.removeItem("token");
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = () => {
      setDropdownOpen(false);
      setEventsDropdownOpen(false);
      setLearningDropdownOpen(false);
    };
    
    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  const NavItems = {
    events: {
      name: "Home",
      icon: <FaCalendarAlt className="text-xl" />,
      path: "/learner/training",

    },
    learning: {
      name: "Learning",
      icon: <FaBook className="text-xl" />,
      path: "/learner/training",
      subItems: [
        {
          name: "Courses",
          icon: <FaChalkboardTeacher className="text-lg" />,
          path: "/learner/training"
        },
        {
          name: "My Learning",
          icon: <FaChalkboardTeacher className="text-lg" />,
          path: "/learner/trainings"
        },
        {
          name: "Results",
          icon: <FaGraduationCap className="text-lg" />,
          path: "/learner/myCertificates"
        }
      ]
    },
 
    profile: {
      name: "Profile",
      icon: <FaUserCircle className="text-xl" />,
      path: `/learner/profile`
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const isSubItemActive = (subItems) => {
    return subItems.some(item => isActive(item.path));
  };

  return (
    <nav className="bg-gradient-to-b from-gray-900 to-gray-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-20">
          {/* Logo and Brand */}
          <div className="flex items-center">
            <Link to="/learner" className="flex items-center">
              <img src={Logo} alt="Logo" className="h-12 w-auto mr-2" />
              <span className="text-white font-bold text-xl hidden sm:block">Cyber-Security Awaress Platform</span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center justify-between space-x-1">
            {/* Devotion */}


            {/* Learning Dropdown */}
            <div className="relative">
              <button
                onClick={toggleLearningDropdown}
                className={`text-white flex items-center space-x-2 px-4 py-3 rounded-md transition-all duration-200 ${
                  isActive(NavItems.learning.path) || isSubItemActive(NavItems.learning.subItems)
                    ? "bg-white bg-opacity-20 backdrop-blur-md hover:bg-opacity-30 text-white font-medium"
                    : "hover:bg-white hover:bg-opacity-10 hover:text-white"
                }`}
              >
                <span className="text-lg">{NavItems.learning.icon}</span>
                <span>{NavItems.learning.name}</span>
                {learningDropdownOpen ? (
                  <FaChevronDown className="text-sm" />
                ) : (
                  <FaChevronRight className="text-sm" />
                )}
              </button>
              
              {learningDropdownOpen && (
                <div className="absolute left-0 mt-1 w-56 bg-gray-800 rounded-md shadow-lg z-50 backdrop-blur-md border border-gray-700">
                  {NavItems.learning.subItems.map((item, index) => (
                    <Link
                      key={index}
                      to={item.path}
                      className={`block px-4 py-3 text-sm ${
                        isActive(item.path)
                          ? "bg-gray-700 text-white"
                          : "text-gray-200 hover:bg-gray-700"
                      } ${index === 0 ? "rounded-t-md" : ""} ${
                        index === NavItems.learning.subItems.length - 1 ? "rounded-b-md" : ""
                      }`}
                      onClick={() => setLearningDropdownOpen(false)}
                    >
                      <div className="flex items-center">
                        <span className="mr-2">{item.icon}</span>
                        {item.name}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>


          </div>

          {/* User Menu (Desktop) */}
          <div className="hidden md:flex items-center space-x-4">
            <div className="relative">
              <button 
                onClick={(e) => toggleDropdown(e)}
                className="flex items-center text-white space-x-2 rounded-md px-3 py-2 hover:bg-white hover:bg-opacity-10 transition-colors"
              >
                <FaUserCircle className="text-xl" />
                <span className="font-medium">{userName}</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              
              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-gray-800 rounded-md shadow-lg z-50 backdrop-blur-md border border-gray-700">
                  <Link 
                    to={NavItems.profile.path}
                    className="block px-4 py-3 text-sm text-gray-200 hover:bg-gray-700 rounded-t-md"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="flex items-center">
                      <FaUserCircle className="mr-2" />
                      My Profile 
                    </div>
                  </Link>
                  <div className="border-t border-gray-700"></div>
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-3 text-sm text-orange-400 hover:bg-gray-700 rounded-b-md"
                  >
                    <div className="flex items-center">
                      <LogOut className="h-4 w-4 mr-2" />
                      Logout
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-orange-400 focus:outline-none p-2 rounded-md"
            >
              <Menu className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div
        className={`fixed top-0 right-0 h-full w-72 bg-gradient-to-b from-gray-900 to-gray-800 transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <div className="flex items-center">
            <img src={Logo} alt="Logo" className="h-10 w-auto mr-2" />
            <h2 className="text-white text-lg font-semibold">Cyber-Security Awareness Platform</h2>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-white hover:text-orange-400 focus:outline-none p-2 rounded-full hover:bg-gray-700"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        {/* User Info in Mobile Menu */}
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="bg-gray-700 rounded-full p-2">
              <FaUserCircle className="text-white text-2xl" />
            </div>
            <div>
              <p className="text-white font-medium">{userName}</p>
              <p className="text-gray-400 text-sm">{phone}</p>
            </div>
          </div>
        </div>
        
        <div className="flex flex-col p-4">




          {/* Learning Dropdown */}
          <div className="mb-2">
            <button
              onClick={toggleMobileLearning}
              className={`w-full text-white flex items-center justify-between space-x-3 p-3 rounded-md transition-colors duration-200 ${
                isActive(NavItems.learning.path) || isSubItemActive(NavItems.learning.subItems)
                  ? "bg-white bg-opacity-20 backdrop-blur-md"
                  : "hover:bg-white hover:bg-opacity-10"
              }`}
            >
              <div className="flex items-center">
                <span className="text-lg mr-3">{NavItems.learning.icon}</span>
                <span>{NavItems.learning.name}</span>
              </div>
              {mobileLearningOpen ? (
                <FaChevronDown className="text-sm" />
              ) : (
                <FaChevronRight className="text-sm" />
              )}
            </button>
            
            {mobileLearningOpen && (
              <div className="ml-8 mt-1 space-y-1">
                {NavItems.learning.subItems.map((item, index) => (
                  <Link
                    key={index}
                    to={item.path}
                    className={`block text-white  items-center space-x-3 p-2 rounded-md transition-colors duration-200 ${
                      isActive(item.path)
                        ? "bg-gray-700"
                        : "hover:bg-gray-700"
                    }`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>


          {/* Profile */}
          <Link
            to={NavItems.profile.path}
            className={`text-white flex items-center space-x-3 p-3 rounded-md transition-colors duration-200 mb-2 ${
              isActive(NavItems.profile.path)
                ? "bg-white bg-opacity-20 backdrop-blur-md"
                : "hover:bg-white hover:bg-opacity-10"
            }`}
            onClick={() => setIsOpen(false)}
          >
            <span className="text-lg">{NavItems.profile.icon}</span>
            <span>{NavItems.profile.name}</span>
          </Link>

          <div className="border-t border-gray-700 my-4"></div>
          
          <button
            onClick={() => {
              handleLogout();
              setIsOpen(false);
            }}
            className="text-white hover:text-orange-400 flex items-center space-x-3 p-3 rounded-md hover:bg-white hover:bg-opacity-10 transition-colors duration-200"
          >
            <LogOut className="h-5 w-5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Overlay for mobile menu */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsOpen(false)}
        ></div>
      )}
    </nav>
  );
};

export default Customer_Header;