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

function Admin_Manage_Feedbacks() {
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
    // fetchCompletedTrainings();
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
      const res = await axios.get(`${BASE_URL}feedbacks/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFeedbackData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching feedbacks:", err);
      setMessage(err.response?.data.message || "Error fetching feedbacks");
      setMessageType("error");
    }
  };

  // const fetchCompletedTrainings = async () => {
  //   try {
  //     const res = await axios.get(TRAININGS_URL, {
  //       headers: { Authorization: `Bearer ${token}` },
  //     });
  //     setTrainings(
  //       Array.isArray(res.data?.data?.trainings) ? res.data.data.trainings : []
  //     );
  //   } catch (err) {
  //     console.error("Error fetching completed trainings:", err);
  //     setMessage(err.response?.data.message || "Error fetching trainings");
  //     setMessageType("error");
  //   }
  // };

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

// Enhanced PDF download function with professional formatting and analysis
const handleDownloadPDF = () => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  // Calculate filtered stats
  const totalRating = filteredData.reduce((sum, feedback) => sum + feedback.rating, 0);
  const averageRating = filteredData.length > 0 ? (totalRating / filteredData.length).toFixed(1) : 0;
  const ratingDistribution = [0, 0, 0, 0, 0];
  filteredData.forEach(feedback => {
    ratingDistribution[feedback.rating - 1]++;
  });
  
  const highestRated = filteredData.reduce((max, feedback) => 
    feedback.rating > max.rating ? feedback : max, filteredData[0] || {rating: 0});
  const lowestRated = filteredData.reduce((min, feedback) => 
    feedback.rating < min.rating ? feedback : min, filteredData[0] || {rating: 5});

  // Convert logo to base64 and add to PDF
  const addLogoAndHeader = () => {
    // Header background
    doc.setFillColor(41, 98, 179);
    doc.rect(0, 0, pageWidth, 45, 'F');
    
    // Add logo if available
    try {
      const img = new Image();
      img.onload = function() {
        doc.addImage(NCASLogo, 'PNG', 10, 5, 30, 30);
      };
      img.src = NCASLogo;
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
    doc.text('Training Feedback Analysis Report', pageWidth/2, 25, { align: 'center' });
    doc.text('Comprehensive Feedback Evaluation', pageWidth/2, 35, { align: 'center' });
    
    // Contact information
    doc.setFontSize(8);
    doc.text('8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw', pageWidth/2, 42, { align: 'center' });
  };

  addLogoAndHeader();

  // Report metadata
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.text(`Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}`, 14, 55);
  doc.text(`Analysis Period: ${filterConfig.dateRange.start || 'All Time'} - ${filterConfig.dateRange.end || 'Present'}`, 14, 60);
  doc.text(`Total Feedback Records Analyzed: ${filteredData.length} of ${feedbackData.length}`, 14, 65);
  
  // Add filters information if any are applied
  let yPos = 75;
  if (searchQuery || filterConfig.rating.length > 0 || filterConfig.dateRange.start || filterConfig.dateRange.end || filterConfig.training) {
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
    if (filterConfig.rating.length > 0) {
      doc.text(`• Rating Filter: ${filterConfig.rating.join(', ')} star(s)`, 20, yPos);
      yPos += 5;
    }
    if (filterConfig.dateRange.start) {
      doc.text(`• Date Range Start: ${filterConfig.dateRange.start}`, 20, yPos);
      yPos += 5;
    }
    if (filterConfig.dateRange.end) {
      doc.text(`• Date Range End: ${filterConfig.dateRange.end}`, 20, yPos);
      yPos += 5;
    }
    if (filterConfig.training) {
      doc.text(`• Training Filter: Applied`, 20, yPos);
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
  
  // Summary statistics
  const summaryData = [
    ['Total Feedback Responses', filteredData.length.toString()],
    ['Average Rating Score', `${averageRating}/5.0 (${((averageRating/5)*100).toFixed(1)}%)`],
    ['Highest Rating Received', `${highestRated?.rating || 'N/A'}/5 stars`],
    ['Lowest Rating Received', `${lowestRated?.rating || 'N/A'}/5 stars`],
    ['Overall Satisfaction Level', averageRating >= 4 ? 'Excellent' : averageRating >= 3 ? 'Good' : averageRating >= 2 ? 'Fair' : 'Needs Improvement']
  ];

  summaryData.forEach(([label, value]) => {
    doc.text(`• ${label}:`, 14, yPos);
    doc.setFont('helvetica', 'bold');
    doc.text(value, 90, yPos);
    doc.setFont('helvetica', 'normal');
    yPos += 6;
  });
  yPos += 10;

  // Rating Distribution Analysis
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setFillColor(240, 240, 240);
  doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
  doc.text('RATING DISTRIBUTION ANALYSIS', 14, yPos+2);
  yPos += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const ratingLabels = ['1 Star (Poor)', '2 Stars (Below Average)', '3 Stars (Average)', '4 Stars (Good)', '5 Stars (Excellent)'];
  ratingDistribution.forEach((count, index) => {
    const percentage = filteredData.length > 0 ? ((count / filteredData.length) * 100).toFixed(1) : 0;
    doc.text(`• ${ratingLabels[index]}:`, 14, yPos);
    doc.setFont('helvetica', 'bold');
    doc.text(`${count} responses (${percentage}%)`, 90, yPos);
    doc.setFont('helvetica', 'normal');
    yPos += 6;
  });
  yPos += 10;

  // Training Performance Analysis (if available)
  const trainingStats = {};
  filteredData.forEach(feedback => {
    const training = feedback.training?.name || 'Unknown Training';
    if (!trainingStats[training]) {
      trainingStats[training] = { count: 0, totalRating: 0 };
    }
    trainingStats[training].count++;
    trainingStats[training].totalRating += feedback.rating;
  });

  if (Object.keys(trainingStats).length > 1) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setFillColor(240, 240, 240);
    doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
    doc.text('TRAINING PROGRAM ANALYSIS', 14, yPos+2);
    yPos += 15;

    Object.entries(trainingStats)
      .sort((a, b) => (b[1].totalRating / b[1].count) - (a[1].totalRating / a[1].count))
      .forEach(([training, stats]) => {
        const avgRating = (stats.totalRating / stats.count).toFixed(1);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(`${training}:`, 14, yPos);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        yPos += 5;
        doc.text(`  Responses: ${stats.count} | Average Rating: ${avgRating}/5.0`, 20, yPos);
        yPos += 8;
      });
    yPos += 10;
  }

  // Key Insights and Recommendations
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setFillColor(240, 240, 240);
  doc.rect(10, yPos-3, pageWidth-20, 8, 'F');
  doc.text('KEY INSIGHTS & RECOMMENDATIONS', 14, yPos+2);
  yPos += 15;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  
  const satisfactionRate = ((ratingDistribution[3] + ratingDistribution[4]) / filteredData.length * 100).toFixed(1);
  
  doc.text(`• Overall satisfaction rate: ${satisfactionRate}% (4-5 star ratings)`, 14, yPos);
  yPos += 5;
  
  if (averageRating < 3) {
    doc.text('• Critical: Low average rating requires immediate attention to training quality', 14, yPos);
    yPos += 5;
  } else if (averageRating < 4) {
    doc.text('• Review training materials and delivery methods for improvement opportunities', 14, yPos);
    yPos += 5;
  } else {
    doc.text('• Excellent performance: Continue current training methodologies', 14, yPos);
    yPos += 5;
  }
  
  const negativeRatings = ratingDistribution[0] + ratingDistribution[1];
  if (negativeRatings > 0) {
    doc.text(`• Address ${negativeRatings} negative feedback instances for quality improvement`, 14, yPos);
    yPos += 5;
  }
  
  doc.text('• Regular feedback monitoring recommended for continuous improvement', 14, yPos);
  yPos += 15;

  // Detailed Feedback Table
  if (yPos > pageHeight - 60) {
    doc.addPage();
    yPos = 20;
  }

  const tableData = filteredData.map(feedback => [
    `${feedback.rating}/5`,
    feedback.comment?.substring(0, 80) + (feedback.comment?.length > 80 ? '...' : '') || "N/A",
    feedback.training?.name || "N/A",
    feedback.created_at ? new Date(feedback.created_at).toLocaleDateString() : "N/A",
  ]);

  doc.autoTable({
    head: [['Rating', 'Feedback Comment', 'Training Program', 'Date Submitted']],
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
      0: { // Rating column
        halign: 'center',
        cellPadding: 2,
      },
      1: { // Comment column
        cellWidth: 80,
      }
    },
    didParseCell: function (data) {
      // Color code rating cells
      if (data.column.index === 0) {
        const rating = parseInt(data.cell.text[0]);
        if (rating >= 4) {
          data.cell.styles.fillColor = [220, 252, 231];
          data.cell.styles.textColor = [22, 101, 52];
        } else if (rating === 3) {
          data.cell.styles.fillColor = [255, 251, 235];
          data.cell.styles.textColor = [146, 64, 14];
        } else {
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.textColor = [153, 27, 27];
        }
      }
    },
    margin: { top: 20, left: 14, right: 14 },
  });

  // Footer
  const finalY = doc.lastAutoTable.finalY + 20;
  doc.setFontSize(8);
  doc.setTextColor(100, 100, 100);
  doc.text(`Report generated by NCSA Training Feedback System - Page 1`, pageWidth/2, pageHeight - 10, { align: 'center' });
  doc.text(`© ${new Date().getFullYear()} National Cyber Security Authority. All rights reserved.`, pageWidth/2, pageHeight - 5, { align: 'center' });

  // Save the PDF
  const fileName = `NCSA_Feedback_Analysis_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
};

