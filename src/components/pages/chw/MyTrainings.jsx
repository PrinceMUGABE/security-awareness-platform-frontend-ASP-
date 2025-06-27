/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { 
  Calendar,
  Clock, 
  User, 
  CheckCircle, 
  AlertCircle, 
  PlayCircle,
  Search, 
  Download,
  Filter,
  BookOpen,
  GraduationCap,
  Users,
  Eye,
  Plus,
  ChevronLeft,
  ChevronRight,
  Shield,
  TrendingUp,
  Award,
  Target,
  Activity
} from "lucide-react";

function CommunityHealthWorkTrainings() {
  const [trainingData, setTrainingData] = useState([]);
  const [progressData, setProgressData] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [trainingsPerPage, setTrainingsPerPage] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [progressLoading, setProgressLoading] = useState(false);
  const navigate = useNavigate();

  const storedUserData = localStorage.getItem("userData");
  const accessToken = storedUserData
    ? JSON.parse(storedUserData).access_token
    : null;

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
    setLoading(true);
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/trainingCandidate/my_trainings/",
        axiosConfig
      );
      if (Array.isArray(res.data)) {
        setTrainingData(res.data);
        await fetchAllProgressData(res.data);
      } else {
        setTrainingData([]);
      }
    } catch (err) {
      if (err.response && err.response.status === 401) {
        alert("Session expired. Please log in again.");
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProgressData = async (trainings) => {
    setProgressLoading(true);
    const progressMap = {};
    
    try {
      await Promise.all(
        trainings.map(async (training) => {
          if (training.training?.id) {
            try {
              const progressRes = await axios.get(
                `http://127.0.0.1:8000/learning-progress/training/${training.training.id}/progress/`,
                axiosConfig
              );
              console.log("Progress: ", progressRes.data);
              progressMap[training.training.id] = progressRes.data;
            } catch (error) {
              progressMap[training.training.id] = {
                progress_percentage: 0,
                completed_modules: 0,
                total_modules: training.training?.modules?.length || 0,
                module_completions: []
              };
            }
          }
        })
      );
      setProgressData(progressMap);
    } catch (error) {
      console.error("Error fetching progress data:", error);
    } finally {
      setProgressLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      handleFetch();
    }
  }, [accessToken]);

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handlePerPageChange = (e) => {
    setTrainingsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const tableData = filteredData.map(training => {
      const progress = progressData[training.training?.id] || {};
      return [
        training.training?.name || "N/A",
        training.status,
        training.training?.created_by?.phone || "N/A",
        new Date(training.created_at).toLocaleDateString(),
        training.training?.modules?.length || 0,
        `${progress.progress_percentage || 0}%`
      ];
    });
    
    doc.autoTable({
      head: [['Training Name', 'Status', 'Created By', 'Enrolled Date', 'Modules', 'Progress']],
      body: tableData,
    });
    doc.save("my-trainings.pdf");
  };

  const handleDownloadExcel = () => {
    const excelData = filteredData.map(training => {
      const progress = progressData[training.training?.id] || {};
      return {
        'Training Name': training.training?.name || "N/A",
        'Status': training.status,
        'Created By': training.training?.created_by?.phone || "N/A",
        'Enrolled Date': new Date(training.created_at).toLocaleDateString(),
        'Modules': training.training?.modules?.length || 0,
        'Progress': `${progress.progress_percentage || 0}%`,
        'Completed Modules': `${progress.completed_modules || 0}/${progress.total_modules || 0}`
      };
    });
    
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "My Trainings");
    XLSX.writeFile(workbook, "my-trainings.xlsx");
  };

  const filteredData = trainingData.filter((training) => {
    const searchTerms = searchQuery.toLowerCase();
    
    if (statusFilter !== "all" && training.status !== statusFilter) {
      return false;
    }
    
    if (searchTerms === "") return true;
    
    return (
      (training.training?.created_by?.phone || "").toLowerCase().includes(searchTerms) ||
      (training.training?.name || "").toLowerCase().includes(searchTerms) ||
      (training.status || "").toLowerCase().includes(searchTerms) ||
      (training.created_at || "").includes(searchTerms)
    );
  });

  const totalTrainings = trainingData.length;
  const pendingTrainings = trainingData.filter(t => t.status === "pending").length;
  const completedTrainings = trainingData.filter(t => t.status === "completed").length;
  const inProgressTrainings = trainingData.filter(t => t.status === "pending").length;

  const averageProgress = trainingData.length > 0 
  ? trainingData.reduce((sum, training) => {
      const progress = progressData[training.training?.id] || {};
      const percentage = Number(progress.progress_percentage) || 0;
      return sum + percentage;
    }, 0) / trainingData.length
  : 0;

  const indexOfLastTraining = currentPage * trainingsPerPage;
  const indexOfFirstTraining = indexOfLastTraining - trainingsPerPage;
  const currentTrainings = filteredData.slice(
    indexOfFirstTraining,
    indexOfLastTraining
  );
  const totalPages = Math.ceil(filteredData.length / trainingsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      pending: { 
        icon: Clock, 
        text: 'Pending', 
        className: 'bg-yellow-100 text-yellow-800 border-yellow-200' 
      },
      completed: { 
        icon: CheckCircle, 
        text: 'Completed', 
        className: 'bg-green-100 text-green-800 border-green-200' 
      },
      in_progress: { 
        icon: PlayCircle, 
        text: 'Pending', 
        className: 'bg-blue-100 text-blue-800 border-blue-200' 
      },
      rejected: { 
        icon: AlertCircle, 
        text: 'Rejected', 
        className: 'bg-red-100 text-red-800 border-red-200' 
      }
    };

    const config = statusConfig[status] || statusConfig.pending;
    const IconComponent = config.icon;

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${config.className}`}>
        <IconComponent className="w-4 h-4 mr-1" />
        {config.text}
      </span>
    );
  };

  const TrainingCard = ({ training }) => {
    const progress = progressData[training.training?.id] || {
      progress_percentage: 0,
      completed_modules: 0,
      total_modules: training.training?.modules?.length || 0
    };
    
    const progressPercentage = Math.round(progress.progress_percentage || 0);
    
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 hover:shadow-xl transition-all duration-300 group">
        <div className="relative h-48 bg-gradient-to-r from-blue-900 to-blue-950 rounded-t-xl overflow-hidden">
          {training.training?.picture_data ? (
            <img 
              src={`data:image/jpeg;base64,${training.training.picture_data}`}
              alt={training.training?.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <GraduationCap className="w-16 h-16 text-white opacity-80" />
            </div>
          )}
          <div className="absolute top-4 right-4">
            <StatusBadge status={training.status} />
          </div>
          <div className="absolute top-4 left-4">
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg px-3 py-1">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-white" />
                <span className="text-white font-semibold">{progressPercentage}%</span>
              </div>
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-200 transition-colors">
              {training.training?.name || "Untitled Training"}
            </h3>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-3 mb-6">
            {/* <div className="flex items-center text-gray-600">
              <User className="w-4 h-4 mr-2 text-blue-600" />
              <span className="text-sm">
                Instructor: {training.training?.created_by?.phone_number || "N/A"}
              </span>
            </div> */}
            
            <div className="flex items-center text-gray-600">
              <Calendar className="w-4 h-4 mr-2 text-blue-600" />
              <span className="text-sm">
                Enrolled: {new Date(training.created_at).toLocaleDateString()}
              </span>
            </div>
            
            <div className="flex items-center text-gray-600">
              <BookOpen className="w-4 h-4 mr-2 text-blue-600" />
              <span className="text-sm">
                {progress.completed_modules}/{progress.total_modules} Modules Completed
              </span>
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">Learning Progress</span>
              <span className="text-sm font-semibold text-blue-600">
                {progressPercentage}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="h-3 rounded-full transition-all duration-500 bg-gradient-to-r from-blue-600 to-blue-800"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
              <span>Started</span>
              <span>{progressPercentage < 100 ? 'Pending' : 'Completed'}</span>
            </div>
          </div>

          {progressLoading ? (
            <div className="flex items-center justify-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="bg-blue-50 rounded-lg p-3 mb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span className="text-sm font-medium text-blue-800">Module Progress</span>
                </div>
                <span className="text-sm text-blue-600">
                  {progress.completed_modules} of {progress.total_modules}
                </span>
              </div>
            </div>
          )}

          <Link
            to={`/learner/myTrainingDetails/${training.training?.id}`}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white font-semibold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center group shadow-md hover:shadow-lg"
          >
            <Eye className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
            View Training Details
          </Link>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
      <header className="bg-gradient-to-r from-blue-900 to-blue-950 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="bg-white bg-opacity-20 p-3 rounded-xl backdrop-blur-sm">
                <GraduationCap className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">My Learning Dashboard</h1>
                <p className="text-blue-200">Track your training progress and achievements</p>
              </div>
            </div>
            <Link
              to="/learner/training"
              className="bg-white bg-opacity-20 hover:bg-opacity-30 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 flex items-center space-x-2 backdrop-blur-sm border border-white border-opacity-30"
            >
              <Plus className="w-5 h-5" />
              <span>Enroll New Training</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-600">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Total Trainings</p>
                <p className="text-3xl font-bold text-gray-900">{totalTrainings}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-gray-900">{completedTrainings}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{inProgressTrainings}</p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <PlayCircle className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-800">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-500 text-sm font-medium">Avg Progress</p>
                <p className="text-3xl font-bold text-gray-900">{Math.round(averageProgress)}%</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Filter className="w-5 h-5 text-blue-400" />
                </div>
                <select
                  value={statusFilter}
                  onChange={handleStatusFilterChange}
                  className="block w-full text-blue-600 pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">Pending</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <Search className="w-5 h-5 text-blue-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search trainings..."
                  value={searchQuery}
                  onChange={handleSearchChange}
                  className="block w-full text-blue-700 pl-10 pr-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Show:</label>
                <select
                  value={trainingsPerPage}
                  onChange={handlePerPageChange}
                  className="border text-gray-700 border-gray-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value={6}>6</option>
                  <option value={12}>12</option>
                  <option value={24}>24</option>
                </select>
              </div>

              {/* <div className="flex space-x-2">
                <button
                  onClick={handleDownloadPDF}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>PDF</span>
                </button>
                <button
                  onClick={handleDownloadExcel}
                  className="px-4 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Excel</span>
                </button>
              </div> */}
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
          </div>
        ) : (
          <>
            {currentTrainings.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-8">
                {currentTrainings.map((training) => (
                  <TrainingCard key={training.id} training={training} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-lg p-12 text-center">
                <GraduationCap className="w-16 h-16 text-blue-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">
                  {searchQuery || statusFilter !== "all" ? 
                    "No trainings match your criteria" : 
                    "No trainings enrolled yet"}
                </h3>
                <p className="text-gray-500 mb-6">
                  {searchQuery || statusFilter !== "all" ? 
                    "Try adjusting your search or filter settings" : 
                    "Start your learning journey by enrolling in a training"}
                </p>
                {!searchQuery && statusFilter === "all" && (
                  <Link
                    to="/learner/training"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Browse Available Trainings
                  </Link>
                )}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-8">
                <button 
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                    currentPage === 1 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-white text-gray-700 hover:bg-blue-50 shadow border border-blue-200'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </button>
                
                <div className="flex space-x-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, index) => {
                    const page = index + Math.max(1, currentPage - 2);
                    if (page > totalPages) return null;
                    
                    return (
                      <button
                        key={page}
                        onClick={() => paginate(page)}
                        className={`px-4 py-2 rounded-lg transition-colors ${
                          currentPage === page
                            ? "bg-blue-600 text-white shadow-lg"
                            : "bg-white text-gray-700 hover:bg-blue-50 shadow border border-blue-200"
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                </div>
                
                <button 
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
                    currentPage === totalPages 
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                      : 'bg-white text-gray-700 hover:bg-blue-50 shadow border border-blue-200'
                  }`}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            )}

            <div className="text-center mt-4 text-gray-600">
              Showing {indexOfFirstTraining + 1}-{Math.min(indexOfLastTraining, filteredData.length)} of {filteredData.length} trainings
              {progressLoading && (
                <span className="ml-4 text-blue-600">
                  <Activity className="w-4 h-4 inline animate-pulse mr-1" />
                  Loading progress data...
                </span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default CommunityHealthWorkTrainings;