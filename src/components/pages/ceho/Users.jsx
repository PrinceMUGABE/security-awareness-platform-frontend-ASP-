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
  faEdit, faTrash, faDownload, faSearch, faUsers, faChartPie, 
  faUserPlus, faFilter, faCalendarAlt, faEnvelope, faPhone,
  faUserShield, faUserGraduate, faSortAmountDown, faSortAmountUp
} from "@fortawesome/free-solid-svg-icons";
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import logo from "../../../assets/pictures/Logo.png"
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

const UserCard = ({ user, index, currentPage, usersPerPage, onEdit, onDelete }) => {
  const getRoleBadgeClass = (role) => {
    return role === 'admin' 
      ? "bg-purple-600 text-white" 
      : "bg-blue-600 text-white";
  };

  const getRoleIcon = (role) => {
    return role === 'admin' ? faUserShield : faUserGraduate;
  };

  const getRoleDisplayName = (role) => {
    return role === 'admin' ? 'Administrator' : 'Learner';
  };

  return (
    <div className="bg-white bg-opacity-5 rounded-2xl p-6 border border-white border-opacity-20 hover:bg-opacity-10 transition-all duration-300 transform hover:scale-[1.02]">
      <div className="flex items-center justify-between mb-4">
        <div className="text-white font-bold text-lg">
          #{(currentPage - 1) * usersPerPage + index + 1}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(user.id)}
            className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
            title="Edit"
          >
            <FontAwesomeIcon icon={faEdit} />
          </button>
          <button
            onClick={() => onDelete(user.id)}
            className="text-red-300 hover:text-red-100 transition duration-200 p-2 rounded-full hover:bg-white hover:bg-opacity-20"
            title="Delete"
          >
            <FontAwesomeIcon icon={faTrash} />
          </button>
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center text-gray-200">
          <FontAwesomeIcon icon={faPhone} className="mr-3 text-blue-300" />
          <span className="text-sm">{user.phone_number || 'N/A'}</span>
        </div>
        
        <div className="flex items-center text-gray-200">
          <FontAwesomeIcon icon={faEnvelope} className="mr-3 text-green-300" />
          <span className="text-sm truncate">{user.email || 'N/A'}</span>
        </div>
        
        <div className="flex items-center justify-between">
          <span className={`px-3 py-2 rounded-full text-xs font-medium ${getRoleBadgeClass(user.role)}`}>
            <FontAwesomeIcon icon={getRoleIcon(user.role)} className="mr-2" />
            {getRoleDisplayName(user.role)}
          </span>
        </div>
        
        <div className="flex items-center text-gray-300 text-xs">
          <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
          <span>{new Date(user.created_at).toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
};

function Users() {
  const [userData, setUserData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [usersPerPage, setUsersPerPage] = useState(6);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [downloadMenuVisible, setDownloadMenuVisible] = useState(false);
  const [filterMenuVisible, setFilterMenuVisible] = useState(false);
  const [filters, setFilters] = useState({
    role: '',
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
      const res = await axios.get("http://127.0.0.1:8000/users/", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUserData(Array.isArray(res.data.users) ? res.data.users : []);
    } catch (err) {
      console.error("Error fetching users:", err);
      setMessage("Failed to load users. Please try again.");
      setMessageType("error");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      await handleFetch();
      setMessage("User deleted successfully");
      setMessageType("success");
      setCurrentPage(1);
    } catch (err) {
      setMessage(err.response?.data.message || "An error occurred");
      setMessageType("error");
    }
  };

// Helper function to convert image to base64
const getImageBase64 = (imageSrc) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.src = imageSrc;
  });
};

// Enhanced download functions with professional formatting and analysis
const handleDownload = {
  PDF: async () => {
    const doc = new jsPDF();
    
    // Add logo
    try {
      const logoBase64 = await getImageBase64(logo);
      doc.addImage(logoBase64, 'PNG', 15, 15, 25, 25);
    } catch (error) {
      console.log('Logo could not be loaded:', error);
      // Continue without logo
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
    doc.text('User Management Report', 50, 35);
    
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
    doc.text(`• Total Users: ${summaryMetrics.total}`, 15, summaryY);
    doc.text(`• Administrators: ${summaryMetrics.admins} (${summaryMetrics.total > 0 ? Math.round((summaryMetrics.admins / summaryMetrics.total) * 100) : 0}%)`, 15, summaryY + 7);
    doc.text(`• Learners: ${summaryMetrics.learners} (${summaryMetrics.total > 0 ? Math.round((summaryMetrics.learners / summaryMetrics.total) * 100) : 0}%)`, 15, summaryY + 14);
    doc.text(`• New Users (Last 30 Days): ${summaryMetrics.newUsersLast30Days}`, 15, summaryY + 21);
    
    // Filtered data analysis
    if (filteredSortedData.length !== userData.length) {
      doc.text('FILTERED RESULTS ANALYSIS', 15, summaryY + 35);
      doc.setFontSize(9);
      const filteredAdmins = filteredSortedData.filter(user => user.role === 'admin').length;
      const filteredLearners = filteredSortedData.filter(user => user.role === 'learner').length;
      doc.text(`• Filtered Total: ${filteredSortedData.length} users`, 15, summaryY + 45);
      doc.text(`• Filtered Administrators: ${filteredAdmins}`, 15, summaryY + 52);
      doc.text(`• Filtered Learners: ${filteredLearners}`, 15, summaryY + 59);
    }
    
    // Table headers and data preparation
    const tableHeaders = ['#', 'Phone Number', 'Email', 'Role', 'Created Date'];
    const tableData = filteredSortedData.map((user, index) => [
      index + 1,
      user.phone_number || 'N/A',
      user.email || 'N/A',
      user.role === 'admin' ? 'Administrator' : 'Learner',
      new Date(user.created_at).toLocaleDateString()
    ]);
    
    // Add table
    doc.autoTable({
      head: [tableHeaders],
      body: tableData,
      startY: filteredSortedData.length !== userData.length ? summaryY + 70 : summaryY + 35,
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
    
    // Footer
    const finalY = doc.lastAutoTable.finalY || summaryY + 100;
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text('This report is confidential and intended for authorized personnel only.', 15, finalY + 20);
    doc.text('National Cyber Security Authority - Telecom House, 5th Floor, Kacyiru, Kigali', 15, finalY + 27);
    doc.text('Contact: info@ncsa.gov.rw | Generated by NCSA User Management System', 15, finalY + 34);
    
    // Page numbers
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text(`Page ${i} of ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    }
    
    doc.save(`NCSA_User_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  },
  
  Excel: () => {
    // Create workbook with multiple sheets
    const workbook = XLSX.utils.book_new();
    
    // Main data sheet
    const mainData = filteredSortedData.map((user, index) => ({
      'Serial Number': index + 1,
      'Phone Number': user.phone_number || 'N/A',
      'Email Address': user.email || 'N/A',
      'User Role': user.role === 'admin' ? 'Administrator' : 'Learner',
      'Account Created': new Date(user.created_at).toLocaleDateString(),
      'Created Time': new Date(user.created_at).toLocaleTimeString(),
      'Days Since Creation': Math.floor((new Date() - new Date(user.created_at)) / (1000 * 60 * 60 * 24))
    }));
    
    const mainSheet = XLSX.utils.json_to_sheet(mainData);
    XLSX.utils.book_append_sheet(workbook, mainSheet, "User Data");
    
    // Summary sheet
    const summaryData = [
      { 'Metric': 'Report Generated', 'Value': new Date().toLocaleString() },
      { 'Metric': 'Total Users in System', 'Value': userData.length },
      { 'Metric': 'Filtered Results', 'Value': filteredSortedData.length },
      { 'Metric': 'Total Administrators', 'Value': summaryMetrics.admins },
      { 'Metric': 'Total Learners', 'Value': summaryMetrics.learners },
      { 'Metric': 'New Users (30 days)', 'Value': summaryMetrics.newUsersLast30Days },
      { 'Metric': 'Admin Percentage', 'Value': `${summaryMetrics.total > 0 ? Math.round((summaryMetrics.admins / summaryMetrics.total) * 100) : 0}%` },
      { 'Metric': 'Learner Percentage', 'Value': `${summaryMetrics.total > 0 ? Math.round((summaryMetrics.learners / summaryMetrics.total) * 100) : 0}%` },
      { 'Metric': 'Search Filter Applied', 'Value': searchQuery || 'None' },
      { 'Metric': 'Role Filter Applied', 'Value': filters.role || 'All Roles' },
    ];
    
    const summarySheet = XLSX.utils.json_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(workbook, summarySheet, "Report Summary");
    
    // Analytics sheet
    const roleAnalytics = [
      { 'Role': 'Administrator', 'Count': summaryMetrics.admins, 'Percentage': `${summaryMetrics.total > 0 ? Math.round((summaryMetrics.admins / summaryMetrics.total) * 100) : 0}%` },
      { 'Role': 'Learner', 'Count': summaryMetrics.learners, 'Percentage': `${summaryMetrics.total > 0 ? Math.round((summaryMetrics.learners / summaryMetrics.total) * 100) : 0}%` }
    ];
    
    const analyticsSheet = XLSX.utils.json_to_sheet(roleAnalytics);
    XLSX.utils.book_append_sheet(workbook, analyticsSheet, "Role Analytics");
    
    // Monthly registration trends
    const monthlyData = userData.reduce((acc, user) => {
      const month = new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
      acc[month] = (acc[month] || 0) + 1;
      return acc;
    }, {});
    
    const monthlyTrends = Object.entries(monthlyData).map(([month, count]) => ({
      'Month': month,
      'New Users': count,
      'Cumulative': Object.entries(monthlyData)
        .filter(([m]) => new Date(m + ' 1') <= new Date(month + ' 1'))
        .reduce((sum, [, c]) => sum + c, 0)
    }));
    
    const trendsSheet = XLSX.utils.json_to_sheet(monthlyTrends);
    XLSX.utils.book_append_sheet(workbook, trendsSheet, "Registration Trends");
    
    // Add metadata sheet
    const metadata = [
      { 'Field': 'Organization', 'Value': 'National Cyber Security Authority' },
      { 'Field': 'Report Type', 'Value': 'User Management Report' },
      { 'Field': 'System', 'Value': 'NCSA User Management System' },
      { 'Field': 'Generated By', 'Value': 'Administrator' },
      { 'Field': 'Generation Date', 'Value': new Date().toLocaleDateString() },
      { 'Field': 'Generation Time', 'Value': new Date().toLocaleTimeString() },
      { 'Field': 'Contact', 'Value': 'info@ncsa.gov.rw' },
      { 'Field': 'Address', 'Value': 'Telecom House, 5th Floor, Kacyiru, Kigali' },
      { 'Field': 'Data Classification', 'Value': 'Internal Use Only' },
      { 'Field': 'Retention Period', 'Value': 'As per NCSA Data Policy' }
    ];
    
    const metadataSheet = XLSX.utils.json_to_sheet(metadata);
    XLSX.utils.book_append_sheet(workbook, metadataSheet, "Report Metadata");
    
    XLSX.writeFile(workbook, `NCSA_User_Management_Report_${new Date().toISOString().split('T')[0]}.xlsx`);
  }
};

  const filteredSortedData = useMemo(() => {
    return userData
      .filter(user => {
        const matchesSearch = [user.phone_number, user.role, user.email, user.created_at]
          .some(field => field?.toLowerCase().includes(searchQuery.toLowerCase()));
        
        const matchesRole = !filters.role || user.role === filters.role;
        
        const createdDate = new Date(user.created_at);
        const matchesDateFrom = !filters.dateFrom || createdDate >= new Date(filters.dateFrom);
        const matchesDateTo = !filters.dateTo || createdDate <= new Date(filters.dateTo);
        
        return matchesSearch && matchesRole && matchesDateFrom && matchesDateTo;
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
  }, [userData, searchQuery, filters]);

  const summaryMetrics = useMemo(() => {
    const roleCounts = userData.reduce((acc, user) => {
      acc[user.role] = (acc[user.role] || 0) + 1;
      return acc;
    }, {});
    
    const newUsersLast30Days = userData.filter(user => {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return new Date(user.created_at) >= thirtyDaysAgo;
    }).length;
    
    return {
      total: userData.length,
      admins: roleCounts.admin || 0,
      learners: roleCounts.learner || 0,
      newUsersLast30Days
    };
  }, [userData]);

  const renderCharts = () => {
    if (!userData.length) return null;

    const roleData = [
      { name: 'Administrators', value: summaryMetrics.admins },
      { name: 'Learners', value: summaryMetrics.learners }
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`bg-white bg-opacity-5 p-8 rounded-2xl shadow-lg border border-white border-opacity-20 h-80`}>
          <h3 className="text-lg font-bold mb-6 text-white flex items-center justify-center">
            <FontAwesomeIcon icon={faChartPie} className="mr-3 text-blue-300" />
            User Role Distribution
          </h3>
          <ResponsiveContainer>
            <PieChart>
              <Pie 
                data={roleData} 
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
                {roleData.map((_, index) => (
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
            <FontAwesomeIcon icon={faUsers} className="mr-3 text-green-300" />
            User Growth
          </h3>
          <ResponsiveContainer>
            <BarChart data={roleData}>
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

  const currentUsers = filteredSortedData.slice(
    (currentPage - 1) * usersPerPage,
    currentPage * usersPerPage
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
                User Management Dashboard
              </h1>
              <p className="text-gray-200 text-lg max-w-3xl mx-auto">
                Manage and monitor your users with advanced analytics and insights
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
                title="Total Users" 
                value={summaryMetrics.total} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faUserShield} 
                title="Administrators" 
                value={summaryMetrics.admins} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
              <SummaryCard 
                icon={faUserGraduate} 
                title="Learners" 
                value={summaryMetrics.learners} 
                bgColor="bg-blue-800" 
                iconColor="text-blue-300"
              />
              <SummaryCard 
                icon={faUsers} 
                title="New Users (30d)" 
                value={summaryMetrics.newUsersLast30Days} 
                bgColor="bg-blue-700" 
                iconColor="text-blue-200"
              />
            </div>

            {/* User Management Section */}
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
                      placeholder="Search users..."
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
                          <label className="block text-sm font-medium mb-2">Role</label>
                          <select
                            value={filters.role}
                            onChange={e => setFilters({...filters, role: e.target.value})}
                            className="w-full px-4 py-3 bg-blue-900 border border-blue-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300 text-white"
                          >
                            <option value="">All Roles</option>
                            <option value="admin">Administrator</option>
                            <option value="learner">Learner</option>
                          </select>
                        </div>
                        
                        <div className="flex justify-between mt-6">
                          <button
                            onClick={() => {
                              setFilters({
                                role: '',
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
                    to="/admin/createUser" 
                    className="py-3 bg-green-600 px-6 rounded-xl text-white flex items-center justify-center hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
                    Add User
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

              {/* User Display */}
              {viewMode === "grid" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {currentUsers.map((user, index) => (
                    <UserCard
                      key={user.id}
                      user={user}
                      index={index}
                      currentPage={currentPage}
                      usersPerPage={usersPerPage}
                      onEdit={(id) => navigate(`/admin/editUser/${id}`)}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table id="user-table" className="w-full text-white">
                    <thead>
                      <tr className="border-b border-blue-600">
                        <th className="text-left py-4 px-6 font-semibold">#</th>
                        <th className="text-left py-4 px-6 font-semibold">
                          <button
                            onClick={() => setFilters({
                              ...filters,
                              sortField: 'phone_number',
                              sortDirection: filters.sortField === 'phone_number' && filters.sortDirection === 'asc' ? 'desc' : 'asc'
                            })}
                            className="flex items-center hover:text-blue-300 transition"
                          >
                            Phone Number
                            <FontAwesomeIcon 
                              icon={filters.sortField === 'phone_number' ? 
                                (filters.sortDirection === 'asc' ? faSortAmountUp : faSortAmountDown) : 
                                faSortAmountDown
                              } 
                              className="ml-2 text-xs" 
                            />
                          </button>
                        </th>
                        <th className="text-left py-4 px-6 font-semibold">Email</th>
                        <th className="text-left py-4 px-6 font-semibold">Role</th>
                        <th className="text-left py-4 px-6 font-semibold">Created At</th>
                        <th className="text-center py-4 px-6 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {currentUsers.map((user, index) => (
                        <tr 
                          key={user.id} 
                          className="border-b border-blue-600 border-opacity-20 hover:bg-blue-900 hover:bg-opacity-20 transition duration-200"
                        >
                          <td className="py-4 px-6 font-medium">
                            #{(currentPage - 1) * usersPerPage + index + 1}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faPhone} className="mr-3 text-blue-300" />
                              {user.phone_number || 'N/A'}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faEnvelope} className="mr-3 text-green-300" />
                              <span className="truncate max-w-xs">{user.email || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <span className={`px-3 py-2 rounded-full text-xs font-medium ${
                              user.role === 'admin' 
                                ? "bg-purple-600 text-white" 
                                : "bg-blue-600 text-white"
                            }`}>
                              <FontAwesomeIcon 
                                icon={user.role === 'admin' ? faUserShield : faUserGraduate} 
                                className="mr-2" 
                              />
                              {user.role === 'admin' ? 'Administrator' : 'Learner'}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-gray-300">
                            <div className="flex items-center">
                              <FontAwesomeIcon icon={faCalendarAlt} className="mr-2" />
                              {new Date(user.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex justify-center space-x-3">
                              <button
                                onClick={() => navigate(`/admin/editUser/${user.id}`)}
                                className="text-blue-300 hover:text-blue-100 transition duration-200 p-2 rounded-full hover:bg-blue-700 hover:bg-opacity-30"
                                title="Edit"
                              >
                                <FontAwesomeIcon icon={faEdit} />
                              </button>
                              <button
                                onClick={() => handleDelete(user.id)}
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
              )}

              {/* Pagination */}
              {filteredSortedData.length > usersPerPage && (
                <div className="flex flex-col sm:flex-row justify-between items-center mt-8 pt-6 border-t border-blue-600 border-opacity-20">
                  <div className="flex items-center space-x-4 mb-4 sm:mb-0">
                    <label className="text-white text-sm font-medium">
                      Users per page:
                    </label>
                    <select
                      value={usersPerPage}
                      onChange={e => {
                        setUsersPerPage(Number(e.target.value));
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
                      {Array.from({ length: Math.ceil(filteredSortedData.length / usersPerPage) }, (_, i) => i + 1)
                        .filter(page => {
                          const totalPages = Math.ceil(filteredSortedData.length / usersPerPage);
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
                      disabled={currentPage === Math.ceil(filteredSortedData.length / usersPerPage)}
                      onClick={() => setCurrentPage(currentPage + 1)}
                      className="px-4 py-2 bg-blue-800 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      Next
                    </button>
                  </div>

                  <div className="text-white text-sm mt-4 sm:mt-0">
                    Showing {(currentPage - 1) * usersPerPage + 1} to {Math.min(currentPage * usersPerPage, filteredSortedData.length)} of {filteredSortedData.length} users
                  </div>
                </div>
              )}
            </div>

            {/* Analytics Section */}
            <div className="bg-white bg-opacity-5 rounded-2xl shadow-lg p-8 border border-white border-opacity-20 mb-8">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-white mb-4">
                  <FontAwesomeIcon icon={faChartPie} className="mr-3 text-blue-300" />
                  Analytics Dashboard
                </h2>
                <p className="text-gray-200 text-lg">
                  Comprehensive insights into your user growth and engagement
                </p>
              </div>
              {renderCharts()}
            </div>

            {/* Empty State */}
            {filteredSortedData.length === 0 && (
              <div className="bg-white bg-opacity-5 p-12 rounded-2xl shadow-lg border border-white border-opacity-20 text-center">
                <FontAwesomeIcon icon={faUsers} className="text-6xl text-gray-400 mb-6" />
                <h3 className="text-2xl font-bold text-white mb-4">
                  {userData.length === 0 ? "No Users Found" : "No Matching Results"}
                </h3>
                <p className="text-gray-300 text-lg mb-6">
                  {userData.length === 0 
                    ? "Start building your user base by adding the first user."
                    : "Try adjusting your search criteria or filters to find what you're looking for."
                  }
                </p>
                {userData.length === 0 ? (
                  <Link 
                    to="/admin/createUser" 
                    className="inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition duration-300 shadow"
                  >
                    <FontAwesomeIcon icon={faUserPlus} className="mr-2" />
                    Add First User
                  </Link>
                ) : (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setFilters({
                        role: '',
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

export default Users;