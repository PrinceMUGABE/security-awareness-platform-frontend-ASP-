/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Phone, 
  Mail, 
  User, 
  Calendar, 
  Shield, 
  ArrowLeft,
  Check,
  X,
  Camera,
  Edit3,
  Loader2,
  ChevronLeft,
  Link
} from "lucide-react";
import axios from "axios";
import NCSALogo from "../../../assets/pictures/Logo.png";

const LearnerProfile = () => {
  const navigate = useNavigate();

  const [profileData, setProfileData] = useState({
    id: "",
    first_name: "",
    last_name: "",
    middle_name: "",
    picture_data: "",
    status: "",
    created_at: "",
    created_by: {
      id: "",
      email: "",
      phone_number: "",
      role: "",
      created_at: ""
    }
  });

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const storedUserData = localStorage.getItem("userData");
    const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

    if (!accessToken) {
      setError("Unauthorized! Please log in again.");
      setIsLoading(false);
      return;
    }

    const fetchProfileData = async () => {
      try {
        const response = await axios.get(
          "http://127.0.0.1:8000/learner/profile/",
          {
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${accessToken}`
            }
          }
        );

        if (response.data) {
          setProfileData({
            id: response.data.id || "",
            first_name: response.data.first_name || "",
            last_name: response.data.last_name || "",
            middle_name: response.data.middle_name || "",
            picture_data: response.data.picture_data || "",
            status: response.data.status || "",
            created_at: response.data.created_at || "",
            created_by: {
              id: response.data.created_by?.id || "",
              email: response.data.created_by?.email || "",
              phone_number: response.data.created_by?.phone_number || "",
              role: response.data.created_by?.role || "",
              created_at: response.data.created_by?.created_at || ""
            }
          });
          setError("");
        }
      } catch (error) {
        if (error.response && error.response.status === 401) {
          setError("Session expired. Please log in again.");
        } else {
          setError("Failed to load profile data. Please try again.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfileData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('created_by.')) {
      const field = name.split('.')[1];
      setProfileData(prev => ({
        ...prev,
        created_by: {
          ...prev.created_by,
          [field]: value
        }
      }));
    } else {
      setProfileData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!profileData.first_name?.trim()) {
      newErrors.first_name = "First name is required";
    } else if (profileData.first_name.trim().length < 2) {
      newErrors.first_name = "First name must be at least 2 characters";
    }
    
    if (!profileData.last_name?.trim()) {
      newErrors.last_name = "Last name is required";
    } else if (profileData.last_name.trim().length < 2) {
      newErrors.last_name = "Last name must be at least 2 characters";
    }
    
    if (!profileData.created_by.phone_number) {
      newErrors['created_by.phone_number'] = "Phone number is required";
    } else if (!/^(078|072|079|073)\d{7}$/.test(profileData.created_by.phone_number)) {
      newErrors['created_by.phone_number'] = "Please enter a valid Rwanda phone number";
    }
    
    if (!profileData.created_by.email) {
      newErrors['created_by.email'] = "Email is required";
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(profileData.created_by.email)) {
      newErrors['created_by.email'] = "Please enter a valid email address";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsLoading(true);
    setError("");
    setSuccess("");
    
    try {
      const storedUserData = localStorage.getItem("userData");
      const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

      const response = await axios.put(
        "http://127.0.0.1:8000/learner/update-learner-profile/",
        {
          first_name: profileData.first_name,
          last_name: profileData.last_name,
          middle_name: profileData.middle_name,
          created_by: {
            email: profileData.created_by.email,
            phone_number: profileData.created_by.phone_number
          }
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`
          }
        }
      );
      
      setSuccess("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      setError(error.response?.data?.error || "Failed to update profile. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    let bgColor = "bg-gray-600";
    let textColor = "text-gray-300";

    switch (status?.toLowerCase()) {
      case 'active':
        bgColor = "bg-green-600";
        textColor = "text-green-300";
        break;
      case 'completed':
        bgColor = "bg-purple-600";
        textColor = "text-purple-300";
        break;
      case 'pending':
        bgColor = "bg-yellow-600";
        textColor = "text-yellow-300";
        break;
      default:
        break;
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
        {status || "N/A"}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    let bgColor = "bg-gray-600";
    let textColor = "text-gray-300";

    switch (role?.toLowerCase()) {
      case 'learner':
        bgColor = "bg-blue-600";
        textColor = "text-blue-300";
        break;
      case 'admin':
        bgColor = "bg-purple-600";
        textColor = "text-purple-300";
        break;
      case 'instructor':
        bgColor = "bg-green-600";
        textColor = "text-green-300";
        break;
      default:
        break;
    }

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium ${bgColor} ${textColor}`}>
        {role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Unknown Role'}
      </span>
    );
  };

  if (isLoading && !isEditing) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
        <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
      </div>
    );
  }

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
        {/* Page Title and Back Button */}
        <div className="w-full max-w-7xl mb-8">
          <Link 
            to="/learner" 
            className="text-blue-200 hover:text-white flex items-center gap-2 transition-colors mb-6"
          >
            <ChevronLeft className="h-5 w-5" />
            Back to Dashboard
          </Link>
          
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            My Profile
          </h1>
          <p className="text-blue-200">Manage your personal information</p>
        </div>

        {/* Messages */}
        {error && (
          <div className="w-full max-w-7xl p-3 rounded-lg bg-red-600 text-white text-sm mb-6">
            <div className="flex items-center gap-2">
              <X className="h-5 w-5" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {success && (
          <div className="w-full max-w-7xl p-3 rounded-lg bg-green-600 text-white text-sm mb-6">
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5" />
              <span>{success}</span>
            </div>
          </div>
        )}

        {/* Profile Card */}
        <div className="w-full max-w-7xl bg-white bg-opacity-10 rounded-xl shadow-lg border border-white border-opacity-20 overflow-hidden">
          {isEditing ? (
            <form onSubmit={handleSubmit} className="p-8">
              {/* Profile Picture */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative mb-6">
                  {profileData.picture_data ? (
                    <img 
                      src={`data:image/jpeg;base64,${profileData.picture_data}`}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-white border-opacity-50"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-white bg-opacity-20 flex items-center justify-center border-4 border-white border-opacity-50">
                      <User className="h-16 w-16 text-white opacity-50" />
                    </div>
                  )}
                  <button
                    type="button"
                    className="absolute bottom-2 right-2 bg-white bg-opacity-80 hover:bg-opacity-90 p-2 rounded-full transition-all"
                  >
                    <Camera className="h-4 w-4 text-gray-800" />
                  </button>
                </div>
              </div>

              {/* Personal Information Section */}
              <div className="space-y-6 mb-8">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <User className="h-6 w-6" />
                  Personal Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* First Name */}
                  <div className="relative">
                    <label className="block text-blue-200 text-sm font-medium mb-2">First Name</label>
                    <input
                      type="text"
                      name="first_name"
                      value={profileData.first_name}
                      onChange={handleInputChange}
                      placeholder="Enter your first name"
                      className={`w-full py-3 px-4 bg-white bg-opacity-10 border ${errors.first_name ? 'border-red-500' : 'border-white border-opacity-30'} rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    {errors.first_name && (
                      <p className="mt-1 text-sm text-red-300">{errors.first_name}</p>
                    )}
                  </div>
                  
                  {/* Last Name */}
                  <div className="relative">
                    <label className="block text-blue-200 text-sm font-medium mb-2">Last Name</label>
                    <input
                      type="text"
                      name="last_name"
                      value={profileData.last_name}
                      onChange={handleInputChange}
                      placeholder="Enter your last name"
                      className={`w-full py-3 px-4 bg-white bg-opacity-10 border ${errors.last_name ? 'border-red-500' : 'border-white border-opacity-30'} rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                    />
                    {errors.last_name && (
                      <p className="mt-1 text-sm text-red-300">{errors.last_name}</p>
                    )}
                  </div>
                  
                  {/* Middle Name */}
                  <div className="relative md:col-span-2">
                    <label className="block text-blue-200 text-sm font-medium mb-2">Middle Name (Optional)</label>
                    <input
                      type="text"
                      name="middle_name"
                      value={profileData.middle_name || ""}
                      onChange={handleInputChange}
                      placeholder="Enter your middle name"
                      className="w-full py-3 px-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
              
              {/* Contact Information Section */}
              <div className="space-y-6 mb-8">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <Mail className="h-6 w-6" />
                  Contact Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Phone Number */}
                  <div className="relative">
                    <label className="block text-blue-200 text-sm font-medium mb-2">Phone Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-blue-300" />
                      </div>
                      <input
                        type="text"
                        name="created_by.phone_number"
                        value={profileData.created_by.phone_number}
                        onChange={handleInputChange}
                        placeholder="078XXXXXXX"
                        className={`w-full py-3 pl-12 pr-4 bg-white bg-opacity-10 border ${errors['created_by.phone_number'] ? 'border-red-500' : 'border-white border-opacity-30'} rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      />
                    </div>
                    {errors['created_by.phone_number'] && (
                      <p className="mt-1 text-sm text-red-300">{errors['created_by.phone_number']}</p>
                    )}
                  </div>
                  
                  {/* Email */}
                  <div className="relative">
                    <label className="block text-blue-200 text-sm font-medium mb-2">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-blue-300" />
                      </div>
                      <input
                        type="email"
                        name="created_by.email"
                        value={profileData.created_by.email}
                        onChange={handleInputChange}
                        placeholder="your.email@example.com"
                        className={`w-full py-3 pl-12 pr-4 bg-white bg-opacity-10 border ${errors['created_by.email'] ? 'border-red-500' : 'border-white border-opacity-30'} rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500`}
                      />
                    </div>
                    {errors['created_by.email'] && (
                      <p className="mt-1 text-sm text-red-300">{errors['created_by.email']}</p>
                    )}
                  </div>
                </div>
              </div>
              
              {/* Form Actions */}
              <div className="flex justify-end gap-4 pt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setErrors({});
                  }}
                  className="px-6 py-3 bg-transparent border border-white border-opacity-50 text-white rounded-lg hover:bg-white hover:bg-opacity-10 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Check className="h-5 w-5" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-8">
              {/* Profile Header */}
              <div className="flex flex-col items-center mb-8">
                <div className="relative mb-6">
                  {profileData.picture_data ? (
                    <img 
                      src={`data:image/jpeg;base64,${profileData.picture_data}`}
                      alt="Profile"
                      className="w-32 h-32 rounded-full object-cover border-4 border-white border-opacity-50"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-white bg-opacity-20 flex items-center justify-center border-4 border-white border-opacity-50">
                      <User className="h-16 w-16 text-white opacity-50" />
                    </div>
                  )}
                </div>
                
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-white mb-2">
                    {profileData.first_name} {profileData.middle_name ? `${profileData.middle_name} ` : ''}{profileData.last_name}
                  </h2>
                  <div className="flex items-center justify-center gap-4 mb-4">
                    {getRoleBadge(profileData.created_by.role)}
                    {getStatusBadge(profileData.status)}
                  </div>
                </div>
              </div>

              {/* Personal Information Section */}
              <div className="space-y-6 mb-8">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <User className="h-6 w-6" />
                  Personal Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Profile ID</p>
                    <p className="text-white font-medium">#{profileData.id || "N/A"}</p>
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Full Name</p>
                    <p className="text-white font-medium">
                      {profileData.first_name} {profileData.middle_name ? `${profileData.middle_name} ` : ''}{profileData.last_name}
                    </p>
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Registration Date</p>
                    <p className="text-white font-medium">
                      {profileData.created_at ? formatDate(profileData.created_at) : "N/A"}
                    </p>
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Account Created</p>
                    <p className="text-white font-medium">
                      {profileData.created_by.created_at ? formatDate(profileData.created_by.created_at) : "N/A"}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Contact Information Section */}
              <div className="space-y-6 mb-8">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <Mail className="h-6 w-6" />
                  Contact Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Phone Number</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <Phone className="h-5 w-5" />
                      {profileData.created_by.phone_number || "N/A"}
                    </p>
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Email Address</p>
                    <p className="text-white font-medium flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      {profileData.created_by.email || "N/A"}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* Account Information */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-white mb-6 flex items-center gap-3">
                  <Shield className="h-6 w-6" />
                  Account Information
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">User ID</p>
                    <p className="text-white font-medium">#{profileData.created_by.id || "N/A"}</p>
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Role</p>
                    {getRoleBadge(profileData.created_by.role)}
                  </div>
                  
                  <div className="bg-white bg-opacity-10 p-6 rounded-lg">
                    <p className="text-blue-200 text-sm mb-2">Status</p>
                    {getStatusBadge(profileData.status)}
                  </div>
                </div>
              </div>
              
              {/* Edit Button */}
              <div className="flex justify-end pt-8">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all duration-300 shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  <Edit3 className="h-5 w-5" />
                  Edit Profile
                </button>
              </div>
            </div>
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
};

export default LearnerProfile;