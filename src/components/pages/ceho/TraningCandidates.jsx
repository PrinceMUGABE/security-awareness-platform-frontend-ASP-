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
  Loader2,
  Plus,
  RefreshCw
} from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

function ManageTrainingCandidates() {
  const [trainingCandidateData, setTrainingCandidateData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [candidatesPerPage, setCandidatesPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [trainingFilter, setTrainingFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  // Get unique training names for filters
  const uniqueTrainings = [...new Set(trainingCandidateData
    .map(candidate => candidate.training?.name)
    .filter(Boolean))];

  // Stats for summary cards
  const totalCandidates = trainingCandidateData.length;
  const activeCandidates = trainingCandidateData.filter(
    candidate => candidate.status === "active"
  ).length;
  const completedCandidates = trainingCandidateData.filter(
    candidate => candidate.status === "completed"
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
      const res = await axios.get("http://127.0.0.1:8000/trainingCandidate/candidates/", axiosConfig);
      if (Array.isArray(res.data)) {
        setTrainingCandidateData(res.data);
        setError("");
      } else {
        setTrainingCandidateData([]);
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again.");
        navigate("/login");
      } else {
        setError("Error fetching candidates. Please try again.");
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
    const confirmDelete = window.confirm("Are you sure you want to delete this training candidate?");
    if (confirmDelete) {
      try {
        const res = await axios.delete(
          `http://127.0.0.1:8000/trainingCandidate/delete/${id}/`,
          axiosConfig
        );
        if (res.status === 204) {
          setTrainingCandidateData(prev => prev.filter(candidate => candidate.id !== id));
          setSuccess("Candidate deleted successfully!");
          setTimeout(() => setSuccess(""), 3000);
        }
      } catch (err) {
        setError("Failed to delete candidate");
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };
  

  const getImageAsBase64 = (imageSrc) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      try {
        const dataURL = canvas.toDataURL('image/png');
        resolve(dataURL);
      } catch (error) {
        reject(error);
      }
    };
    img.onerror = reject;
    img.src = imageSrc;
  });
};



const handleDownloadPDF = async () => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;
  
  // Add blue header background
  doc.setFillColor(25, 62, 117); // Dark blue color matching your reference
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  // Add logo
  try {
    const logoBase64 = await getImageAsBase64(NCSALogo);
    doc.addImage(logoBase64, 'PNG', 14, 8, 25, 12);
  } catch (error) {
    console.log('Logo could not be added to PDF:', error);
  }
  
  // Header text
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255); // White text
  doc.setFont("helvetica", "bold");
  doc.text("NATIONAL CYBER SECURITY AUTHORITY", 45, 16);
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Training Management Report", 45, 24);
  
  // Reset text color to black for body content
  doc.setTextColor(0, 0, 0);
  
  
  // Date and summary info
  doc.setFontSize(10);
  doc.text(`Report Generated: ${new Date().toLocaleDateString('en-US', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`, 14, 55);
  
  // Executive Summary
  doc.setFontSize(14);
  doc.setTextColor(41, 128, 185);
  doc.text("EXECUTIVE SUMMARY", 14, 70);
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  doc.text(`• Total Candidates: ${filteredData.length}`, 14, 80);
  doc.text(`• Active Candidates: ${filteredData.filter(c => c.status === 'active').length}`, 14, 87);
  doc.text(`• Completed Candidates: ${filteredData.filter(c => c.status === 'completed').length}`, 14, 94);
  doc.text(`• Unique Training Programs: ${[...new Set(filteredData.map(c => c.training?.name).filter(Boolean))].length}`, 14, 101);
  
  // Filters Applied
  const appliedFilters = [];
  if (searchQuery) appliedFilters.push(`Search: "${searchQuery}"`);
  if (trainingFilter) appliedFilters.push(`Training: "${trainingFilter}"`);
  if (dateFilter) appliedFilters.push(`Date: ${dateFilter}`);
  
  if (appliedFilters.length > 0) {
    doc.text("Applied Filters:", 14, 115);
    appliedFilters.forEach((filter, index) => {
      doc.text(`• ${filter}`, 20, 122 + (index * 7));
    });
  }
  
  // Training Statistics
  doc.setFontSize(14);
  doc.setTextColor(41, 128, 185);
  doc.text("TRAINING STATISTICS", 14, appliedFilters.length > 0 ? 140 + (appliedFilters.length * 7) : 130);
  
  const trainingStats = {};
  filteredData.forEach(candidate => {
    const trainingName = candidate.training?.name || 'Unknown';
    if (!trainingStats[trainingName]) {
      trainingStats[trainingName] = { total: 0, active: 0, completed: 0 };
    }
    trainingStats[trainingName].total++;
    if (candidate.status === 'active') trainingStats[trainingName].active++;
    if (candidate.status === 'completed') trainingStats[trainingName].completed++;
  });
  
  const statsStartY = appliedFilters.length > 0 ? 150 + (appliedFilters.length * 7) : 140;
  let currentY = statsStartY;
  
  doc.setFontSize(10);
  doc.setTextColor(0, 0, 0);
  Object.entries(trainingStats).forEach(([training, stats]) => {
    doc.text(`• ${training}: ${stats.total} total (${stats.active} active, ${stats.completed} completed)`, 14, currentY);
    currentY += 7;
  });
  
  // Detailed Table
  doc.setFontSize(14);
  doc.setTextColor(41, 128, 185);
  doc.text("CANDIDATES DETAILS", 14, currentY + 15);
  
  // Prepare table data
  const tableData = filteredData.map(candidate => [
    `${candidate.learner?.first_name || 'N/A'} ${candidate.learner?.last_name || ''}`.trim(),
    candidate.learner?.created_by?.phone_number || 'N/A',
    candidate.training?.name || 'N/A',
    candidate.created_at ? new Date(candidate.created_at).toLocaleDateString() : 'N/A',
    candidate.status || 'N/A'
  ]);
  
  doc.autoTable({
    head: [['Candidate Name', 'Phone Number', 'Training Program', 'Enrollment Date', 'Status']],
    body: tableData,
    startY: currentY + 25,
    styles: {
      fontSize: 8,
      cellPadding: 2,
    },
    headStyles: {
      fillColor: [41, 128, 185],
      textColor: 255,
      fontSize: 9,
      fontStyle: 'bold'
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245]
    },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 30 },
      2: { cellWidth: 45 },
      3: { cellWidth: 30 },
      4: { cellWidth: 25 }
    }
  });
  
  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text("8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw | www.ncsa.gov.rw", 14, doc.internal.pageSize.height - 10);
    doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    doc.text(`© ${new Date().getFullYear()} National Cyber Security Authority. All rights reserved.`, 14, doc.internal.pageSize.height - 5);
  }
  
  // Save the PDF
  const fileName = `NCSA_Training_Candidates_Report_${new Date().toISOString().slice(0, 10)}.pdf`;
  doc.save(fileName);
};

