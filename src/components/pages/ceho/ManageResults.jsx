/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Calendar,
  BarChart2,
  User,
  BookOpen,
  AlertTriangle,
  Clock,
  ArrowLeft,
  FileText,
  FileSpreadsheet,
  Loader2
} from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

function AdminManageExamResults() {
  const [resultData, setResultData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage, setResultsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [trainingFilter, setTrainingFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  // Get unique training names and statuses for filters
  const uniqueTrainings = [...new Set(resultData.map(result => result.exam?.training?.name).filter(Boolean))];
  const uniqueStatuses = [...new Set(resultData.map(result => result.status).filter(Boolean),)];

  // Stats for summary cards
  const totalResults = resultData.length;
  const passedResults = resultData.filter(result => result.status === "succeed").length;
  const failedResults = resultData.filter(result => result.status === "failed").length;
  const pendingResults = resultData.filter(result => 
    result.status !== "succeed" && result.status !== "failed"
  ).length;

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
      const res = await axios.get("http://127.0.0.1:8000/result/results/", axiosConfig);
      if (Array.isArray(res.data)) {
        setResultData(res.data);
      } else {
        setResultData([]);
      }
      setError("");
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again.");
        navigate("/login");
      } else {
        setError("Error fetching results. Please try again.");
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
    const confirmDelete = window.confirm("Do you want to delete this result?");
    if (confirmDelete) {
      try {
        const res = await axios.delete(
          `http://127.0.0.1:8000/result/delete/${id}/`,
          axiosConfig
        );
        if (res.status === 204) {
          setResultData(prev => prev.filter(result => result.id !== id));
          setSuccess("Result deleted successfully!");
          setTimeout(() => setSuccess(""), 3000);
        }
      } catch (err) {
        setError("Failed to delete result");
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.autoTable({ html: "#result-table" });
    doc.save("results.pdf");
  };

  const handleDownloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "results");
    XLSX.writeFile(workbook, "results.xlsx");
  };

  const resetFilters = () => {
    setSearchQuery("");
    setStatusFilter("");
    setTrainingFilter("");
    setDateFilter("");
    setCurrentPage(1);
    setError("");
    setSuccess("Filters reset successfully!");
    setTimeout(() => setSuccess(""), 3000);
  };

  // Apply all filters
  const filteredData = resultData.filter(result => {
    // Search query filter
    const searchMatch = 
      !searchQuery || 
      (result.candidate?.worker?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.candidate?.worker?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.candidate?.worker.created_by?.phone?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.exam?.training?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.exam?.training?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.status?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.total_marks?.toString().includes(searchQuery) ||
      (result.created_at && new Date(result.created_at).toLocaleDateString().includes(searchQuery)));

    // Status filter
    const statusMatch = !statusFilter || result.status === statusFilter;

    // Training filter
    const trainingMatch = !trainingFilter || result.exam?.training?.name === trainingFilter;

    // Date filter
    const dateMatch = !dateFilter || (
      result.created_at && new Date(result.created_at).toISOString().slice(0, 10) === dateFilter
    );

    return searchMatch && statusMatch && trainingMatch && dateMatch;
  });

  // Pagination
  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = filteredData.slice(indexOfFirstResult, indexOfLastResult);
  const totalPages = Math.ceil(filteredData.length / resultsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString();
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
      <div className="relative z-10 flex flex-col items-center px-8 py-12">
        {/* Page Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Manage Exam Results
        </h1>

        {/* Content Container */}
        <div className="w-full max-w-7xl">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Total Results</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{totalResults}</h3>
                </div>
                <div className="p-3 rounded-full bg-blue-600 bg-opacity-30">
                  <BarChart2 className="h-6 w-6 text-blue-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Passed</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{passedResults}</h3>
                </div>
                <div className="p-3 rounded-full bg-green-600 bg-opacity-30">
                  <Check className="h-6 w-6 text-green-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Failed</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{failedResults}</h3>
                </div>
                <div className="p-3 rounded-full bg-red-600 bg-opacity-30">
                  <X className="h-6 w-6 text-red-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Pending</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{pendingResults}</h3>
                </div>
                <div className="p-3 rounded-full bg-yellow-600 bg-opacity-30">
                  <Clock className="h-6 w-6 text-yellow-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="p-3 rounded-lg bg-red-600 text-white text-sm mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-lg bg-green-600 text-white text-sm mb-4">
              {success}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/exams" 
                className="text-blue-200 hover:text-white flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Exams
              </Link>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleDownloadPDF}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                  title="Download PDF"
                >
                  <FileText className="h-4 w-4" />
                  <span>PDF</span>
                </button>
                <button
                  onClick={handleDownloadExcel}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                  title="Download Excel"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Excel</span>
                </button>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                >
                  <Filter className="h-4 w-4" />
                  <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>
                </button>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search by any field..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 w-full md:w-64"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-300" />
            </div>
          </div>

          {/* Filter Section */}
          {showFilters && (
            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-blue-200 text-sm mb-2">Status</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="" className="bg-blue-900">All Statuses</option>
                    {uniqueStatuses.map((status, index) => (
                      <option key={index} value={status} className="bg-blue-900">
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-blue-200 text-sm mb-2">Training</label>
                  <select
                    value={trainingFilter}
                    onChange={(e) => {
                      setTrainingFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                  >
                    <option value="" className="bg-blue-900">All Trainings</option>
                    {uniqueTrainings.map((training, index) => (
                      <option key={index} value={training} className="bg-blue-900">
                        {training}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-blue-200 text-sm mb-2">Date</label>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => {
                      setDateFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg p-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-300"
                  />
                </div>
                
                <div className="flex items-end">
                  <button
                    onClick={resetFilters}
                    className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg shadow flex items-center justify-center gap-2 transition-colors"
                  >
                    <X className="h-4 w-4" />
                    Reset Filters
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Results Per Page Selector */}
          <div className="flex justify-end mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-blue-200 text-sm">Results per page:</span>
              <select
                value={resultsPerPage}
                onChange={(e) => {
                  setResultsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg p-1 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              >
                {[5, 10, 25, 50, 100].map(value => (
                  <option key={value} value={value} className="bg-blue-900">{value}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Table */}
          <div className="bg-white bg-opacity-10 rounded-xl shadow-lg border border-white border-opacity-20 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table id="result-table" className="min-w-full text-sm text-left text-white">
                    <thead className="text-xs text-white uppercase bg-blue-600 bg-opacity-50">
                      <tr>
                        <th scope="col" className="px-6 py-3">Firstname</th>
                        <th scope="col" className="px-6 py-3">Lastname</th>
                        <th scope="col" className="px-6 py-3">Phone</th>
                        <th scope="col" className="px-6 py-3">Training</th>
                        <th scope="col" className="px-6 py-3">Marks</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                        <th scope="col" className="px-6 py-3">Date</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentResults.length > 0 ? (
                        currentResults.map((result) => (
                          <tr key={result.id} className="bg-white bg-opacity-5 border-b border-white border-opacity-10 hover:bg-white hover:bg-opacity-10 transition-colors">
                            <td className="px-6 py-4">{result.candidate?.worker?.first_name || "N/A"}</td>
                            <td className="px-6 py-4">{result.candidate?.worker?.last_name || "N/A"}</td>
                            <td className="px-6 py-4">{result.candidate?.worker.created_by?.phone || "N/A"}</td>
                            <td className="px-6 py-4">{result.exam?.training?.name || "N/A"}</td>
                            <td className="px-6 py-4">{result.exam?.training?.name || "N/A"}</td>
                            <td className="px-6 py-4 font-medium">{result.total_marks}</td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                result.status === "succeed" ? "bg-green-600 bg-opacity-30 text-green-300" : 
                                result.status === "failed" ? "bg-red-600 bg-opacity-30 text-red-300" : 
                                "bg-yellow-600 bg-opacity-30 text-yellow-300"
                              }`}>
                                {result.status}
                              </span>
                            </td>
                            <td className="px-6 py-4">{formatDate(result.created_at)}</td>
                            <td className="px-6 py-4">
                              <div className="flex justify-end items-center gap-4">
                                <Link 
                                  to={`/admin/viewresult/${result.id}`} 
                                  className="text-blue-300 hover:text-blue-100 transition-colors"
                                  title="View"
                                >
                                  <Eye className="h-5 w-5" />
                                </Link>
                                <Link 
                                  to={`/admin/editresult/${result.id}`} 
                                  className="text-green-300 hover:text-green-100 transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="h-5 w-5" />
                                </Link>
                                <button 
                                  onClick={() => handleDelete(result.id)} 
                                  className="text-red-300 hover:text-red-100 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" className="px-6 py-10 text-center text-blue-200">
                            {filteredData.length === 0 && resultData.length > 0 
                              ? "No results match your search criteria" 
                              : "No results found"}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex justify-between items-center p-4 border-t border-white border-opacity-20">
                    <div className="text-blue-200 text-sm">
                      Showing {filteredData.length > 0 ? indexOfFirstResult + 1 : 0}-
                      {Math.min(indexOfLastResult, filteredData.length)} of {filteredData.length} results
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => paginate(1)}
                        disabled={currentPage === 1}
                        className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                      >
                        First
                      </button>
                      <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      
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
                        
                        return (
                          <button
                            key={i}
                            onClick={() => paginate(pageNum)}
                            className={`px-4 py-2 rounded-lg border ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'border-white border-opacity-20 hover:bg-white hover:bg-opacity-10'}`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === totalPages || totalPages === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => paginate(totalPages)}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === totalPages || totalPages === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                      >
                        Last
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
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

export default AdminManageExamResults;