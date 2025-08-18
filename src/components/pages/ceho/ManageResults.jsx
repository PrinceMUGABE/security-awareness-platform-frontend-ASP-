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

// Enhanced PDF download function with professional formatting and analysis
const handleDownloadPDF = () => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Calculate filtered stats
  const filteredPassedResults = filteredData.filter(result => result.status === "succeed").length;
  const filteredFailedResults = filteredData.filter(result => result.status === "failed").length;
  const filteredPendingResults = filteredData.filter(result => 
    result.status !== "succeed" && result.status !== "failed"
  ).length;
  const passRate = filteredData.length > 0 ? ((filteredPassedResults / filteredData.length) * 100).toFixed(1) : 0;

  // Convert logo to base64 and add to PDF
  const addLogoAndHeader = () => {
    // Header background
    doc.setFillColor(41, 98, 179);
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    // Add logo if available
    try {
      // Create a temporary image to get logo dimensions
      const img = new Image();
      img.onload = function() {
        // Add logo to PDF
        doc.addImage(NCSALogo, 'PNG', 10, 5, 30, 30);
      };
      img.src = NCSALogo;
    } catch (error) {
      console.log('Logo not available, using text header');
    }
    
    // Header text
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('NATIONAL CYBER SECURITY AUTHORITY', pageWidth/2, 15, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Training Management Report', pageWidth/2, 25, { align: 'center' });
    doc.text('Exam Results Analysis', pageWidth/2, 35, { align: 'center' });
    
    // Contact information
    doc.setFontSize(8);
    doc.text('8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw', pageWidth/2, 42, { align: 'center' });
  };

  addLogoAndHeader();

  // Report metadata
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 14, 55);
  doc.text(`Report Period: ${dateFilter || 'All Time'}`, 14, 60);
  doc.text(`Total Records Analyzed: ${filteredData.length} of ${resultData.length}`, 14, 65);
  
  // Add filters information if any are applied
  let yPos = 75;
  if (searchQuery || statusFilter || trainingFilter || dateFilter) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('APPLIED FILTERS', 14, yPos);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    yPos += 7;
    
    if (searchQuery) {
      doc.text(`• Search Query: "${searchQuery}"`, 20, yPos);
      yPos += 5;
    }
    if (statusFilter) {
      doc.text(`• Status Filter: ${statusFilter}`, 20, yPos);
      yPos += 5;
    }
    if (trainingFilter) {
      doc.text(`• Training Filter: ${trainingFilter}`, 20, yPos);
      yPos += 5;
    }
    if (dateFilter) {
      doc.text(`• Date Filter: ${dateFilter}`, 20, yPos);
      yPos += 5;
    }
    yPos += 8;
  }

  // Executive Summary
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setFillColor(240, 240, 240);
  doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
  doc.text('EXECUTIVE SUMMARY', 14, yPos+2);
  yPos += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  
  // Create summary boxes
  const summaryData = [
    ['Total Candidates Evaluated', filteredData.length.toString()],
    ['Successfully Passed', `${filteredPassedResults} (${((filteredPassedResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Failed Examinations', `${filteredFailedResults} (${((filteredFailedResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Pending Results', `${filteredPendingResults} (${((filteredPendingResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Overall Success Rate', `${passRate}%`]
  ];

  summaryData.forEach(([label, value]) => {
    doc.text(`• ${label}:`, 14, yPos);
    doc.setFont('helvetica', 'bold');
    doc.text(value, 80, yPos);
    doc.setFont('helvetica', 'normal');
    yPos += 6;
  });
  yPos += 10;

  // Training Performance Analysis
  const trainingStats = {};
  filteredData.forEach(result => {
    const training = result.exam?.training?.name || 'Unknown Training';
    if (!trainingStats[training]) {
      trainingStats[training] = { total: 0, passed: 0, failed: 0, pending: 0 };
    }
    trainingStats[training].total++;
    if (result.status === 'succeed') trainingStats[training].passed++;
    else if (result.status === 'failed') trainingStats[training].failed++;
    else trainingStats[training].pending++;
  });

  if (Object.keys(trainingStats).length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setFillColor(240, 240, 240);
    doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
    doc.text('TRAINING PERFORMANCE ANALYSIS', 14, yPos+2);
    yPos += 15;

    Object.entries(trainingStats)
      .sort((a, b) => b[1].total - a[1].total)
      .forEach(([training, stats]) => {
        const trainingPassRate = ((stats.passed / stats.total) * 100).toFixed(1);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`${training}:`, 14, yPos);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        yPos += 5;
        doc.text(`  Total: ${stats.total} | Passed: ${stats.passed} | Failed: ${stats.failed} | Success Rate: ${trainingPassRate}%`, 20, yPos);
        yPos += 8;
      });
    yPos += 10;
  }

  // Recommendations section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setFillColor(240, 240, 240);
  doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
  doc.text('RECOMMENDATIONS', 14, yPos+2);
  yPos += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  if (passRate < 70) {
    doc.text('• Review training materials and assessment criteria due to low pass rate', 14, yPos);
    yPos += 5;
  }
  if (filteredPendingResults > filteredData.length * 0.1) {
    doc.text('• Address pending results to ensure timely completion of evaluations', 14, yPos);
    yPos += 5;
  }
  doc.text('• Continue monitoring performance trends for quality assurance', 14, yPos);
  yPos += 5;
  doc.text('• Consider additional support for underperforming training programs', 14, yPos);
  yPos += 15;

  // Detailed Results Table
  if (yPos > pageHeight - 60) {
    doc.addPage();
    yPos = 20;
  }

  const tableData = filteredData.map(result => [
    result.candidate?.learner?.first_name || "N/A",
    result.candidate?.learner?.last_name || "N/A",
    result.candidate?.learner?.created_by?.phone_number || "N/A",
    result.exam?.training?.name || "N/A",
    result.status || "N/A",
    result.created_at ? new Date(result.created_at).toLocaleDateString() : "N/A"
  ]);

  doc.autoTable({
    head: [['First Name', 'Last Name', 'Phone Number', 'Training Program', 'Status', 'Completion Date']],
    body: tableData,
    startY: yPos,
    styles: {
      fontSize: 8,
      cellPadding: 3,
    },
    headStyles: {
      fillColor: [41, 98, 179],
      textColor: 255,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    columnStyles: {
      4: { // Status column
        halign: 'center',
        cellPadding: 2,
      }
    },
    didParseCell: function (data) {
      // Color code status cells
      if (data.column.index === 4) {
        const status = data.cell.text[0];
        if (status === 'succeed') {
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [22, 101, 52];
        } else if (status === 'failed') {
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.textColor = [153, 27, 27];
        } else {
          data.cell.styles.fillColor = [255, 251, 235];
          data.cell.styles.textColor = [146, 64, 14];
        }
      }
    },
    margin: { top: 20, left: 14, right: 14 },
  });

  // Footer
  const finalY = doc.lastAutoTable.finalY + 20;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Report generated by NCSA Training Management System - Page 1`, pageWidth/2, pageHeight - 10, { align: 'center' });
  doc.text(`© ${new Date().getFullYear()} National Cyber Security Authority. All rights reserved.`, pageWidth/2, pageHeight - 5, { align: 'center' });

  // Save the PDF
  const fileName = `NCSA_Training_Results_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

// Enhanced Excel download function with professional formatting and analysis
const handleDownloadExcel = () => {
  // Calculate filtered stats
  const filteredPassedResults = filteredData.filter(result => result.status === "succeed").length;
  const filteredFailedResults = filteredData.filter(result => result.status === "failed").length;
  const filteredPendingResults = filteredData.filter(result => 
    result.status !== "succeed" && result.status !== "failed"
  ).length;
  const passRate = filteredData.length > 0 ? ((filteredPassedResults / filteredData.length) * 100).toFixed(1) : 0;

  // Training statistics
  const trainingStats = {};
  filteredData.forEach(result => {
    const training = result.exam?.training?.name || 'Unknown Training';
    if (!trainingStats[training]) {
      trainingStats[training] = { total: 0, passed: 0, failed: 0, pending: 0 };
    }
    trainingStats[training].total++;
    if (result.status === 'succeed') trainingStats[training].passed++;
    else if (result.status === 'failed') trainingStats[training].failed++;
    else trainingStats[training].pending++;
  });

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Executive Summary Sheet
  const summaryData = [
    ['NATIONAL CYBER SECURITY AUTHORITY'],
    ['Training Management Report - Exam Results Analysis'],
    [''],
    ['Report Generated:', new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()],
    ['Report Period:', dateFilter || 'All Time'],
    [''],
    ['EXECUTIVE SUMMARY'],
    ['Total Candidates Evaluated:', filteredData.length],
    ['Successfully Passed:', `${filteredPassedResults} (${((filteredPassedResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Failed Examinations:', `${filteredFailedResults} (${((filteredFailedResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Pending Results:', `${filteredPendingResults} (${((filteredPendingResults/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['Overall Success Rate:', `${passRate}%`],
    [''],
    ['APPLIED FILTERS'],
  ];

  // Add filter information
  if (searchQuery) summaryData.push(['Search Query:', searchQuery]);
  if (statusFilter) summaryData.push(['Status Filter:', statusFilter]);
  if (trainingFilter) summaryData.push(['Training Filter:', trainingFilter]);
  if (dateFilter) summaryData.push(['Date Filter:', dateFilter]);

  summaryData.push(['']);
  summaryData.push(['TRAINING PERFORMANCE ANALYSIS']);
  
  Object.entries(trainingStats)
    .sort((a, b) => b[1].total - a[1].total)
    .forEach(([training, stats]) => {
      const trainingPassRate = ((stats.passed / stats.total) * 100).toFixed(1);
      summaryData.push([training + ':', `Total: ${stats.total}, Passed: ${stats.passed}, Failed: ${stats.failed}, Success Rate: ${trainingPassRate}%`]);
    });

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Executive Summary');

  // Detailed Results Sheet
  const detailedData = filteredData.map(result => ({
    'First Name': result.candidate?.learner?.first_name || "N/A",
    'Last Name': result.candidate?.learner?.last_name || "N/A",
    'Phone Number': result.candidate?.learner?.created_by?.phone_number || "N/A",
    'Training Program': result.exam?.training?.name || "N/A",
    'Status': result.status || "N/A",
    'Completion Date': result.created_at ? new Date(result.created_at).toLocaleDateString() : "N/A",
    'Created At': result.created_at ? new Date(result.created_at).toISOString() : "N/A"
  }));

  const detailedSheet = XLSX.utils.json_to_sheet(detailedData);
  XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Detailed Results');

  // Training Statistics Sheet
  const trainingStatsData = Object.entries(trainingStats).map(([training, stats]) => ({
    'Training Program': training,
    'Total Candidates': stats.total,
    'Passed': stats.passed,
    'Failed': stats.failed,
    'Pending': stats.pending,
    'Success Rate (%)': ((stats.passed / stats.total) * 100).toFixed(1),
    'Failure Rate (%)': ((stats.failed / stats.total) * 100).toFixed(1)
  }));

  const statsSheet = XLSX.utils.json_to_sheet(trainingStatsData);
  XLSX.utils.book_append_sheet(workbook, statsSheet, 'Training Statistics');

  // Save the Excel file
  const fileName = `NCSA_Training_Results_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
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
      (result.candidate?.learner?.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.candidate?.learner?.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      result.candidate?.learner.created_by?.phone_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
                        <th scope="col" className="px-6 py-3">phone_number</th>
                        <th scope="col" className="px-6 py-3">Training</th>
                        {/* <th scope="col" className="px-6 py-3">Marks</th> */}
                        <th scope="col" className="px-6 py-3">Status</th>
                        <th scope="col" className="px-6 py-3">Completed Date</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentResults.length > 0 ? (
                        currentResults.map((result) => (
                          <tr key={result.id} className="bg-white bg-opacity-5 border-b border-white border-opacity-10 hover:bg-white hover:bg-opacity-10 transition-colors">
                            <td className="px-6 py-4">{result.candidate?.learner?.first_name || "N/A"}</td>
                            <td className="px-6 py-4">{result.candidate?.learner?.last_name || "N/A"}</td>
                            <td className="px-6 py-4">{result.candidate?.learner.created_by?.phone_number || "N/A"}</td>
                            <td className="px-6 py-4">{result.exam?.training?.name || "N/A"}</td>
                            {/* <td className="px-6 py-4">{result.exam?.training?.name || "N/A"}</td> */}
                            {/* <td className="px-6 py-4 font-medium">{result.total_marks}</td> */}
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
                                {/* <Link 
                                  to={`/admin/editresult/${result.id}`} 
                                  className="text-green-300 hover:text-green-100 transition-colors"
                                  title="Edit"
                                >
                                  <Edit className="h-5 w-5" />
                                </Link> */}
                                {/* <button 
                                  onClick={() => handleDelete(result.id)} 
                                  className="text-red-300 hover:text-red-100 transition-colors"
                                  title="Delete"
                                >
                                  <Trash2 className="h-5 w-5" />
                                </button> */}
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