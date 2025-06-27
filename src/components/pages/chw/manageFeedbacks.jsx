/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEdit,
  faTrash,
  faDownload,
  faSearch,
  faComment,
  faChartPie,
  faPlus,
  faStar,
  faEye,
  faFilter,
  faSort,
  faSortUp,
  faSortDown,
  faCalendarAlt,
  faUser,
  faBook,
  faGraduationCap,
} from "@fortawesome/free-solid-svg-icons";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import NCASLogo from "../../../assets/pictures/Logo.png";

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
        <div className="p-4 text-orange-100 bg-orange-900 rounded-lg">
          <h3 className="font-semibold">Something went wrong</h3>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Learner_Manage_Feedbacks() {
  const [feedbackData, setFeedbackData] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [feedbacksPerPage, setFeedbacksPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentFeedback, setCurrentFeedback] = useState(null);
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false);
  const [commentToView, setCommentToView] = useState("");
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const navigate = useNavigate();

  // New states for enhanced filtering and sorting
  const [sortConfig, setSortConfig] = useState({ key: null, direction: null });
  const [filterConfig, setFilterConfig] = useState({
    rating: [],
    dateRange: { start: "", end: "" },
    training: "",
  });
  const [activeFilters, setActiveFilters] = useState(0);
  const [summaryStats, setSummaryStats] = useState({
    averageRating: 0,
    totalFeedbacks: 0,
    highestRated: null,
    lowestRated: null,
  });

  const COLORS = ["#FF6B6B", "#4ECDC4", "#FFD166", "#F9F871", "#A58FE3"];
  const BASE_URL = "http://127.0.0.1:8000/feedback/";
  const TRAININGS_URL = "http://127.0.0.1:8000/training/completed-trainings/";
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData
      ? JSON.parse(storedUserData).access_token
      : null;
    if (!accessToken) {
      navigate("/login");
      return;
    }
    handleFetch();
    fetchCompletedTrainings();
  }, [navigate]);

  useEffect(() => {
    if (feedbackData.length > 0) {
      calculateSummaryStats();
    }
  }, [feedbackData]);

  const calculateSummaryStats = () => {
    const totalRating = feedbackData.reduce(
      (sum, feedback) => sum + feedback.rating,
      0
    );
    const average = totalRating / feedbackData.length;

    let highest = feedbackData[0];
    let lowest = feedbackData[0];

    feedbackData.forEach((feedback) => {
      if (feedback.rating > highest.rating) highest = feedback;
      if (feedback.rating < lowest.rating) lowest = feedback;
    });

    setSummaryStats({
      averageRating: average.toFixed(1),
      totalFeedbacks: feedbackData.length,
      highestRated: highest,
      lowestRated: lowest,
    });
  };

  const handleFetch = async () => {
    try {
      const res = await axios.get(`${BASE_URL}my-feedbacks/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeedbackData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching feedbacks:", err);
      setMessage(err.response?.data.message || "Error fetching feedbacks");
      setMessageType("error");
    }
  };

  const fetchCompletedTrainings = async () => {
    try {
      const res = await axios.get(TRAININGS_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTrainings(
        Array.isArray(res.data?.data?.trainings) ? res.data.data.trainings : []
      );
    } catch (err) {
      console.error("Error fetching completed trainings:", err);
      setMessage(err.response?.data.message || "Error fetching trainings");
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this feedback?"))
      return;
    try {
      await axios.delete(`${BASE_URL}delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await handleFetch();
      setMessage("Feedback deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "Error deleting feedback");
      setMessageType("error");
    }
  };

  const handleDownload = {
    PDF: () => {
      const doc = new jsPDF();
      doc.autoTable({ html: "#feedback-table" });
      doc.save("feedbacks.pdf");
    },
    Excel: () => {
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(feedbackData),
        "Feedbacks"
      );
      XLSX.writeFile(workbook, "feedbacks.xlsx");
    },
    CSV: () => {
      const csvContent =
        "data:text/csv;charset=utf-8," +
        Object.keys(feedbackData[0]).join(",") +
        "\n" +
        feedbackData.map((row) => Object.values(row).join(",")).join("\n");
      const link = document.createElement("a");
      link.setAttribute("href", encodeURI(csvContent));
      link.setAttribute("download", "feedbacks.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    },
  };

  const handleAddUpdateFeedback = async (e) => {
    e.preventDefault();
    try {
      const feedbackData = {
        rating: parseInt(e.target.rating.value),
        comment: e.target.comment.value,
        training: e.target.training.value,
      };

      if (!e.target.training.value) {
        setMessage("Please select a training");
        setMessageType("error");
        return;
      }

      if (currentFeedback) {
        // Update existing feedback
        await axios.put(
          `${BASE_URL}update/${currentFeedback.id}/`,
          feedbackData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );
        setMessage("Feedback updated successfully");
      } else {
        // Create new feedback
        await axios.post(`${BASE_URL}create/`, feedbackData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });
        setMessage("Feedback created successfully");
      }

      handleFetch();
      setIsModalOpen(false);
      setCurrentFeedback(null);
      setMessageType("success");
    } catch (err) {
      setMessage(err.response?.data.error || "Error submitting feedback");
      setMessageType("error");
    }
  };

  const openModal = (feedback = null) => {
    setCurrentFeedback(feedback);
    setIsModalOpen(true);
  };

  const openCommentModal = (comment) => {
    setCommentToView(comment);
    setIsCommentModalOpen(true);
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 0; i < 5; i++) {
      stars.push(
        <FontAwesomeIcon
          key={i}
          icon={faStar}
          className={i < rating ? "text-yellow-400" : "text-gray-500"}
          title={`${i + 1} stars`}
        />
      );
    }
    return <div className="flex space-x-1">{stars}</div>;
  };

  // Sorting functions
  const requestSort = (key) => {
    let direction = "ascending";
    if (sortConfig.key === key && sortConfig.direction === "ascending") {
      direction = "descending";
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (column) => {
    if (sortConfig.key !== column) {
      return <FontAwesomeIcon icon={faSort} className="ml-1 text-gray-500" />;
    }
    return sortConfig.direction === "ascending" ? (
      <FontAwesomeIcon icon={faSortUp} className="ml-1 text-orange-400" />
    ) : (
      <FontAwesomeIcon icon={faSortDown} className="ml-1 text-orange-400" />
    );
  };

  // Filtering functions
  const handleFilterChange = (field, value) => {
    setFilterConfig((prev) => {
      const newConfig = { ...prev };

      if (field === "rating") {
        if (newConfig.rating.includes(value)) {
          newConfig.rating = newConfig.rating.filter((r) => r !== value);
        } else {
          newConfig.rating = [...newConfig.rating, value];
        }
      } else if (field === "dateRange") {
        newConfig.dateRange = { ...newConfig.dateRange, ...value };
      } else {
        newConfig[field] = value;
      }

      // Calculate active filters
      let activeCount = 0;
      if (newConfig.rating.length > 0) activeCount++;
      if (newConfig.dateRange.start || newConfig.dateRange.end) activeCount++;
      if (newConfig.training) activeCount++;

      setActiveFilters(activeCount);
      return newConfig;
    });
  };

  const resetFilters = () => {
    setFilterConfig({
      rating: [],
      dateRange: { start: "", end: "" },
      training: "",
    });
    setActiveFilters(0);
  };

  // Apply filters and sorting
  const applyFiltersAndSort = (data) => {
    let filteredData = data.filter((feedback) =>
      [
        feedback.comment,
        feedback.rating?.toString(),
        feedback.created_by?.phone_number,
        feedback.created_by?.email,
        feedback.training?.name,
      ].some((field) =>
        field?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    );

    // Apply specific filters
    if (filterConfig.rating.length > 0) {
      filteredData = filteredData.filter((feedback) =>
        filterConfig.rating.includes(feedback.rating)
      );
    }

    if (filterConfig.dateRange.start) {
      const startDate = new Date(filterConfig.dateRange.start);
      filteredData = filteredData.filter(
        (feedback) => new Date(feedback.created_at) >= startDate
      );
    }

    if (filterConfig.dateRange.end) {
      const endDate = new Date(filterConfig.dateRange.end);
      endDate.setHours(23, 59, 59);
      filteredData = filteredData.filter(
        (feedback) => new Date(feedback.created_at) <= endDate
      );
    }

    if (filterConfig.training) {
      filteredData = filteredData.filter(
        (feedback) =>
          feedback.training &&
          feedback.training.id === parseInt(filterConfig.training)
      );
    }

    // Apply sorting
    if (sortConfig.key) {
      filteredData.sort((a, b) => {
        let aValue, bValue;

        if (sortConfig.key === "user") {
          aValue = a.created_by ? a.created_by.phone_number : "";
          bValue = b.created_by ? b.created_by.phone_number : "";
        } else if (sortConfig.key === "training") {
          aValue = a.training ? a.training.name : "";
          bValue = b.training ? b.training.name : "";
        } else {
          aValue = a[sortConfig.key];
          bValue = b[sortConfig.key];
        }

        if (sortConfig.direction === "ascending") {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    return filteredData;
  };

  const filteredData = applyFiltersAndSort(feedbackData);
  const totalPages = Math.ceil(filteredData.length / feedbacksPerPage);

  const currentFeedbacks = filteredData.slice(
    (currentPage - 1) * feedbacksPerPage,
    currentPage * feedbacksPerPage
  );

  const renderCharts = () => {
    if (!feedbackData.length) return null;

    // Prepare data for charts
    const ratingDistribution = [0, 0, 0, 0, 0];
    feedbackData.forEach((feedback) => {
      ratingDistribution[feedback.rating - 1]++;
    });

    const chartData = [
      { name: "1 Star", value: ratingDistribution[0], color: COLORS[0] },
      { name: "2 Stars", value: ratingDistribution[1], color: COLORS[1] },
      { name: "3 Stars", value: ratingDistribution[2], color: COLORS[2] },
      { name: "4 Stars", value: ratingDistribution[3], color: COLORS[3] },
      { name: "5 Stars", value: ratingDistribution[4], color: COLORS[4] },
    ];

    return (
      <div className="w-full lg:w-1/3 space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-900 p-4 rounded-lg shadow-lg border border-gray-800">
            <h3 className="text-xs uppercase font-semibold text-gray-500 mb-1">
              Average Rating
            </h3>
            <div className="flex items-center">
              <span className="text-2xl font-bold text-orange-400">
                {summaryStats.averageRating}
              </span>
              <div className="ml-2">
                {renderStars(Math.round(summaryStats.averageRating))}
              </div>
            </div>
          </div>

          <div className="bg-gray-900 p-4 rounded-lg shadow-lg border border-gray-800">
            <h3 className="text-xs uppercase font-semibold text-gray-500 mb-1">
              Total Feedbacks
            </h3>
            <span className="text-2xl font-bold text-orange-400">
              {summaryStats.totalFeedbacks}
            </span>
          </div>
        </div>

        {/* Rating Distribution Pie Chart */}
        <div className="bg-gray-900 p-4 rounded-lg shadow-lg border border-gray-800">
          <h3 className="text-xs uppercase font-semibold text-gray-500 mb-2">
            Rating Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Rating Over Time Line Chart */}
        <div className="bg-gray-900 p-4 rounded-lg shadow-lg border border-gray-800">
          <h3 className="text-xs uppercase font-semibold text-gray-500 mb-2">
            Rating Over Time
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={feedbackData
                  .sort(
                    (a, b) => new Date(a.created_at) - new Date(b.created_at)
                  )
                  .map((feedback) => ({
                    date: new Date(feedback.created_at).toLocaleDateString(),
                    rating: feedback.rating,
                  }))}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="date" stroke="#9CA3AF" />
                <YAxis domain={[0, 5]} stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    borderColor: "#374151",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="rating"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  name="Rating"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  const renderFilterPanel = () => {
    return (
      <div
        className={`bg-gray-800 p-4 rounded-lg shadow-lg border border-gray-700 mb-4 ${
          isFilterPanelOpen ? "block" : "hidden"
        }`}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Rating filters */}
          <div>
            <h4 className="text-gray-300 font-semibold mb-2 flex items-center">
              <FontAwesomeIcon icon={faStar} className="mr-2 text-yellow-400" />
              Rating
            </h4>
            <div className="flex flex-wrap gap-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <button
                  key={rating}
                  onClick={() => handleFilterChange("rating", rating)}
                  className={`px-3 py-1 rounded-full flex items-center ${
                    filterConfig.rating.includes(rating)
                      ? "bg-orange-600 text-white"
                      : "bg-gray-700 text-gray-300"
                  }`}
                >
                  {rating}{" "}
                  <FontAwesomeIcon
                    icon={faStar}
                    className="ml-1 text-yellow-400"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Date range */}
          <div>
            <h4 className="text-gray-300 font-semibold mb-2 flex items-center">
              <FontAwesomeIcon
                icon={faCalendarAlt}
                className="mr-2 text-blue-400"
              />
              Date Range
            </h4>
            <div className="space-y-2">
              <div>
                <label className="text-xs text-gray-400 block mb-1">From</label>
                <input
                  type="date"
                  value={filterConfig.dateRange.start}
                  onChange={(e) =>
                    handleFilterChange("dateRange", { start: e.target.value })
                  }
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-gray-300 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-gray-400 block mb-1">To</label>
                <input
                  type="date"
                  value={filterConfig.dateRange.end}
                  onChange={(e) =>
                    handleFilterChange("dateRange", { end: e.target.value })
                  }
                  className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-gray-300 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Training filter */}
          <div>
            <h4 className="text-gray-300 font-semibold mb-2 flex items-center">
              <FontAwesomeIcon icon={faBook} className="mr-2 text-green-400" />
              Training
            </h4>
            <select
              value={filterConfig.training}
              onChange={(e) => handleFilterChange("training", e.target.value)}
              className="w-full p-2 bg-gray-700 border border-gray-600 rounded text-gray-300"
            >
              <option value="">All Trainings</option>
              {trainings.map((training) => (
                <option key={training.id} value={training.id}>
                  {training.name}
                </option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="flex items-end">
            <button
              onClick={resetFilters}
              className="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 transition w-full"
            >
              Reset
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderModal = () => {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center ${
          isModalOpen ? "visible" : "invisible"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black opacity-50 ${
            isModalOpen ? "block" : "hidden"
          }`}
          onClick={() => setIsModalOpen(false)}
        ></div>
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 z-50 w-96 border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-orange-500">
            {currentFeedback ? "Edit Feedback" : "Add New Feedback"}
          </h2>
          <form onSubmit={handleAddUpdateFeedback}>
            <div className="space-y-4">
              <div>
                <label className="block text-gray-300 mb-2">Rating (1-5)</label>
                <div className="flex items-center space-x-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <FontAwesomeIcon
                      key={star}
                      icon={faStar}
                      className={
                        star <= (currentFeedback?.rating || 5)
                          ? "text-yellow-400 text-xl"
                          : "text-gray-500 text-xl"
                      }
                    />
                  ))}
                </div>
                <select
                  name="rating"
                  defaultValue={currentFeedback?.rating || 5}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <option key={star} value={star}>
                      {star} {star === 1 ? "star" : "stars"}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Training</label>
                <select
                  name="training"
                  defaultValue={currentFeedback?.training?.id || ""}
                  required
                  className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                >
                  <option value="">Select Training</option>
                  {trainings.map((training) => (
                    <option key={training.id} value={training.id}>
                      {training.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-300 mb-2">Comments</label>
                <textarea
                  name="comment"
                  defaultValue={currentFeedback?.comment || ""}
                  required
                  rows={4}
                  className="w-full p-2 bg-gray-800 border border-gray-700 rounded text-gray-300"
                  placeholder="Enter your feedback comments..."
                ></textarea>
              </div>

              <div className="flex justify-end space-x-2 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
                >
                  {currentFeedback ? "Update" : "Add"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const renderCommentModal = () => {
    return (
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center ${
          isCommentModalOpen ? "visible" : "invisible"
        }`}
      >
        <div
          className={`fixed inset-0 bg-black opacity-50 ${
            isCommentModalOpen ? "block" : "hidden"
          }`}
          onClick={() => setIsCommentModalOpen(false)}
        ></div>
        <div className="bg-gray-900 rounded-lg shadow-xl p-6 z-50 w-full max-w-lg border border-gray-800">
          <h2 className="text-xl font-bold mb-4 text-orange-500 flex items-center">
            <FontAwesomeIcon icon={faComment} className="mr-2" />
            Feedback Comment
          </h2>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 max-h-96 overflow-y-auto">
            <p className="text-gray-300 whitespace-pre-wrap">{commentToView}</p>
          </div>
          <div className="flex justify-end mt-6">
            <button
              onClick={() => setIsCommentModalOpen(false)}
              className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const tableHeaders = [
    { key: "rating", label: "Rating", sortable: true },
    { key: "comment", label: "Comment", sortable: true },
    { key: "training", label: "Training", sortable: true },
    { key: "created_at", label: "Date", sortable: true },
    { key: "actions", label: "Actions", sortable: false },
  ];

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
        {/* Header */}
        <header className="bg-blue-900 py-4 px-6 shadow-md">
          <div className="max-w-7xl mx-auto flex justify-between items-center">
            <div className="flex items-center">
              <img src={NCASLogo} alt="NCAS Logo" className="h-12 mr-4" />
              <h1 className="text-white text-2xl font-bold">
                Training Feedback System
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/learner"
                className="text-white hover:text-blue-200 transition"
              >
                Back to Dashboard
              </Link>
            </div>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8">
          {message && (
            <div
              className={`p-4 mb-6 rounded-lg ${
                messageType === "success"
                  ? "bg-green-800 text-green-100"
                  : "bg-orange-800 text-orange-100"
              }`}
            >
              {message}
            </div>
          )}

          <div className="flex flex-col lg:flex-row space-y-6 lg:space-y-0 lg:space-x-6">
            <div className="w-full lg:w-2/3 space-y-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-white">
                  <FontAwesomeIcon
                    icon={faComment}
                    className="mr-3 text-blue-300"
                  />
                  My Feedbacks
                </h1>

                <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-2">
                  <div className="relative">
                    <button
                      onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
                      className="flex items-center px-4 py-2 bg-blue-800 rounded-lg hover:bg-blue-700 transition border border-blue-600"
                    >
                      <FontAwesomeIcon icon={faFilter} className="mr-2" />
                      Filters
                      {activeFilters > 0 && (
                        <span className="ml-2 px-2 py-0.5 bg-orange-500 text-white text-xs rounded-full">
                          {activeFilters}
                        </span>
                      )}
                    </button>
                  </div>

                  <div className="relative">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search feedbacks..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-4 py-2 bg-blue-900 rounded-lg pr-10 border border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full text-white placeholder-blue-300"
                      />
                      <FontAwesomeIcon
                        icon={faSearch}
                        className="absolute right-3 top-3 text-blue-300"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <button
                      onClick={() =>
                        setDownloadMenuVisible(!downloadMenuVisible)
                      }
                      className="flex items-center px-4 py-2 bg-blue-800 rounded-lg hover:bg-blue-700 transition border border-blue-600"
                    >
                      <FontAwesomeIcon icon={faDownload} className="mr-2" />
                      Export
                    </button>
                    {downloadMenuVisible && (
                      <div className="absolute right-0 mt-2 w-48 bg-blue-900 rounded-md shadow-lg z-10 border border-blue-700">
                        <div className="py-1">
                          {Object.entries(handleDownload).map(
                            ([format, handler]) => (
                              <button
                                key={format}
                                onClick={() => {
                                  handler();
                                  setDownloadMenuVisible(false);
                                }}
                                className="block w-full text-left px-4 py-2 text-blue-200 hover:bg-blue-800"
                              >
                                Export as {format}
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => openModal()}
                    className="flex items-center px-4 py-2 bg-orange-600 rounded-lg hover:bg-orange-700 transition border border-orange-500"
                  >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Add Feedback
                  </button>
                </div>
              </div>

              {/* Filter Panel */}
              {renderFilterPanel()}

              <div className="bg-blue-900 rounded-xl shadow-lg border border-blue-700 overflow-hidden">
                <div className="overflow-x-auto">
                  <table id="feedback-table" className="w-full text-left">
                    <thead className="bg-blue-800 text-blue-200 text-sm uppercase">
                      <tr>
                        {tableHeaders.map((header) => (
                          <th
                            key={header.key}
                            className="p-4 cursor-pointer hover:bg-blue-700 transition"
                            onClick={() =>
                              header.sortable && requestSort(header.key)
                            }
                          >
                            <div className="flex items-center">
                              {header.label}
                              {header.sortable && getSortIcon(header.key)}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="text-blue-100">
                      {currentFeedbacks.length > 0 ? (
                        currentFeedbacks.map((feedback) => (
                          <tr
                            key={feedback.id}
                            className="border-t border-blue-800 hover:bg-blue-800 transition"
                          >
                            <td className="p-4">
                              {renderStars(feedback.rating)}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center">
                                <div className="max-w-xs truncate">
                                  {feedback.comment.substring(0, 50)}
                                  {feedback.comment.length > 50 ? "..." : ""}
                                </div>
                                {feedback.comment.length > 50 && (
                                  <button
                                    onClick={() =>
                                      openCommentModal(feedback.comment)
                                    }
                                    className="ml-2 text-orange-400 hover:text-orange-300"
                                  >
                                    <FontAwesomeIcon icon={faEye} />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="p-4">
                              {feedback.training ? (
                                <div className="flex flex-col">
                                  <span className="font-medium text-white">
                                    {feedback.training.name}
                                  </span>
                                  {feedback.training.description && (
                                    <span className="text-xs text-blue-300">
                                      {feedback.training.description.substring(
                                        0,
                                        30
                                      )}
                                      ...
                                    </span>
                                  )}
                                </div>
                              ) : (
                                "N/A"
                              )}
                            </td>
                            <td className="p-4">
                              {new Date(
                                feedback.created_at
                              ).toLocaleDateString()}
                            </td>
                            <td className="p-4">
                              <div className="flex space-x-3">
                                <button
                                  onClick={() => openModal(feedback)}
                                  className="text-blue-300 hover:text-blue-100 transition"
                                  title="Edit feedback"
                                >
                                  <FontAwesomeIcon icon={faEdit} />
                                </button>
                                <button
                                  onClick={() => handleDelete(feedback.id)}
                                  className="text-orange-400 hover:text-orange-300 transition"
                                  title="Delete feedback"
                                >
                                  <FontAwesomeIcon icon={faTrash} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={tableHeaders.length}
                            className="p-4 text-center text-blue-300"
                          >
                            No feedbacks found
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="bg-blue-800 py-3 px-4 border-t border-blue-700 flex flex-col md:flex-row justify-between items-center">
                  <div className="text-blue-300 mb-2 md:mb-0 text-sm">
                    Showing{" "}
                    {filteredData.length > 0
                      ? (currentPage - 1) * feedbacksPerPage + 1
                      : 0}{" "}
                    to{" "}
                    {Math.min(
                      currentPage * feedbacksPerPage,
                      filteredData.length
                    )}{" "}
                    of {filteredData.length} entries
                  </div>

                  <div className="flex items-center space-x-2">
                    <select
                      value={feedbacksPerPage}
                      onChange={(e) => {
                        setFeedbacksPerPage(Number(e.target.value));
                        setCurrentPage(1);
                      }}
                      className="bg-blue-900 border border-blue-700 text-blue-200 px-3 py-1 rounded text-sm"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <button
                      onClick={() => paginate(1)}
                      disabled={currentPage === 1}
                      className="px-3 py-1 bg-blue-900 rounded disabled:opacity-50 text-blue-200 border border-blue-700"
                    >
                      &laquo;
                    </button>
                    <button
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="px-3 py-1 bg-blue-900 rounded disabled:opacity-50 text-blue-200 border border-blue-700"
                    >
                      &lsaquo;
                    </button>

                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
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
                          key={pageNum}
                          onClick={() => paginate(pageNum)}
                          className={`px-3 py-1 rounded border ${
                            currentPage === pageNum
                              ? "bg-orange-600 text-white border-orange-500"
                              : "bg-blue-900 border-blue-700 text-blue-200"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 bg-blue-900 rounded disabled:opacity-50 text-blue-200 border border-blue-700"
                    >
                      &rsaquo;
                    </button>
                    <button
                      onClick={() => paginate(totalPages)}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1 bg-blue-900 rounded disabled:opacity-50 text-blue-200 border border-blue-700"
                    >
                      &raquo;
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            {renderCharts()}
          </div>

          {/* Modals */}
          {renderModal()}
          {renderCommentModal()}
        </div>

        {/* Footer */}
        <footer className="bg-blue-900 py-6 px-6 text-white">
          <div className="max-w-7xl mx-auto text-center">
            <p className="text-blue-200 text-sm">
              © {new Date().getFullYear()} National Cyber Security Authority.
              All rights reserved.
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}

export default Learner_Manage_Feedbacks;