const handleDownloadExcel = () => {
  // Prepare the data for Excel export
  const excelData = filteredData.map(candidate => ({
    'Candidate Name': `${candidate.learner?.first_name || ''} ${candidate.learner?.last_name || ''}`.trim() || 'N/A',
    'Phone Number': candidate.learner?.created_by?.phone_number || 'N/A',
    'Training Program': candidate.training?.name || 'N/A',
    'Enrollment Date': candidate.created_at ? new Date(candidate.created_at).toLocaleDateString() : 'N/A',
    'Status': candidate.status || 'N/A',
    'Created By': candidate.learner?.created_by?.email || 'N/A'
  }));
  
  // Create summary data
  const summaryData = [
    { 'Metric': 'Total Candidates', 'Value': filteredData.length },
    { 'Metric': 'Active Candidates', 'Value': filteredData.filter(c => c.status === 'active').length },
    { 'Metric': 'Completed Candidates', 'Value': filteredData.filter(c => c.status === 'completed').length },
    { 'Metric': 'Unique Training Programs', 'Value': [...new Set(filteredData.map(c => c.training?.name).filter(Boolean))].length },
    { 'Metric': 'Report Generated', 'Value': new Date().toLocaleString() }
  ];
  
  // Training statistics
  const trainingStats = {};
  filteredData.forEach(candidate => {
    const trainingName = candidate.training?.name || 'Unknown';
    if (!trainingStats[trainingName]) {
      trainingStats[trainingName] = { total: 0, active: 0, completed: 0 };
    }
    trainingStats[trainingName].total++;
    if (candidate.status === 'active') trainingStats[trainingName].active++;
    if (candidate.status === 'completed') trainingStats[trainingName].completed++;
  });
  
  const trainingStatsData = Object.entries(trainingStats).map(([training, stats]) => ({
    'Training Program': training,
    'Total Candidates': stats.total,
    'Active': stats.active,
    'Completed': stats.completed,
    'Completion Rate': stats.total > 0 ? `${((stats.completed / stats.total) * 100).toFixed(1)}%` : '0%'
  }));
  
  // Applied filters data
  const filtersData = [];
  if (searchQuery) filtersData.push({ 'Filter Type': 'Search Query', 'Value': searchQuery });
  if (trainingFilter) filtersData.push({ 'Filter Type': 'Training Program', 'Value': trainingFilter });
  if (dateFilter) filtersData.push({ 'Filter Type': 'Date', 'Value': dateFilter });
  if (filtersData.length === 0) filtersData.push({ 'Filter Type': 'No filters applied', 'Value': 'All data included' });
  
  // Create workbook and worksheets
  const workbook = XLSX.utils.book_new();
  
  // Summary worksheet
  const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summaryWorksheet, "Executive Summary");
  
  // Training Statistics worksheet
  const trainingStatsWorksheet = XLSX.utils.json_to_sheet(trainingStatsData);
  XLSX.utils.book_append_sheet(workbook, trainingStatsWorksheet, "Training Statistics");
  
  // Applied Filters worksheet
  const filtersWorksheet = XLSX.utils.json_to_sheet(filtersData);
  XLSX.utils.book_append_sheet(workbook, filtersWorksheet, "Applied Filters");
  
  // Main data worksheet
  const mainWorksheet = XLSX.utils.json_to_sheet(excelData);
  XLSX.utils.book_append_sheet(workbook, mainWorksheet, "Candidates Data");
  
  // Add some styling to the summary sheet (this is basic, XLSX has limited styling options)
  const summaryRange = XLSX.utils.decode_range(summaryWorksheet['!ref']);
  for (let row = summaryRange.s.r; row <= summaryRange.e.r; row++) {
    for (let col = summaryRange.s.c; col <= summaryRange.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
      if (!summaryWorksheet[cellAddress]) continue;
      
      // Add some basic formatting
      if (!summaryWorksheet[cellAddress].s) summaryWorksheet[cellAddress].s = {};
      if (row === 0) {
        // Header row
        summaryWorksheet[cellAddress].s.font = { bold: true };
        summaryWorksheet[cellAddress].s.fill = { fgColor: { rgb: "2980B9" } };
      }
    }
  }
  
  // Save the file
  const fileName = `NCSA_Training_Candidates_Report_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(workbook, fileName);
  
  // Show success message
  setSuccess("Excel report generated successfully with detailed analysis!");
  setTimeout(() => setSuccess(""), 3000);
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
  const filteredData = trainingCandidateData.filter(candidate => {
    // Search query filter
    const searchMatch = 
      !searchQuery || 
      (candidate.learner?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.learner?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.learner?.created_by?.phone_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      candidate.training?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (candidate.created_at && new Date(candidate.created_at).toLocaleDateString().includes(searchQuery)));

    // Training filter
    const trainingMatch = !trainingFilter || candidate.training?.name === trainingFilter;

    // Date filter
    const dateMatch = !dateFilter || (
      candidate.created_at && new Date(candidate.created_at).toISOString().slice(0, 10) === dateFilter
    );

    return searchMatch && trainingMatch && dateMatch;
  });

  // Pagination
  const indexOfLastCandidate = currentPage * candidatesPerPage;
  const indexOfFirstCandidate = indexOfLastCandidate - candidatesPerPage;
  const currentCandidates = filteredData.slice(indexOfFirstCandidate, indexOfLastCandidate);
  const totalPages = Math.ceil(filteredData.length / candidatesPerPage);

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
          Manage Training Candidates
        </h1>

        {/* Content Container */}
        <div className="w-full max-w-7xl">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Total Candidates</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{totalCandidates}</h3>
                </div>
                <div className="p-3 rounded-full bg-blue-600 bg-opacity-30">
                  <User className="h-6 w-6 text-blue-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Active</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{activeCandidates}</h3>
                </div>
                <div className="p-3 rounded-full bg-green-600 bg-opacity-30">
                  <Check className="h-6 w-6 text-green-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Completed</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{completedCandidates}</h3>
                </div>
                <div className="p-3 rounded-full bg-purple-600 bg-opacity-30">
                  <BookOpen className="h-6 w-6 text-purple-300" />
                </div>
              </div>
            </div>

            <div className="bg-white bg-opacity-10 rounded-xl p-6 shadow-lg border border-white border-opacity-20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-200 text-sm uppercase">Trainings</p>
                  <h3 className="text-3xl font-bold text-white mt-2">{uniqueTrainings.length}</h3>
                </div>
                <div className="p-3 rounded-full bg-yellow-600 bg-opacity-30">
                  <BarChart2 className="h-6 w-6 text-yellow-300" />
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
                to="/admin" 
                className="text-blue-200 hover:text-white flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Link>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={handleFetch}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCw className="h-4 w-4" />
                  )}
                  <span>Refresh</span>
                </button>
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
              <span className="text-blue-200 text-sm">Candidates per page:</span>
              <select
                value={candidatesPerPage}
                onChange={(e) => {
                  setCandidatesPerPage(Number(e.target.value));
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

          {/* Candidates Table */}
          <div className="bg-white bg-opacity-10 rounded-xl shadow-lg border border-white border-opacity-20 overflow-hidden">
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table id="candidate-table" className="min-w-full text-sm text-left text-white">
                    <thead className="text-xs text-white uppercase bg-blue-600 bg-opacity-50">
                      <tr>
                        <th scope="col" className="px-6 py-3">Candidate</th>
                        <th scope="col" className="px-6 py-3">Phone</th>
                        <th scope="col" className="px-6 py-3">Training</th>
                        <th scope="col" className="px-6 py-3">Enrollment Date</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentCandidates.length > 0 ? (
                        currentCandidates.map((candidate) => (
                          <tr key={candidate.id} className="bg-white bg-opacity-5 border-b border-white border-opacity-10 hover:bg-white hover:bg-opacity-10 transition-colors">
                            <td className="px-6 py-4">
                              {candidate.learner?.first_name || "N/A"} {candidate.learner?.last_name || ""}
                            </td>
                            <td className="px-6 py-4">{candidate.learner?.created_by?.phone_number || "N/A"}</td>
                            <td className="px-6 py-4">{candidate.training?.name || "N/A"}</td>
                            <td className="px-6 py-4">{formatDate(candidate.created_at)}</td>
                            <td className="px-6 py-4">
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                candidate.status === "active" ? "bg-green-600 bg-opacity-30 text-green-300" : 
                                candidate.status === "completed" ? "bg-purple-600 bg-opacity-30 text-purple-300" : 
                                "bg-yellow-600 bg-opacity-30 text-yellow-300"
                              }`}>
                                {candidate.status || "N/A"}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex justify-end items-center gap-4">
                                <Link 
                                  to={`/admin/viewTrainingCandidate/${candidate.id}`} 
                                  className="text-blue-300 hover:text-blue-100 transition-colors"
                                  title="View"
                                >
                                  <Eye className="h-5 w-5" />
                                </Link>
                                <Link 
                                  to={`/admin/editTrainingCandidate/${candidate.id}`} 
                                  className="text-green-300 hover:text-green-100 transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="h-5 w-5" />
                                </Link>
                                <button 
                                  onClick={() => handleDelete(candidate.id)} 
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
                          <td colSpan="6" className="px-6 py-10 text-center text-blue-200">
                            {filteredData.length === 0 && trainingCandidateData.length > 0 
                              ? "No candidates match your search criteria" 
                              : "No candidates found"}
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
                      Showing {filteredData.length > 0 ? indexOfFirstCandidate + 1 : 0}-
                      {Math.min(indexOfLastCandidate, filteredData.length)} of {filteredData.length} candidates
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

export default ManageTrainingCandidates;