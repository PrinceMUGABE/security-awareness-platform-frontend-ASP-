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
  faEdit, faTrash, faDownload, faSearch, faBook, faChartPie, 
  faPlus, faFilter, faCalendarAlt, faFileAlt, faUsers,
  faUserShield, faUserGraduate, faSortAmountDown, faSortAmountUp, faEnvelope
} from "@fortawesome/free-solid-svg-icons";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import logo from "../../../assets/pictures/Logo.png";

// NCSA Color Scheme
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

const TrainingCard = ({ training, index, currentPage, trainingsPerPage, onEdit, onDelete }) => {
  return (
    <div className="bg-white bg-opacity-5 rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 transform hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-4">
        <div className="text-white font-bold text-lg">
          #{(currentPage - 1) * trainingsPerPage + index + 1}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(training.id)}
            className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
            title="Edit"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
          <button
            onClick={() => onDelete(training.id)}
            className="text-red-300 hover:text-red-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
            title="Delete"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center text-gray-200">
          <FontAwesomeIcon icon={faBook} className="mr-3 text-blue-300" />
          <span className="text-sm font-medium">{training.name}</span>
        </div>
        
        <div className="flex items-center text-gray-200">
          <FontAwesomeIcon icon={faUsers} className="mr-3 text-green-300" />
          <span className="text-sm">{training.modules?.length || 0} Modules</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="px-3 py-2 rounded-full text-xs font-medium bg-blue-600 text-white">
            <FontAwesomeIcon icon={faFileAlt} className="mr-2" />
            {training.created_by?.phone_number || 'System'}
          </span>
        </div>
        
        <div className="flex items-center text-gray-300 text-xs">
          <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
          <span>{new Date(training.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

function ManageTrainings() {
  const [trainingData, setTrainingData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [trainingsPerPage, setTrainingsPerPage] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    dateFrom: '',
    dateTo: '',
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
      const res = await axios.get("http://127.0.0.1:8000/training/trainings/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Retrieved trainings: ', res.data);
      setTrainingData(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching trainings:", err);
      setMessage("Failed to load trainings. Please try again.");
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this training?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/training/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage("Training deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "An error occurred");
      setMessageType("error");
    }
  };

// Helper function to convert image to base64 (handles CORS and loading issues)
const getImageBase64 = (imageSrc) => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const dataURL = canvas.toDataURL('image/png');
        resolve(dataURL);
      } catch (error) {
        console.error('Error converting image to base64:', error);
        resolve(null);
      }
    };
    
    img.onerror = (error) => {
      console.error('Error loading image:', error);
      resolve(null);
    };
    
    // Handle local imports by creating a blob URL if needed
    if (imageSrc && typeof imageSrc === 'string') {
      img.src = imageSrc;
    } else {
      resolve(null);
    }
  });
};

// Enhanced download functions with professional formatting and analysis
const handleDownload = {
  PDF: async () => {
    try {
      const doc = new jsPDF();
      
      // Add logo with better error handling
      try {
        const logoBase64 = await getImageBase64(logo);
        if (logoBase64) {
          doc.addImage(logoBase64, 'PNG', 15, 15, 25, 25);
        } else {
          // Add a text placeholder if logo fails
          doc.setFontSize(8);
          doc.setTextColor(100, 100, 100);
          doc.text('NCSA', 15, 35);
        }
      } catch (error) {
        console.log('Logo could not be loaded, continuing without logo:', error);
      }
      
      // Header with NCSA branding
      doc.setFillColor(0, 51, 102); // NCSA primary color
      doc.rect(0, 0, 210, 50, 'F');
      
      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(20);
      doc.setFont(undefined, 'bold');
      doc.text('NATIONAL CYBER SECURITY AUTHORITY', 50, 25);
      doc.setFontSize(16);
      doc.text('Training Management Report', 50, 35);
      
      // Report metadata
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const currentDate = new Date().toLocaleDateString();
      const currentTime = new Date().toLocaleTimeString();
      doc.text(`Generated on: ${currentDate} at ${currentTime}`, 15, 60);
      doc.text(`Total Records: ${filteredSortedData.length}`, 15, 67);
      doc.text(`Filter Applied: ${searchQuery ? `Search: "${searchQuery}"` : 'None'}`, 15, 74);
      
      // Executive Summary
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text('EXECUTIVE SUMMARY', 15, 90);
      
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      const summaryY = 100;
      doc.text(`• Total Trainings: ${summaryMetrics.total}`, 15, summaryY);
      doc.text(`• Total Modules: ${summaryMetrics.totalModules}`, 15, summaryY + 7);
      doc.text(`• Average Modules per Training: ${summaryMetrics.avgModules}`, 15, summaryY + 14);
      doc.text(`• New Trainings (Last 30 Days): ${summaryMetrics.newTrainingsLast30Days}`, 15, summaryY + 21);
      doc.text(`• Training Growth Rate: ${summaryMetrics.total > 0 ? Math.round((summaryMetrics.newTrainingsLast30Days / summaryMetrics.total) * 100) : 0}%`, 15, summaryY + 28);
      
      // Filtered data analysis
      if (filteredSortedData.length !== trainingData.length) {
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('FILTERED RESULTS ANALYSIS', 15, summaryY + 42);
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        const filteredModules = filteredSortedData.reduce((acc, training) => acc + (training.modules?.length || 0), 0);
        doc.text(`• Filtered Trainings: ${filteredSortedData.length}`, 15, summaryY + 52);
        doc.text(`• Filtered Modules: ${filteredModules}`, 15, summaryY + 59);
        doc.text(`• Avg Modules in Filtered Results: ${filteredSortedData.length > 0 ? (filteredModules / filteredSortedData.length).toFixed(1) : 0}`, 15, summaryY + 66);
      }
      
      // Table headers and data preparation
      const tableHeaders = ['#', 'Training Name', 'Modules', 'Created By', 'Created Date'];
      const tableData = filteredSortedData.map((training, index) => [
        index + 1,
        training.name || 'N/A',
        training.modules?.length || 0,
        training.created_by?.phone_number || 'System',
        new Date(training.created_at).toLocaleDateString()
      ]);
      
      // Add table
      const tableStartY = filteredSortedData.length !== trainingData.length ? summaryY + 77 : summaryY + 42;
      doc.autoTable({
        head: [tableHeaders],
        body: tableData,
        startY: tableStartY,
        theme: 'striped',
        headStyles: { 
          fillColor: [0, 51, 102], // NCSA primary color
          textColor: [255, 255, 255],
          fontSize: 10,
          fontStyle: 'bold'
        },
        bodyStyles: { fontSize: 9 },
        alternateRowStyles: { fillColor: [230, 240, 250] }, // NCSA light color
        margin: { left: 15, right: 15 },
      });
      
      // Training Statistics Summary
      const finalY = doc.lastAutoTable.finalY || tableStartY + 50;
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('TRAINING STATISTICS', 15, finalY + 15);
      
      doc.setFontSize(9);
      doc.setFont(undefined, 'normal');
      const avgModulesText = `Average modules per training: ${summaryMetrics.avgModules}`;
      const mostModulesTraining = filteredSortedData.reduce((max, training) => 
        (training.modules?.length || 0) > (max.modules?.length || 0) ? training : max, 
        filteredSortedData[0] || {}
      );
      
      doc.text(`• ${avgModulesText}`, 15, finalY + 25);
      if (mostModulesTraining.name) {
        doc.text(`• Training with most modules: ${mostModulesTraining.name} (${mostModulesTraining.modules?.length || 0} modules)`, 15, finalY + 32);
      }
      doc.text(`• Content Coverage: ${summaryMetrics.totalModules} total learning modules`, 15, finalY + 39);
      
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text('This report is confidential and intended for authorized personnel only.', 15, finalY + 55);
      doc.text('National Cyber Security Authority - Telecom House, 5th Floor, Kacyiru, Kigali', 15, finalY + 62);
      doc.text('Contact: info@ncsa.gov.rw | Generated by NCSA Training Management System', 15, finalY + 69);
      
      // Page numbers
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
      }
      
      doc.save(`NCSA_Training_Report_${new Date().toISOString().split('T')[0]}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      throw error;
    }
  },
  
  Excel: () => {
    try {
      // Create workbook with multiple sheets
      const workbook = XLSX.utils.book_new();
      
      // Main data sheet
      const mainData = filteredSortedData.map((training, index) => ({
        'Serial Number': index + 1,
        'Training Name': training.name || 'N/A',
        'Number of Modules': training.modules?.length || 0,
        'Created By': training.created_by?.phone_number || 'System',
        'Creator Email': training.created_by?.email || 'N/A',
        'Training Created': new Date(training.created_at).toLocaleDateString(),
        'Created Time': new Date(training.created_at).toLocaleTimeString(),
        'Days Since Creation': Math.floor((new Date() - new Date(training.created_at)) / (1000 * 60 * 60 * 24)),
        'Training ID': training.id
      }));
      
      const mainSheet = XLSX.utils.json_to_sheet(mainData);
      XLSX.utils.book_append_sheet(workbook, mainSheet, "Training Data");
      
      // Summary sheet
      const summaryData = [
        { 'Metric': 'Report Generated', 'Value': new Date().toLocaleString() },
        { 'Metric': 'Total Trainings in System', 'Value': trainingData.length },
        { 'Metric': 'Filtered Results', 'Value': filteredSortedData.length },
        { 'Metric': 'Total Modules', 'Value': summaryMetrics.totalModules },
        { 'Metric': 'Average Modules per Training', 'Value': summaryMetrics.avgModules },
        { 'Metric': 'New Trainings (30 days)', 'Value': summaryMetrics.newTrainingsLast30Days },
        { 'Metric': 'Training Growth Rate (%)', 'Value': `${summaryMetrics.total > 0 ? Math.round((summaryMetrics.newTrainingsLast30Days / summaryMetrics.total) * 100) : 0}%` },
        { 'Metric': 'Search Filter Applied', 'Value': searchQuery || 'None' },
        { 'Metric': 'Date Filter From', 'Value': filters.dateFrom || 'None' },
        { 'Metric': 'Date Filter To', 'Value': filters.dateTo || 'None' },
      ];
      
      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, "Report Summary");
      
      // Training analytics sheet
      const trainingAnalytics = filteredSortedData.map(training => ({
        'Training Name': training.name,
        'Module Count': training.modules?.length || 0,
        'Content Density': training.modules?.length > 5 ? 'High' : training.modules?.length > 2 ? 'Medium' : 'Low',
        'Creation Month': new Date(training.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }),
        'Days Active': Math.floor((new Date() - new Date(training.created_at)) / (1000 * 60 * 60 * 24)),
        'Created By': training.created_by?.phone_number || 'System'
      }));
      
      const analyticsSheet = XLSX.utils.json_to_sheet(trainingAnalytics);
      XLSX.utils.book_append_sheet(workbook, analyticsSheet, "Training Analytics");
      
      // Monthly creation trends
      const monthlyData = trainingData.reduce((acc, training) => {
        const month = new Date(training.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
        acc[month] = (acc[month] || 0) + 1;
        return acc;
      }, {});
      
      const monthlyTrends = Object.entries(monthlyData).map(([month, count]) => ({
        'Month': month,
        'New Trainings': count,
        'Cumulative Trainings': Object.entries(monthlyData)
          .filter(([m]) => new Date(m + ' 1') <= new Date(month + ' 1'))
          .reduce((sum, [, c]) => sum + c, 0),
        'Modules Created': trainingData
          .filter(training => new Date(training.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' }) === month)
          .reduce((sum, training) => sum + (training.modules?.length || 0), 0)
      }));
      
      const trendsSheet = XLSX.utils.json_to_sheet(monthlyTrends);
      XLSX.utils.book_append_sheet(workbook, trendsSheet, "Creation Trends");
      
      // Module distribution analysis
      const moduleDistribution = [
        { 'Module Range': '0 modules', 'Count': filteredSortedData.filter(t => (t.modules?.length || 0) === 0).length },
        { 'Module Range': '1-2 modules', 'Count': filteredSortedData.filter(t => (t.modules?.length || 0) >= 1 && (t.modules?.length || 0) <= 2).length },
        { 'Module Range': '3-5 modules', 'Count': filteredSortedData.filter(t => (t.modules?.length || 0) >= 3 && (t.modules?.length || 0) <= 5).length },
        { 'Module Range': '6-10 modules', 'Count': filteredSortedData.filter(t => (t.modules?.length || 0) >= 6 && (t.modules?.length || 0) <= 10).length },
        { 'Module Range': '10+ modules', 'Count': filteredSortedData.filter(t => (t.modules?.length || 0) > 10).length }
      ];
      
      const distributionSheet = XLSX.utils.json_to_sheet(moduleDistribution);
      XLSX.utils.book_append_sheet(workbook, distributionSheet, "Module Distribution");
      
      // Add metadata sheet
      const metadata = [
        { 'Field': 'Organization', 'Value': 'National Cyber Security Authority' },
        { 'Field': 'Report Type', 'Value': 'Training Management Report' },
        { 'Field': 'System', 'Value': 'NCSA Training Management System' },
        { 'Field': 'Generated By', 'Value': 'Administrator' },
        { 'Field': 'Generation Date', 'Value': new Date().toLocaleDateString() },
        { 'Field': 'Generation Time', 'Value': new Date().toLocaleTimeString() },
        { 'Field': 'Contact', 'Value': 'info@ncsa.gov.rw' },
        { 'Field': 'Address', 'Value': 'Telecom House, 5th Floor, Kacyiru, Kigali' },
        { 'Field': 'Data Classification', 'Value': 'Internal Use Only' },
        { 'Field': 'Retention Period', 'Value': 'As per NCSA Data Policy' },
        { 'Field': 'Total Training Programs', 'Value': trainingData.length },
        { 'Field': 'Report Scope', 'Value': `${filteredSortedData.length} training programs included` }
      ];
      
      const metadataSheet = XLSX.utils.json_to_sheet(metadata);
      XLSX.utils.book_append_sheet(workbook, metadataSheet, "Report Metadata");
      
      XLSX.writeFile(workbook, `NCSA_Training_Management_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
      
    } catch (error) {
      console.error('Error generating Excel:', error);
      throw error;
    }
  }
};

// Usage function for handling download clicks with proper error handling
const handleDownloadClick = async (format) => {
  try {
    setMessage("Generating report... Please wait.");
    setMessageType("success");
    
    if (format === 'PDF') {
      await handleDownload.PDF();
    } else {
      handleDownload[format]();
    }
    
    setDownloadMenuVisible(false);
    setMessage(`${format} report generated successfully!`);
    setTimeout(() => setMessage(""), 3000); // Clear message after 3 seconds
    
  } catch (error) {
    console.error(`${format} download error:`, error);
    setMessage(`Error generating ${format} report. Please try again.`);
    setMessageType('error');
    setTimeout(() => setMessage(""), 5000);
  }
};

  const filteredSortedData = useMemo(() => {
    return trainingData
      .filter(training => {
        const matchesSearch = [training.name, training.created_by?.phone_number, training.created_at]
          .some(field => field?.toString().toLowerCase().includes(searchQuery.toLowerCase()));
        
        const createdDate = new Date(training.created_at);
        const matchesDateFrom = !filters.dateFrom || createdDate >= new Date(filters.dateFrom);
        const matchesDateTo = !filters.dateTo || createdDate <= new Date(filters.dateTo);
        
        return matchesSearch && matchesDateFrom && matchesDateTo;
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
  }, [trainingData, searchQuery, filters]);

  const summaryMetrics = useMemo(() => {
    const newTrainingsLast30Days = trainingData.filter(training => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(training.created_at) >= thirtyDaysAgo;
    }).length;
    
    const totalModules = trainingData.reduce((acc, training) => {
      return acc + (training.modules?.length || 0);
    }, 0);
    
    return {
      total: trainingData.length,
      totalModules,
      avgModules: trainingData.length > 0 ? (totalModules / trainingData.length).toFixed(1) : 0,
      newTrainingsLast30Days
    };
  }, [trainingData]);

  const renderCharts = () => {
    if (!trainingData.length) return null;

    const modulesData = [
      { name: 'Trainings', value: summaryMetrics.total },
      { name: 'Total Modules', value: summaryMetrics.totalModules }
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`bg-white bg-opacity-5 p-8 rounded-2xl shadow-lg border border-white border-opacity-20 h-80`}>
          <h3 className="text-lg font-bold mb-6 text-white flex items-center justify-center">
            <FontAwesomeIcon icon={faChartPie} className="mr-3 text-blue-300" />
            Training Distribution
          </h3>
          <ResponsiveContainer>
            <PieChart>
              <Pie 
                data={modulesData} 
                dataKey="value" 
                nameKey="name" 
                cx="50%" 
                cy="50%" 
                outerRadius={90}
                label={{
                  position: 'outside',
                  offset: 15,
                  fill: NCSA_COLORS.white,
                  fontSize: 12
                }}
              >
                {modulesData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: NCSA_COLORS.dark, 
                  borderColor: NCSA_COLORS.accent,
                  color: NCSA_COLORS.white,
                  borderRadius: '8px'
                }} 
              />
              <Legend 
                verticalAlign="bottom" 
                height={36} 
                wrapperStyle={{ color: NCSA_COLORS.white, fontSize: '12px' }} 
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className={`bg-white bg-opacity-5 p-8 rounded-2xl shadow-lg border border-white border-opacity-20 h-80`}>
          <h3 className="text-lg font-bold mb-6 text-white flex items-center justify-center">
            <FontAwesomeIcon icon={faBook} className="mr-3 text-green-300" />
            Training Growth
          </h3>
          <ResponsiveContainer>
            <BarChart data={modulesData}>
              <CartesianGrid strokeDasharray="3 3" stroke={NCSA_COLORS.accent} opacity={0.3} />
              <XAxis 
                dataKey="name" 
                tick={{ fontSize: 12, fill: NCSA_COLORS.white }}
                axisLine={{ stroke: NCSA_COLORS.accent, opacity: 0.5 }}
              />
              <YAxis 
                tick={{ fontSize: 12, fill: NCSA_COLORS.white }}
                axisLine={{ stroke: NCSA_COLORS.accent, opacity: 0.5 }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: NCSA_COLORS.dark,
                  borderColor: NCSA_COLORS.accent,
                  color: NCSA_COLORS.white,
                  borderRadius: '8px'
                }} 
              />
              <Bar dataKey="value" fill={NCSA_COLORS.accent} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  const currentTrainings = filteredSortedData.slice(
    (currentPage - 1) * trainingsPerPage,
    currentPage * trainingsPerPage
  );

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
                Training Management Dashboard
              </h1>
              <p className="text-gray-200 text-lg max-w-3xl mx-auto">
                Manage and monitor cybersecurity training programs with advanced analytics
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
                icon={faBook} 
                title="Total Trainings" 
                value={summaryMetrics.total} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faFileAlt} 
                title="Total Modules" 
                value={summaryMetrics.totalModules} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
              <SummaryCard 
                icon={faUsers} 
                title="Avg Modules/Training" 
                value={summaryMetrics.avgModules} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faBook} 
                title="New Trainings (30d)" 
                value={summaryMetrics.newTrainingsLast30Days} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
            </div>

            {/* Training Management Section */}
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
                      placeholder="Search trainings..."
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
                        
                        <div className="flex justify-between mt-6">
                          <button
                            onClick={() => {
                              setFilters({
                                dateFrom: '',
                                dateTo: '',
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
                  
                  <Link 
                    to="/admin/createTraining" 
                    className="py-3 bg-green-600 px-6 rounded-xl text-white flex items-center justify-center hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Add Training
                  </Link>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex justify-center mb-6">
                <div className="bg-blue-800 rounded-xl p-1 border border-blue-600">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`px-6 py-2 rounded-lg transition duration-200 ${
                      viewMode === "grid" 
                        ? "bg-blue-500 text-white font-semibold" 
                        : "text-white hover:bg-blue-700"
                    }`}
                  >
                    Grid View
                  </button>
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
                </div>
              </div>

              {/* Training Display */}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentTrainings.map((training, index) => (
                    <TrainingCard
                      key={training.id}
                      training={training}
                      index={index}
                      currentPage={currentPage}
                      trainingsPerPage={trainingsPerPage}
                      onEdit={(id) => navigate(`/admin/editTraining/${id}`)}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table id="training-table" className="w-full text-white">
                    <thead>
                      <tr className="border-b border-blue-600">
                        <th className="text-left py-4 px-6 font-semibold">#</th>
                        <th className="text-left py-4 px-6 font-semibold">
                          <button
                            onClick={() => setFilters({
                              ...filters,
                              sortField: 'name',
                              sortDirection: filters.sortField === 'name' && filters.sortDirection === 'asc' ? 'desc' : 'asc'
                            })}
                            className="flex items-center hover:text-blue-300 transition"
                          >
                            Training Name
                            <FontAwesomeIcon 
                              icon={filters.sortField === 'name' ? 
                                (filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown) : 
                                faSortAmountDown
                              } 
                              className="ml-2 text-xs" 
                            />
                          </button>
                        </th>
                        <th className="text-left py-4 px-6 font-semibold">Modules</th>
                        <th className="text-left py-4 px-6 font-semibold">Created By</th>
                        <th className="text-left py-4 px-6 font-semibold">Created At</th>
                        <th className="text-center py-4 px-6 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentTrainings.map((training, index) => (
                        <tr 
                          key={training.id} 
                          className="border-b border-blue-600 border-opacity-20 hover:bg-blue-900 hover:bg-opacity-20 transition duration-200"
                        >
                          <td className="py-4 px-6 font-medium">
                            #{(currentPage - 1) * trainingsPerPage + index + 1}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faBook} className="mr-3 text-blue-300" />
                              {training.name}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faFileAlt} className="mr-3 text-green-300" />
                              {training.modules?.length || 0}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className="px-3 py-2 rounded-full text-xs font-medium bg-blue-600 text-white">
                              {training.created_by?.phone_number || 'System'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-gray-300">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
                              {new Date(training.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center space-x-3">
                              <button
                                onClick={() => navigate(`/admin/editTraining/${training.id}`)}
                                className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-blue-700 hover:bg-opacity-30"
                                title="Edit"
                              >
                                <FontAwesomeIcon icon={faEdit} />
                              </button>
                              <button
                                onClick={() => handleDelete(training.id)}
                                className="text-red-300 hover:text-red-100 transition duration-200 p-2 rounded-full hover:bg-red-700 hover:bg-opacity-30"
                                title="Delete"
                              >
                                <FontAwesomeIcon icon={faTrash} />
                              </button>
                              <button
                                onClick={() => navigate(`/admin/training/${training.id}`)}
                                className="text-green-300 hover:text-green-100 transition duration-200 p-2 rounded-full hover:bg-green-700 hover:bg-opacity-30"
                                title="View Modules"
                              >
                                <FontAwesomeIcon icon={faFileAlt} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {filteredSortedData.length > trainingsPerPage && (
                <div className="flex flex-col sm:flex-row justify-between items-center mt-8 pt-6 border-t border-blue-600 border-opacity-20">
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <label className="text-white text-sm font-medium">
                      Trainings per page:
                    </label>
                    <select
                      value={trainingsPerPage}
                      onChange={e => {
                        setTrainingsPerPage(Number(e.target.value));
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
                      {Array.from({ length: Math.ceil(filteredSortedData.length / trainingsPerPage) }, (_, i) => i + 1)
                        .filter(page => {
                          const totalPages = Math.ceil(filteredSortedData.length / trainingsPerPage);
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
                      disabled={currentPage === Math.ceil(filteredSortedData.length / trainingsPerPage)}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Next
                    </button>
                  </div>

                  <div className="text-white text-sm mt-4 sm:mt-0">
                    Showing {(currentPage - 1) * trainingsPerPage + 1} to {Math.min(currentPage * trainingsPerPage, filteredSortedData.length)} of {filteredSortedData.length} trainings
                  </div>
                </div>
              )}
            </div>

            {/* Analytics Section */}
            <div className="bg-white bg-opacity-5 rounded-2xl shadow-lg p-8 border border-white border-opacity-20 mb-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-4">
                  <FontAwesomeIcon icon={faChartPie} className="mr-3 text-blue-300" />
                  Training Analytics
                </h2>
                <p className="text-gray-200 text-lg">
                  Comprehensive insights into your training programs and engagement
                </p>
              </div>
              {renderCharts()}
            </div>

            {/* Empty State */}
            {filteredSortedData.length === 0 && (
              <div className="bg-white bg-opacity-5 p-12 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
                <FontAwesomeIcon icon={faBook} className="text-6xl text-gray-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">
                  {trainingData.length === 0 ? "No Trainings Found" : "No Matching Results"}
                </h3>
                <p className="text-gray-300 text-lg mb-6">
                  {trainingData.length === 0 
                    ? "Start building your training catalog by adding the first training program."
                    : "Try adjusting your search criteria or filters to find what you're looking for."
                  }
                </p>
                {trainingData.length === 0 ? (
                  <Link 
                    to="/admin/createTraining" 
                    className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faPlus} className="mr-2" />
                    Add First Training
                  </Link>
                ) : (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({
                        dateFrom: '',
                        dateTo: '',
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



export default ManageTrainings;