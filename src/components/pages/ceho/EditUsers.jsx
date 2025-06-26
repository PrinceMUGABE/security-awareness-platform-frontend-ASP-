/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { Phone, Mail, Shield, User, ArrowLeft, Eye, EyeOff, Check } from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    role: 'Choose Role'
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setErrors({ form: "No token found. Please login first." });
      return;
    }

    setLoading(true);
    axios
      .get(`http://127.0.0.1:8000/user/${id}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        if (res.data) {
          setFormData({
            phone: res.data.phone_number || '',
            email: res.data.email || '',
            role: res.data.role || 'Choose Role'
          });
        }
      })
      .catch((err) => {
        setErrors({ form: err.response?.data?.message || "Error fetching user data." });
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  const validateFields = () => {
    const newErrors = {};

    if (!/^(078|079|072|073)\d{7}$/.test(formData.phone)) {
      newErrors.phone = 'Phone number must be 10 digits starting with 078, 079, 072, or 073.';
    }

    if (formData.email === '') {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (formData.role === 'Choose Role') {
      newErrors.role = 'You must select a role.';
    }

    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validateFields();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      setErrors({ form: "No token found. Please login first." });
      return;
    }

    setLoading(true);
    setErrors({});
    setMessage('');

    const dataToSubmit = {
      phone_number: formData.phone,
      email: formData.email,
      role: formData.role
    };

    axios
      .put(`http://127.0.0.1:8000/update/${id}/`, dataToSubmit, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        setMessage('User updated successfully! Redirecting...');
        setTimeout(() => navigate("/admin/users"), 2000);
      })
      .catch((err) => {
        const backendErrors = err.response?.data || {};
        const errorMessages = {};

        if (backendErrors.phone_number) {
          errorMessages.phone = backendErrors.phone_number;
        }
        if (backendErrors.email) {
          errorMessages.email = backendErrors.email;
        }
        if (backendErrors.role) {
          errorMessages.role = backendErrors.role;
        }

        setErrors({
          ...errorMessages,
          form: backendErrors.message || "Error updating user."
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: '' }));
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
      <div className="relative z-10 flex flex-col items-center justify-center px-8 py-12">
        {/* Edit User Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Update User Account
        </h1>

        {/* Edit User Form Container */}
        <div className="w-full max-w-2xl bg-white bg-opacity-10 rounded-2xl p-8 shadow-lg border border-white border-opacity-20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Admin User Update</h2>
            <p className="text-blue-200">Update user account information</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errors.form && (
              <div className="p-3 rounded-lg bg-red-600 text-white text-sm">
                {errors.form}
              </div>
            )}
            
            {message && (
              <div className="p-3 rounded-lg bg-green-600 text-white text-sm">
                {message}
              </div>
            )}

            {/* Contact Information Section */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-300" />
                User Information
              </h3>
              <div className="space-y-4">
                {/* Phone Number Input */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter Phone number"
                    className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    required
                  />
                  {errors.phone && <p className="mt-1 text-red-300 text-sm">{errors.phone}</p>}
                </div>

                {/* Email Input */}
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-blue-300" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter Email address"
                    className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    required
                  />
                  {errors.email && <p className="mt-1 text-red-300 text-sm">{errors.email}</p>}
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-blue-300" />
              </div>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 appearance-none"
                required
              >
                <option value="Choose Role" disabled className="bg-blue-900">Choose Role</option>
                <option value="admin" className="bg-blue-900">Administrator</option>
                <option value="learner" className="bg-blue-900">Learner</option>
              </select>
              {errors.role && <p className="mt-1 text-red-300 text-sm">{errors.role}</p>}
            </div>

            {/* Update Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg disabled:opacity-50 mt-6"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
              ) : (
                <>
                  <Check className="inline mr-2 h-5 w-5" />
                  Update User Account
                </>
              )}
            </button>

            {/* Back to Users Link */}
            <div className="text-center pt-4">
              <Link 
                to="/admin/users" 
                className="text-blue-200 hover:text-white flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Users List
              </Link>
            </div>
          </form>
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

export default EditUser;