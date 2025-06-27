/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useCallback, useMemo } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { Pie } from "react-chartjs-2";
import { Chart, ArcElement, Tooltip, Legend } from "chart.js";
import { Shield, Download, FileText, CheckCircle, FileSpreadsheet, ArrowLeft, Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";

Chart.register(ArcElement, Tooltip, Legend);

function CommunityHealthWorkResults() {
  const [resultData, setResultData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [resultsPerPage, setResultsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [totalResults, setTotalResults] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const storedUserData = localStorage.getItem("userData");
  const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

  useEffect(() => {
    if (!accessToken) {
      alert("Unauthorized! Please log in again.");
      navigate("/login");
    }
  }, [accessToken, navigate]);

  const axiosConfig = useMemo(() => ({
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  }), [accessToken]);

  const handleFetch = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/result/candidate/", axiosConfig);
      const data = Array.isArray(res.data) ? res.data : [];
      setResultData(data);
      setTotalResults(data.length);
      setIsLoading(false);
    } catch (err) {
      setIsLoading(false);
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again.");
        navigate("/login");
      }
    }
  }, [axiosConfig, navigate]);

  useEffect(() => {
    if (accessToken) {
      handleFetch();
    }
  }, [accessToken, handleFetch]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleResultsPerPageChange = (e) => {
    setResultsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setFilterStatus(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    doc.text("Community Health Worker Results", 14, 16);
    doc.autoTable({
      html: "#result-table",
      startY: 20,
      styles: { fontSize: 8 },
      columnStyles: { 0: { cellWidth: 40 } },
    });
    doc.save("learner_results.pdf");
  };

  const handleDownloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Results");
    XLSX.writeFile(workbook, "learner_results.xlsx");
  };

  const filteredData = useMemo(() => {
    return resultData.filter((result) => {
      if (filterStatus !== "all" && result.status !== filterStatus) {
        return false;
      }

      const searchLower = searchQuery.toLowerCase();
      return (
        searchQuery === "" ||
        (result.exam?.training?.name && result.exam.training.name.toLowerCase().includes(searchLower)) ||
        (result.total_marks && result.total_marks.toString().includes(searchLower)) ||
        (result.status && result.status.toLowerCase().includes(searchLower)) ||
        (result.created_at && new Date(result.created_at).toLocaleDateString().includes(searchLower))
      );
    });
  }, [resultData, searchQuery, filterStatus]);

  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = filteredData.slice(indexOfFirstResult, indexOfLastResult);
  const totalPages = Math.ceil(filteredData.length / resultsPerPage);

  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  };

  const statistics = useMemo(() => {
    const statusCounts = resultData.reduce((acc, result) => {
      acc[result.status] = (acc[result.status] || 0) + 1;
      return acc;
    }, {});

    const avgScore = resultData.length > 0
      ? (resultData.reduce((sum, item) => sum + (item.total_marks || 0), 0) / resultData.length).toFixed(1)
      : 0;

    const passCount = statusCounts["succeed"] || 0;
    const passRate = resultData.length > 0
      ? ((passCount / resultData.length) * 100).toFixed(1)
      : 0;

    const latestExam = resultData.length > 0
      ? resultData.reduce((latest, current) => {
        return new Date(current.created_at) > new Date(latest.created_at) ? current : latest;
      }, resultData[0])
      : null;

    return {
      totalExams: resultData.length,
      avgScore,
      passRate,
      passCount: statusCounts["succeed"] || 0,
      failCount: statusCounts["failed"] || 0,
      latestExam
    };
  }, [resultData]);

  const resultStatusCounts = useMemo(() => {
    const statusCounts = resultData.reduce((acc, result) => {
      acc[result.status] = (acc[result.status] || 0) + 1;
      return acc;
    }, {});

    return {
      labels: Object.keys(statusCounts),
      datasets: [
        {
          label: "Results by Status",
          data: Object.values(statusCounts),
          backgroundColor: ["#4CAF50", "#FF6384", "#36A2EB", "#FFCE56", "#FF9F40"],
          borderColor: ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"],
          borderWidth: 1,
        },
      ],
    };
  }, [resultData]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header */}
      <div className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-white mr-2" />
            <h1 className="text-white text-xl font-bold">Results Dashboard</h1>
          </div>
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-center text-3xl font-bold text-white mb-8">Your Awards & Certifications</h1>

          {/* Summary Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-blue-800/50 p-6 rounded-xl border border-blue-700 shadow-lg">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-700/50 mr-4">
                  <Shield className="h-6 w-6 text-blue-300" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-blue-200">Total Exams</h3>
                  <p className="text-2xl font-bold text-white">{statistics.totalExams}</p>
                </div>
              </div>
            </div>

            <div className="bg-green-800/50 p-6 rounded-xl border border-green-700 shadow-lg">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-700/50 mr-4">
                  <CheckCircle className="h-6 w-6 text-green-300" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-green-200">Pass Rate</h3>
                  <p className="text-2xl font-bold text-white">{statistics.passRate}%</p>
                  <p className="text-xs text-green-300">{statistics.passCount} passed</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-800/50 p-6 rounded-xl border border-yellow-700 shadow-lg">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-700/50 mr-4">
                  <FileText className="h-6 w-6 text-yellow-300" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-yellow-200">Average Score</h3>
                  <p className="text-2xl font-bold text-white">{statistics.avgScore}</p>
                </div>
              </div>
            </div>

            <div className="bg-purple-800/50 p-6 rounded-xl border border-purple-700 shadow-lg">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-700/50 mr-4">
                  <FileText className="h-6 w-6 text-purple-300" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-purple-200">Latest Exam</h3>
                  <p className="text-lg font-semibold text-white">
                    {statistics.latestExam ? (
                      statistics.latestExam.exam?.training?.name || "N/A"
                    ) : (
                      "No exams taken"
                    )}
                  </p>
                  <p className="text-xs text-purple-300">
                    {statistics.latestExam ? (
                      new Date(statistics.latestExam.created_at).toLocaleDateString()
                    ) : (
                      ""
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column - Chart and Export */}
            <div className="lg:w-1/3">
              {/* Pie Chart */}
              <div className="bg-blue-800/50 rounded-xl border border-blue-700 p-6 mb-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Results Distribution
                </h2>
                {resultData.length > 0 ? (
                  <Pie
                    data={resultStatusCounts}
                    options={{
                      responsive: true,
                      plugins: {
                        legend: {
                          position: 'bottom',
                          labels: {
                            color: '#e2e8f0',
                            font: {
                              size: 12
                            }
                          }
                        },
                        tooltip: {
                          callbacks: {
                            label: function (context) {
                              const label = context.label || '';
                              const value = context.raw || 0;
                              const total = context.dataset.data.reduce((a, b) => a + b, 0);
                              const percentage = Math.round((value / total) * 100);
                              return `${label}: ${value} (${percentage}%)`;
                            }
                          }
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="flex justify-center items-center h-40">
                    <p className="text-blue-300">No data available</p>
                  </div>
                )}
              </div>

              {/* Export buttons */}
              {/* <div className="bg-blue-800/50 rounded-xl border border-blue-700 p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                  <Download className="h-5 w-5 mr-2" />
                  Export Results
                </h2>
                <div className="space-y-3">
                  <button
                    onClick={handleDownloadPDF}
                    className="w-full flex items-center justify-center py-3 px-4 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition duration-200"
                  >
                    <FileText className="h-5 w-5 mr-2" />
                    Export as PDF
                  </button>
                  <button
                    onClick={handleDownloadExcel}
                    className="w-full flex items-center justify-center py-3 px-4 bg-green-600 hover:bg-green-500 text-white font-medium rounded-lg transition duration-200"
                  >
                    <FileSpreadsheet className="h-5 w-5 mr-2" />
                    Export as Excel
                  </button>
                </div>
              </div> */}
            </div>

            {/* Right Column - Table */}
            <div className="lg:w-2/3">
              <div className="bg-blue-800/50 rounded-xl border border-blue-700 p-6">
                {/* Search and filter controls */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Search className="h-5 w-5 text-blue-300" />
                    </div>
                    <input
                      type="text"
                      placeholder="Search exams..."
                      value={searchQuery}
                      onChange={handleSearchChange}
                      className="w-full pl-10 pr-4 py-2 bg-blue-900/50 border border-blue-700 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-3">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Filter className="h-5 w-5 text-blue-300" />
                      </div>
                      <select
                        value={filterStatus}
                        onChange={handleStatusFilterChange}
                        className="pl-10 pr-4 py-2 bg-blue-900/50 border border-blue-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="all">All Statuses</option>
                        <option value="succeed">Succeeded</option>
                        <option value="failed">Failed</option>
                      </select>
                    </div>

                    <select
                      value={resultsPerPage}
                      onChange={handleResultsPerPageChange}
                      className="px-4 py-2 bg-blue-900/50 border border-blue-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={5}>5 per page</option>
                      <option value={10}>10 per page</option>
                      <option value={30}>30 per page</option>
                      <option value={50}>50 per page</option>
                    </select>
                  </div>
                </div>

                {/* Results count */}
                <div className="mb-4 text-sm text-blue-300">
                  Showing {filteredData.length > 0 ? indexOfFirstResult + 1 : 0} to {Math.min(indexOfLastResult, filteredData.length)} of {filteredData.length} results
                  {searchQuery && ` (filtered from ${totalResults} total)`}
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg">
                  {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                  ) : (
                    <table id="result-table" className="w-full text-sm text-left text-blue-100">
                      <thead className="text-xs text-white uppercase bg-blue-700">
                        <tr>
                          <th scope="col" className="px-6 py-3">Training</th>
                          <th scope="col" className="px-6 py-3">Score</th>
                          <th scope="col" className="px-6 py-3">Status</th>
                          <th scope="col" className="px-6 py-3">Date</th>
                          <th scope="col" className="px-6 py-3">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentResults.length > 0 ? (
                          currentResults.map((result) => (
                            <tr key={result.id} className="border-b border-blue-700 hover:bg-blue-800/30">
                              <td className="px-6 py-4 font-medium text-white">
                                {result.exam?.training?.name || "N/A"}
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                  result.status === "succeed" ? "bg-green-900/50 text-green-300" :
                                  result.status === "failed" ? "bg-red-900/50 text-red-300" :
                                  "bg-blue-900/50 text-blue-300"
                                }`}>
                                  {result.total_marks}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                                  result.status === "succeed" ? "bg-green-900/50 text-green-300" :
                                  result.status === "failed" ? "bg-red-900/50 text-red-300" :
                                  "bg-blue-900/50 text-blue-300"
                                }`}>
                                  {result.status}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                {result.created_at ? new Date(result.created_at).toLocaleDateString() : "N/A"}
                              </td>
                              <td className="px-6 py-4">
                                <Link
                                  to={`/learner/viewCertificate/${result.id}`}
                                  className="text-blue-300 hover:text-white hover:underline flex items-center"
                                >
                                  View certificate
                                </Link>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="5" className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <Search className="h-12 w-12 text-blue-400 mb-4" />
                                <h3 className="text-lg font-medium text-white mb-2">
                                  {searchQuery ? "No matching results found" : "No results available"}
                                </h3>
                                {searchQuery && (
                                  <button
                                    onClick={() => setSearchQuery("")}
                                    className="mt-2 text-blue-300 hover:text-white"
                                  >
                                    Clear search filters
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col md:flex-row items-center justify-between pt-6">
                    <div className="text-sm text-blue-300 mb-4 md:mb-0">
                      Page {currentPage} of {totalPages}
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => paginate(currentPage - 1)}
                        disabled={currentPage === 1}
                        className={`px-4 py-2 rounded-lg flex items-center ${
                          currentPage === 1
                            ? 'bg-blue-900/30 text-blue-500 cursor-not-allowed'
                            : 'bg-blue-700 hover:bg-blue-600 text-white'
                        }`}
                      >
                        <ChevronLeft className="h-5 w-5 mr-1" />
                        Previous
                      </button>
                      <button
                        onClick={() => paginate(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        className={`px-4 py-2 rounded-lg flex items-center ${
                          currentPage === totalPages
                            ? 'bg-blue-900/30 text-blue-500 cursor-not-allowed'
                            : 'bg-blue-700 hover:bg-blue-600 text-white'
                        }`}
                      >
                        Next
                        <ChevronRight className="h-5 w-5 ml-1" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-6 px-6 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-200 text-sm">
            © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default CommunityHealthWorkResults;