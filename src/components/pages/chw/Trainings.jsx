/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/prop-types */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faSearch, faBook, faChartPie, faCalendarAlt, 
  faUsers, faFileAlt, faArrowRight
} from "@fortawesome/free-solid-svg-icons";
import logo from "../../../assets/pictures/Logo.png";

// NCSA Color Scheme
const NCSA_COLORS = {
  primary: '#003366',
  secondary: '#0055A4',
  accent: '#0077CC',
  light: '#E6F0FA',
  white: '#FFFFFF',
  dark: '#001A33'
};

const COLORS = [NCSA_COLORS.accent, NCSA_COLORS.secondary, '#4ECDC4', '#95E1D3'];

const TrainingCard = ({ training }) => {
  const navigate = useNavigate();

  // Process the image data for display
  const getImageSource = () => {
    if (!training.picture_data) return null;
    
    // Handle complete data URLs
    if (training.picture_data.startsWith('data:image')) {
      return training.picture_data;
    }
    
    // Handle base64 JPEG strings
    if (training.picture_data.startsWith('/9j/') || training.picture_data.startsWith('iVBORw0KGgo')) {
      return `data:image/jpeg;base64,${training.picture_data}`;
    }
    
    // Handle other cases (URLs, etc.)
    return training.picture_data;
  };

  const imageSource = getImageSource();
  const hasImage = Boolean(imageSource);
  const createdAt = new Date(training.created_at);
  const formattedDate = createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <div className="bg-white bg-opacity-5 rounded-2xl overflow-hidden border border-white border-opacity-20 hover:shadow-lg transition-all duration-300 hover:transform hover:scale-[1.02] group">
      {/* Image Section */}
      <div className="relative h-56 w-full overflow-hidden bg-gradient-to-br from-blue-800 to-blue-600">
        {hasImage ? (
          <>
            <img 
              src={imageSource}
              alt={`Cover image for ${training.name}`}
              className="w-full h-full object-cover transition-opacity duration-300 group-hover:opacity-90"
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
              }}
            />
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
              <FontAwesomeIcon 
                icon={faBook} 
                className="text-white text-4xl opacity-0 group-hover:opacity-30 transition-opacity duration-300" 
              />
            </div>
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FontAwesomeIcon 
              icon={faBook} 
              className="text-white text-5xl opacity-30" 
            />
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-5">
        {/* Title and Stats */}
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-white truncate max-w-[70%]">
            {training.name || 'Untitled Training'}
          </h3>
          <span className="flex-shrink-0 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white">
            {training.modules_count || 0} Modules
          </span>
        </div>

        {/* Description */}
        <p className="text-gray-300 text-sm mb-4 line-clamp-2 min-h-[40px]">
          {training.description || 'No description available'}
        </p>

        {/* Metadata */}
        <div className="flex flex-wrap gap-3 text-xs text-gray-300 mb-5">
          <div className="flex items-center">
            <FontAwesomeIcon icon={faUsers} className="mr-1.5" />
            <span>{training.created_by?.phone_number || 'System Admin'}</span>
          </div>
          <div className="flex items-center">
            <FontAwesomeIcon icon={faFileAlt} className="mr-1.5" />
            <span>{training.total_materials_count || 0} Resources</span>
          </div>
          <div className="flex items-center">
            <FontAwesomeIcon icon={faCalendarAlt} className="mr-1.5" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => navigate(`/learner/apply-training/${training.id}`)}
          className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center justify-center transition duration-300 group/button"
        >
          <span className="group-hover/button:translate-x-1 transition-transform duration-200">
            Apply Now
          </span>
          <FontAwesomeIcon 
            icon={faArrowRight} 
            className="ml-2 opacity-0 group-hover/button:opacity-100 translate-x-[-10px] group-hover/button:translate-x-0 transition-all duration-200" 
          />
        </button>
      </div>
    </div>
  );
};

