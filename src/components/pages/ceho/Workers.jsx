/* eslint-disable react/no-unescaped-entities */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEye,
  faEdit,
  faTrash,
  faTable,
  faThLarge,
  faFilter,
  faDownload,
  faPlus,
  faSearch,
  faUserTie,
  faCalendarAlt,
  faUserCheck,
  faUserTimes,
  faBook,
  faChartPie,
  faUsers,
  faFileAlt,
  faEnvelope,
  faSortAmountDown, 
  faSortAmountUp
} from "@fortawesome/free-solid-svg-icons";
import logo from "../../../assets/pictures/Logo.png";

// NCSA Color Scheme (same as ManageTrainings)
const NCSA_COLORS = {
  primary: '#003366',       // Dark blue
  secondary: '#0055A4',     // Medium blue
  accent: '#0077CC',        // Light blue
  light: '#E6F0FA',         // Very light blue
  white: '#FFFFFF',
  dark: '#001A33'
};

const COLORS = [NCSA_COLORS.accent, NCSA_COLORS.secondary, '#4ECDC4', '#95E1D3'];

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 text-white bg-red-900 bg-opacity-20 backdrop-blur-md rounded-2xl border border-white border-opacity-30">
          <h3 className="font-semibold text-lg mb-3">Something went wrong</h3>
          <button 
            onClick={() => window.location.reload()} 
            className="px-6 py-3 bg-white bg-opacity-80 hover:bg-opacity-90 text-gray-800 font-semibold rounded-xl transition-all duration-300"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const SummaryCard = ({ icon, title, value, bgColor, iconColor }) => (
  <div className={`${bgColor} rounded-2xl shadow-lg p-6 border border-white border-opacity-20 flex flex-col items-center text-center transform hover:scale-105 transition-all duration-300`}>
    <div className={`${iconColor} bg-white bg-opacity-20 p-4 rounded-full mb-4`}>
      <FontAwesomeIcon icon={icon} size="xl" />
    </div>
    <div>
      <p className="text-gray-200 text-sm mb-2 font-medium">{title}</p>
      <p className="text-3xl font-bold text-white">{value}</p>
    </div>
  </div>
);

// Component for displaying learner profile picture
const LearnerProfilePicture = ({ learner, size = "small", className = "" }) => {
  const [imageError, setImageError] = useState(false);
  
  // Convert base64 data to image URL if needed
  const getImageSrc = () => {
    if (!learner.picture_data || imageError) {
      return null;
    }
    
    // If it's already a complete base64 string, use it directly
    if (learner.picture_data.startsWith('data:image/')) {
      return learner.picture_data;
    }
    
    // If it's just the base64 data without the prefix, add it
    return `data:image/jpeg;base64,${learner.picture_data}`;
  };

  const sizeClasses = {
    small: "w-10 h-10",
    medium: "w-16 h-16",
    large: "w-24 h-24"
  };

  const imageSrc = getImageSrc();

  if (!imageSrc) {
    // Fallback to icon if no image or image failed to load
    return (
      <div className={`${sizeClasses[size]} ${className} bg-blue-600 rounded-full flex items-center justify-center`}>
        <FontAwesomeIcon 
          icon={faUserTie} 
          className="text-white" 
          size={size === "small" ? "sm" : size === "medium" ? "lg" : "xl"} 
        />
      </div>
    );
  }

  return (
    <img
      src={imageSrc}
      alt={`${learner.first_name} ${learner.last_name}`}
      className={`${sizeClasses[size]} ${className} rounded-full object-cover border-2 border-blue-300`}
      onError={() => setImageError(true)}
      onLoad={() => setImageError(false)}
    />
  );
};