// Enhanced Excel download function with professional formatting and analysis
const handleDownloadExcel = () => {
  // Calculate filtered stats
  const totalRating = filteredData.reduce((sum, feedback) => sum + feedback.rating, 0);
  const averageRating = filteredData.length > 0 ? (totalRating / filteredData.length).toFixed(1) : 0;
  const ratingDistribution = [0, 0, 0, 0, 0];
  filteredData.forEach(feedback => {
    ratingDistribution[feedback.rating - 1]++;
  });

  // Training statistics
  const trainingStats = {};
  filteredData.forEach(feedback => {
    const training = feedback.training?.name || 'Unknown Training';
    if (!trainingStats[training]) {
      trainingStats[training] = { count: 0, totalRating: 0, comments: [] };
    }
    trainingStats[training].count++;
    trainingStats[training].totalRating += feedback.rating;
    if (feedback.comment) {
      trainingStats[training].comments.push(feedback.comment);
    }
  });

  // Create workbook
  const workbook = XLSX.utils.book_new();

  // Executive Summary Sheet
  const summaryData = [
    ['NATIONAL CYBER SECURITY AUTHORITY'],
    ['Training Feedback Analysis Report - Comprehensive Feedback Evaluation'],
    [''],
    ['Report Generated:', new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString()],
    ['Analysis Period:', `${filterConfig.dateRange.start || 'All Time'} - ${filterConfig.dateRange.end || 'Present'}`],
    [''],
    ['EXECUTIVE SUMMARY'],
    ['Total Feedback Responses:', filteredData.length],
    ['Average Rating Score:', `${averageRating}/5.0 (${((averageRating/5)*100).toFixed(1)}%)`],
    ['Overall Satisfaction Level:', averageRating >= 4 ? 'Excellent' : averageRating >= 3 ? 'Good' : averageRating >= 2 ? 'Fair' : 'Needs Improvement'],
    [''],
    ['RATING DISTRIBUTION'],
    ['5 Stars (Excellent):', `${ratingDistribution[4]} (${((ratingDistribution[4]/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['4 Stars (Good):', `${ratingDistribution[3]} (${((ratingDistribution[3]/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['3 Stars (Average):', `${ratingDistribution[2]} (${((ratingDistribution[2]/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['2 Stars (Below Average):', `${ratingDistribution[1]} (${((ratingDistribution[1]/filteredData.length)*100 || 0).toFixed(1)}%)`],
    ['1 Star (Poor):', `${ratingDistribution[0]} (${((ratingDistribution[0]/filteredData.length)*100 || 0).toFixed(1)}%)`],
    [''],
    ['APPLIED FILTERS'],
  ];

  // Add filter information
  if (searchQuery) summaryData.push(['Search Query:', searchQuery]);
  if (filterConfig.rating.length > 0) summaryData.push(['Rating Filter:', filterConfig.rating.join(', ') + ' star(s)']);
  if (filterConfig.dateRange.start) summaryData.push(['Date Range Start:', filterConfig.dateRange.start]);
  if (filterConfig.dateRange.end) summaryData.push(['Date Range End:', filterConfig.dateRange.end]);
  if (filterConfig.training) summaryData.push(['Training Filter:', 'Applied']);

  const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'Executive Summary');

  // Detailed Feedback Sheet
  const detailedData = filteredData.map(feedback => ({
    'Rating': `${feedback.rating}/5`,
    'Feedback Comment': feedback.comment || "N/A",
    'Training Program': feedback.training?.name || "N/A",
    'Training Description': feedback.training?.description || "N/A",
    'Date Submitted': feedback.created_at ? new Date(feedback.created_at).toLocaleDateString() : "N/A",
    'Timestamp': feedback.created_at ? new Date(feedback.created_at).toISOString() : "N/A",
    'Feedback ID': feedback.id || "N/A"
  }));

  const detailedSheet = XLSX.utils.json_to_sheet(detailedData);
  XLSX.utils.book_append_sheet(workbook, detailedSheet, 'Detailed Feedback');

  // Training Analysis Sheet
  const trainingAnalysisData = Object.entries(trainingStats).map(([training, stats]) => ({
    'Training Program': training,
    'Total Feedback Count': stats.count,
    'Average Rating': (stats.totalRating / stats.count).toFixed(1),
    'Rating Score': `${(stats.totalRating / stats.count).toFixed(1)}/5.0`,
    'Satisfaction Percentage': `${((stats.totalRating / (stats.count * 5)) * 100).toFixed(1)}%`,
    'Performance Level': (stats.totalRating / stats.count) >= 4 ? 'Excellent' : 
                       (stats.totalRating / stats.count) >= 3 ? 'Good' : 
                       (stats.totalRating / stats.count) >= 2 ? 'Fair' : 'Needs Improvement'
  }));

  const trainingSheet = XLSX.utils.json_to_sheet(trainingAnalysisData);
  XLSX.utils.book_append_sheet(workbook, trainingSheet, 'Training Analysis');

  // Rating Distribution Sheet
  const distributionData = [
    { 'Rating': '5 Stars (Excellent)', 'Count': ratingDistribution[4], 'Percentage': `${((ratingDistribution[4]/filteredData.length)*100 || 0).toFixed(1)}%` },
    { 'Rating': '4 Stars (Good)', 'Count': ratingDistribution[3], 'Percentage': `${((ratingDistribution[3]/filteredData.length)*100 || 0).toFixed(1)}%` },
    { 'Rating': '3 Stars (Average)', 'Count': ratingDistribution[2], 'Percentage': `${((ratingDistribution[2]/filteredData.length)*100 || 0).toFixed(1)}%` },
    { 'Rating': '2 Stars (Below Average)', 'Count': ratingDistribution[1], 'Percentage': `${((ratingDistribution[1]/filteredData.length)*100 || 0).toFixed(1)}%` },
    { 'Rating': '1 Star (Poor)', 'Count': ratingDistribution[0], 'Percentage': `${((ratingDistribution[0]/filteredData.length)*100 || 0).toFixed(1)}%` }
  ];

  const distributionSheet = XLSX.utils.json_to_sheet(distributionData);
  XLSX.utils.book_append_sheet(workbook, distributionSheet, 'Rating Distribution');

  // Save the Excel file
  const fileName = `NCSA_Feedback_Analysis_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
};

// Enhanced CSV download function with comprehensive data
const handleDownloadCSV = () => {
  const csvData = filteredData.map(feedback => ({
    'Feedback ID': feedback.id,
    'Rating': feedback.rating,
    'Rating Label': feedback.rating === 5 ? 'Excellent' : 
                   feedback.rating === 4 ? 'Good' : 
                   feedback.rating === 3 ? 'Average' : 
                   feedback.rating === 2 ? 'Below Average' : 'Poor',
    'Comment': feedback.comment || '',
    'Training Program': feedback.training?.name || 'N/A',
    'Training Description': feedback.training?.description || 'N/A',
    'Submitted Date': feedback.created_at ? new Date(feedback.created_at).toLocaleDateString() : 'N/A',
    'Submitted Time': feedback.created_at ? new Date(feedback.created_at).toLocaleTimeString() : 'N/A',
    'ISO Timestamp': feedback.created_at || 'N/A'
  }));

  // Add summary statistics at the top
  const totalRating = filteredData.reduce((sum, feedback) => sum + feedback.rating, 0);
  const averageRating = filteredData.length > 0 ? (totalRating / filteredData.length).toFixed(1) : 0;
  
  const csvHeaders = Object.keys(csvData[0] || {}).join(',');
  const csvRows = csvData.map(row => Object.values(row).map(value => 
    typeof value === 'string' && value.includes(',') ? `"${value}"` : value
  ).join(','));
  
  const summaryStats = [
    'NCSA Training Feedback Analysis Report',
    `Generated on: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
    `Total Feedback Records: ${filteredData.length}`,
    `Average Rating: ${averageRating}/5.0`,
    '',
    csvHeaders,
    ...csvRows
  ];
  
  const csvContent = "data:text/csv;charset=utf-8," + summaryStats.join("\n");
  
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", `NCSA_Feedback_Analysis_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// Updated handleDownload object
const handleDownload = {
  PDF: handleDownloadPDF,
  Excel: handleDownloadExcel,
  CSV: handleDownloadCSV,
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
          {/* <div>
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
          </div> */}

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
          {/* {renderModal()} */}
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



export default Admin_Manage_Feedbacks;
