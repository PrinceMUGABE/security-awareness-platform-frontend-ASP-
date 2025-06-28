/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { 
  Phone, 
  Mail, 
  Shield, 
  User, 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Check,
  Trash2,
  Download,
  FileText,
  FileSpreadsheet,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Table2,
  Calendar,
  BookOpen,
  BarChart2,
  Plus
} from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

function AdminManageExams() {
  const [examData, setExamData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [examsPerPage, setExamsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [filterOption, setFilterOption] = useState("all");
  const [sortConfig, setSortConfig] = useState({ key: 'created_at', direction: 'descending' });
  const [viewMode, setViewMode] = useState('table');
  const navigate = useNavigate();

  const storedUserData = localStorage.getItem("userData");
  const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

  useEffect(() => {
    if (!accessToken) {
      alert("Unauthorized! Please log in again.");
      navigate("/login");
    }
  }, [accessToken, navigate]);

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  const handleFetch = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/exam/exams/", axiosConfig);
      console.log("Fetched exams: ", res.data);
      setExamData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again.");
        navigate("/login");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      handleFetch();
    }
  }, [accessToken]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Do you want to delete this exam?");
    if (confirmDelete) {
      try {
        const res = await axios.delete(`http://127.0.0.1:8000/exam/delete/${id}/`, axiosConfig);
        if (res.status === 204) {
          setExamData((prevData) => prevData.filter((exam) => exam.id !== id));
        } else {
          alert("Failed to delete exam");
        }
      } catch (err) {
        alert("An error occurred while deleting the exam");
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({ html: "#exam-table" });
    doc.save("exams.pdf");
  };

  const handleDownloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "exams");
    XLSX.writeFile(workbook, "exams.xlsx");
  };

  const handleExamsPerPageChange = (e) => {
    setExamsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleFilterChange = (e) => {
    setFilterOption(e.target.value);
    setCurrentPage(1);
  };

  const handleSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };
  
  const toggleViewMode = () => {
    setViewMode(viewMode === 'table' ? 'card' : 'table');
  };

  // Filtering and sorting logic remains the same as your original code
  const filteredData = examData.filter((exam) => {
    const searchableFields = [
      exam.training?.name || "",
      exam.created_by?.phone_number || "",
      exam.created_by?.email || "",
      exam.created_at || "",
      exam.total_marks?.toString() || "",
    ];
    
    const matchesSearch = searchableFields.some(field => 
      field.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (filterOption === "all") return matchesSearch;
    if (filterOption === "recent") {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return matchesSearch && new Date(exam.created_at) >= oneWeekAgo;
    }
    if (filterOption === "old") {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      return matchesSearch && new Date(exam.created_at) < oneWeekAgo;
    }
    
    return matchesSearch;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    if (sortConfig.key === 'created_at') {
      const dateA = new Date(a[sortConfig.key]);
      const dateB = new Date(b[sortConfig.key]);
      
      if (sortConfig.direction === 'ascending') {
        return dateA - dateB;
      } else {
        return dateB - dateA;
      }
    } else if (sortConfig.key === 'total_marks') {
      return sortConfig.direction === 'ascending' 
        ? a[sortConfig.key] - b[sortConfig.key]
        : b[sortConfig.key] - a[sortConfig.key];
    } else {
      const valueA = a[sortConfig.key] || '';
      const valueB = b[sortConfig.key] || '';
      
      if (sortConfig.direction === 'ascending') {
        return valueA.localeCompare(valueB);
      } else {
        return valueB.localeCompare(valueA);
      }
    }
  });

  // Pagination
  const indexOfLastExam = currentPage * examsPerPage;
  const indexOfFirstExam = indexOfLastExam - examsPerPage;
  const currentExams = sortedData.slice(indexOfFirstExam, indexOfLastExam);
  const totalPages = Math.ceil(sortedData.length / examsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Stats calculations
  const totalExams = examData.length;
  const recentExams = examData.filter(exam => {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    return new Date(exam.created_at) >= oneWeekAgo;
  }).length;
  
  const trainingGroups = examData.reduce((acc, exam) => {
    const trainingName = exam.training?.name || "Unknown";
    acc[trainingName] = (acc[trainingName] || 0) + 1;
    return acc;
  }, {});
  
  let popularTraining = { name: "None", count: 0 };
  Object.entries(trainingGroups).forEach(([name, count]) => {
    if (count > popularTraining.count) {
      popularTraining = { name, count };
    }
  });

  const completionPercentage = Math.min(totalExams * 5, 100);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header */}
      <header className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <img 
              src={NCSALogo} 
              alt="NCSA Logo" 
              className="h-12 mr-4"
            />
            <h1 className="text-white text-2xl font-bold">National Cyber Security Authority</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-8 py-12">
        {/* Page Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Manage Exams
        </h1>

        {/* Dashboard Cards */}
        <div className="w-full max-w-7xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm uppercase">Total Exams</p>
                <h3 className="text-3xl font-bold text-white mt-2">{totalExams}</h3>
              </div>
              <div className="p-3 rounded-full bg-blue-600 bg-opacity-30">
                <BookOpen className="h-6 w-6 text-blue-300" />
              </div>
            </div>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm uppercase">Recent Exams (7 days)</p>
                <h3 className="text-3xl font-bold text-white mt-2">{recentExams}</h3>
              </div>
              <div className="p-3 rounded-full bg-green-600 bg-opacity-30">
                <Calendar className="h-6 w-6 text-green-300" />
              </div>
            </div>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm uppercase">Popular Training</p>
                <h3 className="text-xl font-bold text-white mt-2 truncate">{popularTraining.name}</h3>
                <p className="text-blue-200 text-sm">{popularTraining.count} exams</p>
              </div>
              <div className="p-3 rounded-full bg-yellow-600 bg-opacity-30">
                <BarChart2 className="h-6 w-6 text-yellow-300" />
              </div>
            </div>
          </div>

          <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm uppercase">Completion Rate</p>
                <div className="flex items-center mt-2">
                  <div className="h-2 flex-grow bg-blue-900 bg-opacity-50 rounded-full">
                    <div 
                      className="h-full bg-purple-500 rounded-full" 
                      style={{width: `${completionPercentage}%`}}
                    ></div>
                  </div>
                  <span className="ml-2 text-white font-medium">{completionPercentage}%</span>
                </div>
              </div>
              <div className="p-3 rounded-full bg-purple-600 bg-opacity-30">
                <Check className="h-6 w-6 text-purple-300" />
              </div>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="w-full max-w-7xl bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Left Controls */}
            <div className="flex items-center space-x-3">
              <Link 
                to="/admin/createExam" 
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Create New Exam
              </Link>
              
              {/* View Toggle */}
              <div className="flex bg-white bg-opacity-10 rounded-lg overflow-hidden">
                <button 
                  onClick={() => setViewMode('table')} 
                  className={`px-3 py-2 flex items-center gap-2 ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-blue-200 hover:bg-white hover:bg-opacity-10'}`}
                >
                  <Table2 className="h-4 w-4" />
                  <span>Table</span>
                </button>
                <button 
                  onClick={() => setViewMode('card')} 
                  className={`px-3 py-2 flex items-center gap-2 ${viewMode === 'card' ? 'bg-blue-600 text-white' : 'text-blue-200 hover:bg-white hover:bg-opacity-10'}`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  <span>Cards</span>
                </button>
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex flex-wrap items-center gap-3">
              {/* Filter Dropdown */}
              <div className="relative">
                <select 
                  value={filterOption} 
                  onChange={handleFilterChange}
                  className="appearance-none pl-10 pr-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="all" className="bg-blue-900">All Exams</option>
                  <option value="recent" className="bg-blue-900">Recent (7 days)</option>
                  <option value="old" className="bg-blue-900">Older Exams</option>
                </select>
                <Filter className="absolute left-3 top-2.5 h-4 w-4 text-blue-300" />
              </div>

              {/* Search Input */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search exams..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="pl-10 pr-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 w-full md:w-64"
                />
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-300" />
              </div>

              {/* Export Buttons */}
              <div className="flex space-x-2">
                <button 
                  onClick={handleDownloadPDF} 
                  className="px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                  title="Download as PDF"
                >
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">PDF</span>
                </button>
                <button 
                  onClick={handleDownloadExcel} 
                  className="px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                  title="Download as Excel"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span className="hidden sm:inline">Excel</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="w-full max-w-7xl">
          {/* Loading State */}
          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <>
              {/* Records Info */}
              <div className="flex justify-between items-center p-4 bg-white bg-opacity-10 rounded-t-xl border-b border-white border-opacity-20">
                <div className="text-blue-200 text-sm">
                  Showing {indexOfFirstExam + 1} to {Math.min(indexOfLastExam, sortedData.length)} of {sortedData.length} entries
                </div>
                <div className="flex items-center space-x-2">
                  <label className="text-blue-200 text-sm">Show</label>
                  <select 
                    value={examsPerPage} 
                    onChange={handleExamsPerPageChange}
                    className="bg-white bg-opacity-10 border border-white border-opacity-30 rounded text-white text-sm p-1 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    <option value={5} className="bg-blue-900">5</option>
                    <option value={10} className="bg-blue-900">10</option>
                    <option value={30} className="bg-blue-900">30</option>
                    <option value={50} className="bg-blue-900">50</option>
                    <option value={100} className="bg-blue-900">100</option>
                  </select>
                  <span className="text-blue-200 text-sm">entries</span>
                </div>
              </div>
              
              {/* Table View */}
              {viewMode === 'table' && (
                <div className="relative overflow-x-auto shadow-md rounded-b-xl">
                  <table id="exam-table" className="w-full text-sm text-left text-white">
                    <thead className="text-xs text-white uppercase bg-blue-600 bg-opacity-50">
                      <tr>
                        <th 
                          scope="col" 
                          className="px-6 py-3 cursor-pointer hover:bg-blue-700"
                          onClick={() => handleSort('training.name')}
                        >
                          <div className="flex items-center">
                            Training
                            {sortConfig.key === 'training.name' && (
                              <span className="ml-2">
                                {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                              </span>
                            )}
                          </div>
                        </th>
                        <th 
                          scope="col" 
                          className="px-6 py-3 cursor-pointer hover:bg-blue-700"
                          onClick={() => handleSort('created_by.phone_number')}
                        >
                          <div className="flex items-center">
                            Created by
                            {sortConfig.key === 'created_by?.phone_number' && (
                              <span className="ml-2">
                                {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                              </span>
                            )}
                          </div>
                        </th>
                        <th 
                          scope="col" 
                          className="px-6 py-3 cursor-pointer hover:bg-blue-700"
                          onClick={() => handleSort('created_at')}
                        >
                          <div className="flex items-center">
                            Created Date
                            {sortConfig.key === 'created_at' && (
                              <span className="ml-2">
                                {sortConfig.direction === 'ascending' ? '↑' : '↓'}
                              </span>
                            )}
                          </div>
                        </th>
                        <th scope="col" className="px-6 py-3 text-right">Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {currentExams.length > 0 ? (
                        currentExams.map((exam) => (
                          <tr 
                            key={exam.id} 
                            className="bg-white bg-opacity-5 border-b border-white border-opacity-10 hover:bg-white hover:bg-opacity-10 transition-colors"
                          >
                            <td className="px-6 py-4 font-medium text-white">{exam.training?.name || "N/A"}</td>
                            <td className="px-6 py-4 text-blue-200">{exam.created_by?.phone_number || "N/A"}</td>
                            <td className="px-6 py-4">
                              {exam.created_at ? formatDate(exam.created_at) : "N/A"}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end space-x-4">
                                <Link 
                                  to={`/admin/viewExam/${exam.id}`}
                                  className="text-blue-300 hover:text-blue-100 transition-colors"
                                  title="View Exam"
                                >
                                  <Eye className="h-5 w-5" />
                                </Link>
                                <button
                                  onClick={() => handleDelete(exam.id)}
                                  className="text-red-300 hover:text-red-100 transition-colors"
                                  title="Delete Exam"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="px-6 py-10 text-center text-blue-200">
                            No exams found matching your criteria
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Card View */}
              {viewMode === 'card' && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  {currentExams.length > 0 ? (
                    currentExams.map((exam) => (
                      <div 
                        key={exam.id} 
                        className="bg-white bg-opacity-10 rounded-xl shadow-lg overflow-hidden border border-white border-opacity-20 hover:shadow-xl transition-shadow hover:border-opacity-40"
                      >
                        <div className="bg-blue-600 bg-opacity-50 p-4">
                          <h3 className="font-semibold text-lg text-white truncate">
                            {exam.training?.name || "Untitled Exam"}
                          </h3>
                        </div>
                        <div className="p-4">
                          <div className="flex items-center mb-3">
                            <User className="h-4 w-4 text-blue-300 mr-2" />
                            <span className="text-blue-200">{exam.created_by?.phone_number || "Unknown"}</span>
                          </div>
                          <div className="flex items-center mb-4">
                            <Calendar className="h-4 w-4 text-blue-300 mr-2" />
                            <span className="text-blue-200">{formatDate(exam.created_at)}</span>
                          </div>
                          <hr className="border-white border-opacity-10 my-3" />
                          <div className="flex justify-end mt-2 space-x-3">
                            <Link 
                              to={`/admin/viewExam/${exam.id}`}
                              className="p-2 bg-blue-600 bg-opacity-30 rounded-full text-blue-200 hover:text-white hover:bg-opacity-50 transition-colors"
                              title="View Exam"
                            >
                              <Eye className="h-5 w-5" />
                            </Link>
                            <button
                              onClick={() => handleDelete(exam.id)}
                              className="p-2 bg-red-600 bg-opacity-30 rounded-full text-red-200 hover:text-white hover:bg-opacity-50 transition-colors"
                              title="Delete Exam"
                            >
                              <Trash2 className="h-5 w-5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full p-8 text-center text-blue-200 bg-white bg-opacity-10 rounded-xl shadow border border-white border-opacity-20">
                      No exams found matching your criteria
                    </div>
                  )}
                </div>
              )}

              {/* Pagination */}
              <div className="flex flex-col md:flex-row justify-between items-center p-4 bg-white bg-opacity-10 rounded-b-xl shadow-sm">
                <div className="text-blue-200 text-sm mb-4 md:mb-0">
                  Page {currentPage} of {totalPages}
                </div>
                
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => paginate(1)} 
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded-lg border border-white border-opacity-20 ${currentPage === 1 ? 'bg-white bg-opacity-5 text-blue-200 opacity-50 cursor-not-allowed' : 'bg-white bg-opacity-10 text-white hover:bg-opacity-20'}`}
                  >
                    First
                  </button>
                  
                  <button 
                    onClick={() => paginate(currentPage - 1)} 
                    disabled={currentPage === 1}
                    className={`px-3 py-1 rounded-lg border border-white border-opacity-20 ${currentPage === 1 ? 'bg-white bg-opacity-5 text-blue-200 opacity-50 cursor-not-allowed' : 'bg-white bg-opacity-10 text-white hover:bg-opacity-20'}`}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  
                  {/* Page numbers */}
                  <div className="flex space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                      let pageNum;
                      
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      if (pageNum > 0 && pageNum <= totalPages) {
                        return (
                          <button
                            key={i}
                            onClick={() => paginate(pageNum)}
                            className={`px-3 py-1 rounded-lg border border-white border-opacity-20 ${
                              currentPage === pageNum
                                ? 'bg-blue-600 text-white'
                                : 'bg-white bg-opacity-10 text-white hover:bg-opacity-20'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                      return null;
                    })}
                  </div>
                  
                  <button 
                    onClick={() => paginate(currentPage + 1)} 
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded-lg border border-white border-opacity-20 ${currentPage === totalPages ? 'bg-white bg-opacity-5 text-blue-200 opacity-50 cursor-not-allowed' : 'bg-white bg-opacity-10 text-white hover:bg-opacity-20'}`}
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  
                  <button 
                    onClick={() => paginate(totalPages)} 
                    disabled={currentPage === totalPages}
                    className={`px-3 py-1 rounded-lg border border-white border-opacity-20 ${currentPage === totalPages ? 'bg-white bg-opacity-5 text-blue-200 opacity-50 cursor-not-allowed' : 'bg-white bg-opacity-10 text-white hover:bg-opacity-20'}`}
                  >
                    Last
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-6 px-6 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-200 text-sm">
            © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
          </p>
          <p className="text-blue-200 text-sm mt-2">
            8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw
          </p>
        </div>
      </footer>
    </div>
  );
}

export default AdminManageExams;