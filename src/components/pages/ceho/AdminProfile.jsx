/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { User, Phone, Mail, Clock, Edit, Save, X, ArrowLeft } from 'lucide-react';
import loginBackground from "../../../assets/pictures/logo.png";

function AdminProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    phone_number: '',
    email: '',
    role: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUserData = async () => {
    setIsLoading(true);
    try {
      const accessToken = JSON.parse(localStorage.getItem('userData'))?.access_token;
      
      if (!accessToken) {
        console.error('Access token is missing!');
        setError('Authentication error. Please log in again.');
        return;
      }
      
      const response = await fetch('http://127.0.0.1:8000/user/', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserData({
          ...data,
          phone: data.phone_number
        });
        setFormData({
          phone_number: data.phone_number,
          email: data.email,
          role: data.role
        });
      } else {
        setError('Failed to load profile. Please try again.');
      }
    } catch (error) {
      setError('Network error. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem('userData'));
    if (storedUser && storedUser.id.toString() === id) {
      setUserData(storedUser);
      setFormData({
        phone_number: storedUser.phone,
        email: storedUser.email,
        role: storedUser.role
      });
    }
    fetchUserData();
  }, [id]);

  const handleEditClick = () => {
    setIsEditing(!isEditing);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const validatePhone = (phone) => {
    const phoneRegex = /^(078|072|079|073)\d{7}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validatePhone(formData.phone_number)) {
      setError("Phone number must be 10 digits and start with 078, 072, 079, or 073.");
      return;
    }
  
    if (!validateEmail(formData.email)) {
      setError("Email must be a valid Gmail address ending with @gmail.com.");
      return;
    }
  
    setIsLoading(true);
    const accessToken = JSON.parse(localStorage.getItem('userData'))?.access_token;
  
    if (!accessToken) {
      setError('Authentication error. Please log in again.');
      setIsLoading(false);
      return;
    }
  
    const updatedUser = {
      ...userData,
      phone_number: formData.phone_number,
      email: formData.email,
      role: formData.role,
    };
  
    try {
      const response = await fetch(`http://127.0.0.1:8000/update-profile/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${accessToken}`
        },
        body: JSON.stringify(updatedUser),
      });
  
      if (response.ok) {
        const updatedData = await response.json();
        const currentUserData = JSON.parse(localStorage.getItem('userData'));
        const updatedUserData = {
          ...currentUserData,
          phone: updatedData.phone_number,
          phone_number: updatedData.phone_number,
          email: updatedData.email
        };
        localStorage.setItem('userData', JSON.stringify(updatedUserData));
        setIsEditing(false);
        fetchUserData();
      } else {
        console.log('Error updating profile: ', response.data);
        setError('Failed to update profile. Please try again.');
      }
    } catch (error) {
      setError('Network error. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!userData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cover bg-center" style={{ backgroundImage: `url(${loginBackground})` }}>
        <div className="absolute inset-0 bg-black bg-opacity-50"></div>
        <div className="text-white text-xl z-10 flex items-center">
          <svg className="animate-spin h-8 w-8 mr-3 text-blue-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading your profile...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cover bg-center" style={{ backgroundImage: `url(${loginBackground})` }}>
      <div className="absolute inset-0 bg-black bg-opacity-50"></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white bg-opacity-90 backdrop-blur-sm rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Admin Profile</h2>
                <p className="text-blue-100">
                  {isEditing ? "Edit your profile details" : "View your account information"}
                </p>
              </div>
              <Link 
                to="/admin" 
                className="flex items-center text-blue-100 hover:text-white transition"
              >
                <ArrowLeft className="mr-1" size={18} />
                Back to Dashboard
              </Link>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 md:p-8">
            {error && (
              <div className="mb-6 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 rounded">
                {error}
              </div>
            )}

            {!isEditing ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center text-blue-800 mb-2">
                      <Phone className="mr-2" size={18} />
                      <span className="font-medium">Phone Number</span>
                    </div>
                    <p className="text-gray-700">{userData.phone || userData.phone_number}</p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center text-blue-800 mb-2">
                      <Mail className="mr-2" size={18} />
                      <span className="font-medium">Email Address</span>
                    </div>
                    <p className="text-gray-700">{userData.email}</p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center text-blue-800 mb-2">
                      <User className="mr-2" size={18} />
                      <span className="font-medium">Role</span>
                    </div>
                    <p className="text-gray-700 capitalize">{userData.role}</p>
                  </div>

                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <div className="flex items-center text-blue-800 mb-2">
                      <Clock className="mr-2" size={18} />
                      <span className="font-medium">Member Since</span>
                    </div>
                    <p className="text-gray-700">
                      {new Date(userData.created_at).toLocaleDateString()} at{' '}
                      {new Date(userData.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    onClick={handleEditClick}
                    className="w-full md:w-auto px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition flex items-center justify-center gap-2"
                  >
                    <Edit size={18} />
                    Edit Profile
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Phone size={18} />
                      </div>
                      <input
                        type="text"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        placeholder="0781234567"
                        className="w-full text-gray-700 pl-10 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <Mail size={18} />
                      </div>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="example@gmail.com"
                        className="w-full text-gray-700 pl-10 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-700 mb-2 font-medium">
                      Role
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
                        <User size={18} />
                      </div>
                      <input
                        type="text"
                        name="role"
                        value={formData.role}
                        readOnly
                        className="w-full text-gray-700 pl-10 p-2 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-3 pt-4">
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition flex items-center justify-center gap-2 disabled:opacity-70"
                  >
                    {isLoading ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save size={18} />
                        Save Changes
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleEditClick}
                    className="flex-1 px-6 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-md transition flex items-center justify-center gap-2"
                  >
                    <X size={18} />
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;