function LearnerTrainings() {
  const [trainingData, setTrainingData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetch();
  }, [navigate]);

  const handleFetch = async () => {
    try {
      setLoading(true);
      const res = await axios.get("http://127.0.0.1:8000/training/trainings/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTrainingData(Array.isArray(res.data) ? res.data : []);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching trainings:", err);
      setMessage("Failed to load trainings. Please try again.");
      setMessageType("error");
      setLoading(false);
    }
  };

  const filteredTrainings = trainingData.filter(training => {
    return [training.name, training.description, training.created_by?.phone_number]
      .some(field => field?.toString().toLowerCase().includes(searchQuery.toLowerCase()));
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header Section */}
      <header className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <img 
              src={logo} 
              alt="NCSA Logo" 
              className="h-12 mr-4"
            />
            <h1 className="text-white text-2xl font-bold">National Cyber Security Authority</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/learner')}
              className="text-white hover:text-blue-200 transition"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-8 p-8 bg-white bg-opacity-5 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
            <h1 className="text-white font-bold text-4xl mb-4">
              Available Training Programs
            </h1>
            <p className="text-gray-200 text-lg max-w-3xl mx-auto">
              Browse and apply for cybersecurity training programs to enhance your skills
            </p>
          </div>

          {/* Message Alert */}
          {message && (
            <div className={`text-center py-4 px-6 mb-8 rounded-2xl shadow-lg border border-white border-opacity-20 ${
              messageType === "success" 
                ? "bg-green-600 text-white" 
                : "bg-red-600 text-white"
            }`}>
              {message}
            </div>
          )}

          {/* Search Controls */}
          <div className="mb-8 bg-white bg-opacity-5 rounded-2xl shadow-lg p-6 border border-white border-opacity-20">
            <div className="flex flex-col md:flex-row items-center gap-4">
              <div className="relative flex-grow">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <FontAwesomeIcon icon={faSearch} className="text-gray-300" />
                </div>
                <input
                  type="text"
                  placeholder="Search trainings by name, description or creator..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="pl-12 pr-4 py-3 w-full text-white bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 backdrop-blur-sm"
                />
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-300"></div>
            </div>
          )}

          {/* Trainings Grid */}
          {!loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {filteredTrainings.map((training, index) => (
                <TrainingCard 
                  key={training.id} 
                  training={training} 
                  index={index} 
                />
              ))}
            </div>
          )}

          {/* Empty State */}
          {!loading && filteredTrainings.length === 0 && (
            <div className="bg-white bg-opacity-5 p-12 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
              <FontAwesomeIcon icon={faBook} className="text-6xl text-gray-400 mb-6" />
              <h3 className="text-2xl font-bold text-white mb-4">
                {trainingData.length === 0 ? "No Trainings Available" : "No Matching Results"}
              </h3>
              <p className="text-gray-300 text-lg mb-6">
                {trainingData.length === 0 
                  ? "There are currently no training programs available. Please check back later."
                  : "Try adjusting your search query to find what you're looking for."
                }
              </p>
              {trainingData.length > 0 && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition duration-300 shadow"
                >
                  <FontAwesomeIcon icon={faSearch} className="mr-2" />
                  Clear Search
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-8 px-6 text-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-xl font-bold mb-4">National Cyber Security Authority</h3>
              <p className="text-blue-200">
                Securing Rwanda's digital landscape through comprehensive cybersecurity measures.
              </p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Contact Us</h3>
              <p className="text-blue-200">8 KG 7 St, Kacyiru, Kigali-Rwanda</p>
              <p className="text-blue-200">info@ncsa.gov.rw</p>
              <p className="text-blue-200">Telecom House, 5th Floor</p>
            </div>
            <div>
              <h3 className="text-xl font-bold mb-4">Quick Links</h3>
              <ul className="space-y-2">
                <li><Link to="/learner/dashboard" className="text-blue-200 hover:text-white transition">Dashboard</Link></li>
                <li><Link to="/learner/trainings" className="text-blue-200 hover:text-white transition">Trainings</Link></li>
                <li><Link to="/learner/profile" className="text-blue-200 hover:text-white transition">Profile</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-blue-700 mt-8 pt-6 text-center text-blue-200">
            <p>© {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LearnerTrainings;