function ManageLearners() {
  const [learnerData, setLearnerData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [learnersPerPage, setLearnersPerPage] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("table");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
    status: 'all',
    sortField: 'created_at',
    sortDirection: 'desc'
  });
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
      const res = await axios.get("http://127.0.0.1:8000/learner/learners/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Retrieved learners: ', res.data);
      setLearnerData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching learners:", err);
      setMessage("Failed to load learners. Please try again.");
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this learner?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/learner/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage("Learner deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "An error occurred");
      setMessageType("error");
    }
  };

  const handleDownload = {
    PDF: () => {
      const doc = new jsPDF();
      doc.autoTable({ html: '#learner-table' });
      doc.save('learners.pdf');
    },
    Excel: () => {
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(filteredSortedData), "Learners");
      XLSX.writeFile(workbook, "learners.xlsx");
    }
  };

  const filteredSortedData = useMemo(() => {
    return learnerData
      .filter(learner => {
        const matchesSearch = [learner.first_name, learner.last_name, learner.created_by?.phone_number, learner.created_at, learner.status]
          .some(field => field?.toString().toLowerCase().includes(searchQuery.toLowerCase()));
        
        const createdDate = new Date(learner.created_at);
        const matchesDateFrom = !filters.dateFrom || createdDate >= new Date(filters.dateFrom);
        const matchesDateTo = !filters.dateTo || createdDate <= new Date(filters.dateTo);
        const matchesStatus = filters.status === 'all' || learner.status === filters.status;
        
        return matchesSearch && matchesDateFrom && matchesDateTo && matchesStatus;
      })
      .sort((a, b) => {
        const fieldA = a[filters.sortField];
        const fieldB = b[filters.sortField];
        
        if (filters.sortDirection === 'asc') {
          return fieldA < fieldB ? -1 : fieldA > fieldB ? 1 : 0;
        } else {
          return fieldA > fieldB ? -1 : fieldA < fieldB ? 1 : 0;
        }
      });
  }, [learnerData, searchQuery, filters]);

  const summaryMetrics = useMemo(() => {
    const newLearnersLast30Days = learnerData.filter(learner => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(learner.created_at) >= thirtyDaysAgo;
    }).length;
    
    return {
      total: learnerData.length,
      accepted: learnerData.filter(w => w.status === "accepted").length,
      rejected: learnerData.filter(w => w.status === "rejected").length,
      newLearnersLast30Days
    };
  }, [learnerData]);

  const currentLearners = filteredSortedData.slice(
    (currentPage - 1) * learnersPerPage,
    currentPage * learnersPerPage
  );

  const getStatusBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-green-600 text-white";
      case "rejected":
        return "bg-red-600 text-white";
      default:
        return "bg-gray-600 text-white";
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
        {/* Header Section */}
        <div className="bg-blue-900 py-4 px-6 shadow-md">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center">
              <img 
                src={logo} 
                alt="NCSA Logo" 
                className="h-12 mr-4"
              />
              <h1 className="text-white text-2xl font-bold">National Cyber Security Authority</h1>
            </div>
            <div className="flex space-x-4">
              <button className="text-white hover:text-blue-200 transition">
                <FontAwesomeIcon icon={faSearch} size="lg" />
              </button>
              <button className="text-white hover:text-blue-200 transition">
                <FontAwesomeIcon icon={faEnvelope} size="lg" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-6">
          <div className="max-w-7xl mx-auto">
            {/* Dashboard Header */}
            <div className="mb-8 p-8 bg-white bg-opacity-5 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
              <h1 className="text-white font-bold text-4xl mb-4">
                Learner Management Dashboard
              </h1>
              <p className="text-gray-200 text-lg max-w-3xl mx-auto">
                Manage and monitor cybersecurity learners with advanced analytics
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

            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <SummaryCard 
                icon={faUsers} 
                title="Total Learners" 
                value={summaryMetrics.total} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faUserCheck} 
                title="Accepted" 
                value={summaryMetrics.accepted} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
              <SummaryCard 
                icon={faUserTimes} 
                title="Rejected" 
                value={summaryMetrics.rejected} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faCalendarAlt} 
                title="New Learners (30d)" 
                value={summaryMetrics.newLearnersLast30Days} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
            </div>

            {/* Learner Management Section */}
            <div className="bg-white bg-opacity-5 rounded-2xl shadow-lg p-8 border border-white border-opacity-20 mb-8">
              {/* Search and Filter Controls */}
              <div className="flex flex-col items-center gap-6 mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 w-full max-w-4xl">
                  <div className="relative col-span-1 sm:col-span-2">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <FontAwesomeIcon icon={faSearch} className="text-gray-300" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search learners..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="pl-12 pr-4 py-3 w-full text-white bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-300 backdrop-blur-sm"
                    />
                  </div>
                  
                  <div className="relative">
                    <button
                      onClick={() => setFilterMenuVisible(!filterMenuVisible)}
                      className="py-3 bg-blue-600 px-6 rounded-xl text-white flex items-center justify-center hover:bg-blue-700 transition duration-300 w-full shadow"
                    >
                      <FontAwesomeIcon icon={faFilter} className="mr-2" />
                      Filters
                    </button>
                    {filterMenuVisible && (
                      <div className="absolute right-0 mt-2 bg-blue-800 text-white shadow-2xl rounded-2xl p-6 z-20 border border-blue-600 w-72">
                        <h4 className="font-bold mb-4 pb-3 border-b border-blue-600 text-lg">Advanced Filters</h4>
                        
                        <div className="mb-4">
                          <label className="block text-sm font-medium mb-2">Date From</label>
                          <input
                            type="date"
                            value={filters.dateFrom}
                            onChange={e => setFilters({...filters, dateFrom: e.target.value})}
                            className="w-full px-4 py-3 bg-blue-900 border border-blue-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 text-white"
                          />
                        </div>
                        
                        <div className="mb-4">
                          <label className="block text-sm font-medium mb-2">Date To</label>
                          <input
                            type="date"
                            value={filters.dateTo}
                            onChange={e => setFilters({...filters, dateTo: e.target.value})}
                            className="w-full px-4 py-3 bg-blue-900 border border-blue-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 text-white"
                          />
                        </div>
                        
                        <div className="mb-4">
                          <label className="block text-sm font-medium mb-2">Status</label>
                          <select
                            value={filters.status}
                            onChange={e => setFilters({...filters, status: e.target.value})}
                            className="w-full px-4 py-3 bg-blue-900 border border-blue-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 text-white"
                          >
                            <option value="all">All Statuses</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                          </select>
                        </div>
                        
                        <div className="flex justify-between mt-6">
                          <button
                            onClick={() => {
                              setFilters({
                                dateFrom: '',
                                dateTo: '',
                                status: 'all',
                                sortField: 'created_at',
                                sortDirection: 'desc'
                              });
                              setFilterMenuVisible(false);
                            }}
                            className="px-4 py-2 bg-blue-900 text-white rounded-xl hover:bg-blue-800 transition"
                          >
                            Reset
                          </button>
                          <button
                            onClick={() => setFilterMenuVisible(false)}
                            className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition shadow"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="relative">
                    <button
                      onClick={() => setDownloadMenuVisible(!downloadMenuVisible)}
                      className="py-3 bg-blue-600 px-6 rounded-xl text-white flex items-center justify-center hover:bg-blue-700 transition duration-300 w-full shadow"
                    >
                      <FontAwesomeIcon icon={faDownload} className="mr-2" />
                      Export
                    </button>
                    {downloadMenuVisible && (
                      <div className="absolute right-0 mt-2 bg-blue-800 text-white shadow-2xl rounded-2xl p-3 z-20 border border-blue-600 w-36">
                        {Object.keys(handleDownload).map(format => (
                          <button
                            key={format}
                            onClick={() => {
                              handleDownload[format]();
                              setDownloadMenuVisible(false);
                            }}
                            className="block w-full px-4 py-3 text-left hover:bg-blue-700 rounded-xl transition"
                          >
                            {format}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* <Link 
                    to="/admin/createLearner" 
                    className="py-3 bg-green-600 px-6 rounded-xl text-white flex items-center justify-center hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Add Learner
                  </Link> */}
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex justify-center mb-6">
                <div className="bg-blue-800 rounded-xl p-1 border border-blue-600">
                  <button
                    onClick={() => setViewMode("table")}
                    className={`px-6 py-2 rounded-lg transition duration-200 ${
                      viewMode === "table" 
                        ? "bg-blue-500 text-white font-semibold" 
                        : "text-white hover:bg-blue-700"
                    }`}
                  >
                    Table View
                  </button>
                  <button
                    onClick={() => setViewMode("cards")}
                    className={`px-6 py-2 rounded-lg transition duration-200 ${
                      viewMode === "cards" 
                        ? "bg-blue-500 text-white font-semibold" 
                        : "text-white hover:bg-blue-700"
                    }`}
                  >
                    Card View
                  </button>
                </div>
              </div>

              {/* Learner Display */}
              {viewMode === "table" ? (
                <div className="overflow-x-auto">
                  <table id="learner-table" className="w-full text-white">
                    <thead>
                      <tr className="border-b border-blue-600">
                        <th className="text-left py-4 px-6 font-semibold">#</th>
                        <th className="text-left py-4 px-6 font-semibold">Photo</th>
                        <th className="text-left py-4 px-6 font-semibold">
                          <button
                            onClick={() => setFilters({
                              ...filters,
                              sortField: 'first_name',
                              sortDirection: filters.sortField === 'first_name' && filters.sortDirection === 'asc' ? 'desc' : 'asc'
                            })}
                            className="flex items-center hover:text-blue-300 transition"
                          >
                            First Name
                            <FontAwesomeIcon 
                              icon={filters.sortField === 'first_name' ? 
                                (filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown) : 
                                faSortAmountDown
                              } 
                              className="ml-2 text-xs" 
                            />
                          </button>
                        </th>
                        <th className="text-left py-4 px-6 font-semibold">Last Name</th>
                        <th className="text-left py-4 px-6 font-semibold">Phone</th>
                        <th className="text-left py-4 px-6 font-semibold">Status</th>
                        <th className="text-left py-4 px-6 font-semibold">Created At</th>
                        <th className="text-center py-4 px-6 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentLearners.map((learner, index) => (
                        <tr 
                          key={learner.id} 
                          className="border-b border-blue-600 border-opacity-20 hover:bg-blue-900 hover:bg-opacity-20 transition duration-200"
                        >
                          <td className="py-4 px-6 font-medium">
                            #{(currentPage - 1) * learnersPerPage + index + 1}
                          </td>
                          <td className="py-4 px-6">
                            <LearnerProfilePicture learner={learner} size="small" />
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center">
                              <span className="ml-3">{learner.first_name}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {learner.last_name}
                          </td>
                          <td className="py-4 px-6">
                            {learner.created_by?.phone_number || 'N/A'}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-3 py-2 rounded-full text-xs font-medium ${getStatusBadgeClass(learner.status)}`}>
                              {learner.status || 'N/A'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-gray-300">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
                              {new Date(learner.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center space-x-3">
                              {/* <button
                                onClick={() => navigate(`/admin/viewLearner/${learner.id}`)}
                                className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-blue-700 hover:bg-opacity-30"
                                title="View"
                              >
                                <FontAwesomeIcon icon={faEye} />
                              </button> */}
                              <button
                                onClick={() => navigate(`/admin/editLearner/${learner.id}`)}
                                className="text-green-300 hover:text-green-100 transition duration-200 p-2 rounded-full hover:bg-green-700 hover:bg-opacity-30"
                                title="Edit"
                              >
                                <FontAwesomeIcon icon={faEdit} />
                              </button>
                              <button
                                onClick={() => handleDelete(learner.id)}
                                className="text-red-300 hover:text-red-100 transition duration-200 p-2 rounded-full hover:bg-red-700 hover:bg-opacity-30"
                                title="Delete"
                              >
                                <FontAwesomeIcon icon={faTrash} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentLearners.map((learner, index) => (
                    <div 
                      key={learner.id} 
                      className="bg-white bg-opacity-5 rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 transform hover:scale-[1.02]"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-white font-bold text-lg">
                          #{(currentPage - 1) * learnersPerPage + index + 1}
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => navigate(`/admin/editLearner/${learner.id}`)}
                            className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
                            title="Edit"
                          >
                            <FontAwesomeIcon icon={faEdit} />
                          </button>
                          <button
                            onClick={() => handleDelete(learner.id)}
                            className="text-red-300 hover:text-red-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
                            title="Delete"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </div>
                      
                      <div className="flex flex-col items-center mb-4">
                        <LearnerProfilePicture learner={learner} size="large" className="mb-3" />
                        <h3 className="text-white font-semibold text-lg text-center">
                          {learner.first_name} {learner.last_name}
                        </h3>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center text-gray-200">
                          <FontAwesomeIcon icon={faUsers} className="mr-3 text-green-300" />
                          <span className="text-sm">{learner.created_by?.phone_number || 'N/A'}</span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-2 rounded-full text-xs font-medium ${getStatusBadgeClass(learner.status)}`}>
                            {learner.status || 'N/A'}
                          </span>
                        </div>
                        
                        <div className="flex items-center text-gray-300 text-xs">
                          <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
                          <span>{new Date(learner.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {filteredSortedData.length > learnersPerPage && (
                <div className="flex flex-col sm:flex-row justify-between items-center mt-8 pt-6 border-t border-blue-600 border-opacity-20">
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <label className="text-white text-sm font-medium">
                      Learners per page:
                    </label>
                    <select
                      value={learnersPerPage}
                      onChange={e => {
                        setLearnersPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="px-3 py-2 bg-blue-800 border border-blue-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                    >
                      <option value={6}>6</option>
                      <option value={12}>12</option>
                      <option value={24}>24</option>
                      <option value={48}>48</option>
                    </select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(currentPage - 1)}
                      className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Previous
                    </button>
                    
                    <div className="flex space-x-1">
                      {Array.from({ length: Math.ceil(filteredSortedData.length / learnersPerPage) }, (_, i) => i + 1)
                        .filter(page => {
                          const totalPages = Math.ceil(filteredSortedData.length / learnersPerPage);
                          return page === 1 || page === totalPages || (page >= currentPage - 2 && page <= currentPage + 2);
                        })
                        .map((page, index, array) => (
                          <React.Fragment key={page}>
                            {index > 0 && array[index - 1] !== page - 1 && (
                              <span className="px-3 py-2 text-white">...</span>
                            )}
                            <button
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-2 rounded-lg transition ${
                                currentPage === page
                                  ? "bg-blue-500 text-white font-semibold"
                                  : "bg-blue-800 text-white hover:bg-blue-700"
                              }`}
                            >
                              {page}
                            </button>
                          </React.Fragment>
                        ))}
                    </div>
                    
                    <button
                      disabled={currentPage === Math.ceil(filteredSortedData.length / learnersPerPage)}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Next
                    </button>
                  </div>

                  <div className="text-white text-sm mt-4 sm:mt-0">
                    Showing {(currentPage - 1) * learnersPerPage + 1} to {Math.min(currentPage * learnersPerPage, filteredSortedData.length)} of {filteredSortedData.length} learners
                  </div>
                </div>
              )}
            </div>

            {/* Empty State */}
            {filteredSortedData.length === 0 && (
              <div className="bg-white bg-opacity-5 p-12 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
                <FontAwesomeIcon icon={faUsers} className="text-6xl text-gray-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">
                  {learnerData.length === 0 ? "No Learners Found" : "No Matching Results"}
                </h3>
                <p className="text-gray-300 text-lg mb-6">
                  {learnerData.length === 0 
                    ? "Start building your learner records by adding the first learner."
                    : "Try adjusting your search criteria or filters to find what you're looking for."
                  }
                </p>
                {learnerData.length === 0 ? (
                  <Link 
                    to="/admin/createLearner" 
                    className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Add First Learner
                  </Link>
                ) : (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({
                        dateFrom: '',
                        dateTo: '',
                        status: 'all',
                        sortField: 'created_at',
                        sortDirection: 'desc'
                      });
                    }}
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faSearch} className="mr-2" />
                    Clear Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-blue-900 py-8 px-6 text-white">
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
                  <li><a href="#" className="text-blue-200 hover:text-white transition">Home</a></li>
                  <li><a href="#" className="text-blue-200 hover:text-white transition">About NCSA</a></li>
                  <li><a href="#" className="text-blue-200 hover:text-white transition">Documentation</a></li>
                  <li><a href="#" className="text-blue-200 hover:text-white transition">Report Incident</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-blue-700 mt-8 pt-6 text-center text-blue-200">
              <p>© {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default ManageLearners;