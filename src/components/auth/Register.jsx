/* eslint-disable no-const-assign */
/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Phone, Mail, Lock, Eye, EyeOff, ArrowLeft, Shield, User, Calendar, Users, ChevronRight } from "lucide-react";
import NCSALogo from "../../assets/pictures/Logo.png";
import img from "../../assets/pictures/cyber security333.jpeg";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    christianRole: 'learner',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateFields = () => {
    const newErrors = {};

    // Phone validation
    if (!/^(078|079|072|073)\d{7}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid Rwanda phone number (078/072/079/073)";
    }

    // Email validation
    if (formData.email === '') {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    // Password validation
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(formData.password)) {
      newErrors.password = "Password must be at least 8 characters with uppercase, lowercase, number, and special character";
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateFields();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const dataToSubmit = {
      phone_number: formData.phone,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      christian_role: formData.christianRole,
      role: "learner",
    };

    setLoading(true);
    try {
      const response = await axios.post('http://127.0.0.1:8000/register/', dataToSubmit);

      if (response.status === 201) {
        setMessage("Registration successful! Redirecting to login...");
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (error) {
      if (error.response?.data) {
        const backendErrors = error.response.data;
        const errorMessages = {};

        if (backendErrors.phone) {
          errorMessages.phone = backendErrors.phone;
        }
        if (backendErrors.password) {
          errorMessages.password = backendErrors.password;
        }
        if (backendErrors.email) {
          errorMessages.email = backendErrors.email;
        }
        if (backendErrors.christian_role) {
          errorMessages.christianRole = backendErrors.christian_role;
        }

        setErrors((prev) => ({
          ...prev,
          ...errorMessages,
          form: backendErrors.error || "Registration failed. Please try again.",
        }));
      } else {
        setErrors((prev) => ({
          ...prev,
          form: "An unexpected error occurred. Please try again.",
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: '' }));

    if (name === 'confirmPassword') {
      if (value !== formData.password) {
        setErrors((prev) => ({
          ...prev,
          confirmPassword: "Passwords do not match",
        }));
      }
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <img 
          src={img} 
          alt="Cybersecurity background" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-70"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-black bg-opacity-50 py-4 px-6 shadow-md backdrop-blur-sm">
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
      <div className="relative z-10 flex flex-col items-center justify-center px-8 py-12 min-h-[calc(100vh-80px)]">
        {/* Registration Title */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Secure Account Registration
          </h1>
          <p className="text-blue-200 max-w-md mx-auto">
            Join our cybersecurity training platform and start your learning journey
          </p>
        </div>

        {/* Registration Form Container */}
        <div className="w-full max-w-2xl bg-white bg-opacity-5 rounded-2xl p-8 shadow-lg border border-white border-opacity-10 backdrop-blur-sm">
          <form onSubmit={handleSubmit} className="space-y-6">
            {errors.form && (
              <div className="p-3 rounded-lg bg-red-600 text-white text-sm flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                {errors.form}
              </div>
            )}
            
            {message && (
              <div className="p-3 rounded-lg bg-green-600 text-white text-sm flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                {message}
              </div>
            )}

            {/* Contact Information Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-400" />
                Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Phone Number Input */}
                <div className="relative">
                  <label htmlFor="phone" className="block text-sm font-medium text-blue-300 mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-blue-400" />
                    </div>
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="e.g. 0781234567"
                      className="w-full py-3 pl-10 pr-4 bg-white bg-opacity-10 border border-gray-600 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-red-300 text-sm">{errors.phone}</p>}
                </div>

                {/* Email Input */}
                <div className="relative">
                  <label htmlFor="email" className="block text-sm font-medium text-blue-300 mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-blue-400" />
                    </div>
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="your.email@example.com"
                      className="w-full py-3 pl-10 pr-4 bg-white bg-opacity-10 border border-gray-600 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                  </div>
                  {errors.email && <p className="mt-1 text-red-300 text-sm">{errors.email}</p>}
                </div>
              </div>
            </div>

            {/* Security Section */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Lock className="h-5 w-5 text-blue-400" />
                Account Security
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Password Input */}
                <div className="relative">
                  <label htmlFor="password" className="block text-sm font-medium text-blue-300 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-blue-400" />
                    </div>
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a strong password"
                      className="w-full py-3 pl-10 pr-10 bg-white bg-opacity-10 border border-gray-600 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-blue-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-blue-400" />
                      )}
                    </button>
                  </div>
                  {errors.password && <p className="mt-1 text-red-300 text-sm">{errors.password}</p>}
                  <p className="mt-1 text-xs text-blue-300">
                    Minimum 8 characters with uppercase, lowercase, number, and special character
                  </p>
                </div>

                {/* Confirm Password Input */}
                <div className="relative">
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-blue-300 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Shield className="h-5 w-5 text-blue-400" />
                    </div>
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter your password"
                      className="w-full py-3 pl-10 pr-10 bg-white bg-opacity-10 border border-gray-600 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      required
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5 text-blue-400" />
                      ) : (
                        <Eye className="h-5 w-5 text-blue-400" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && <p className="mt-1 text-red-300 text-sm">{errors.confirmPassword}</p>}
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-400" />
                Account Type
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="christianRole"
                      value="learner"
                      checked={formData.christianRole === 'learner'}
                      onChange={handleChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600"
                    />
                    <span className="ml-2 text-white">Learner Account</span>
                  </label>
                  <p className="mt-1 text-xs text-blue-300">
                    For students 
                  </p>
                </div>
           
              </div>
            </div>

            {/* Register Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center mt-8"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating Account...
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5 mr-2" />
                  Create Secure Account
                </>
              )}
            </button>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-700"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-gray-900 text-gray-400">
                  Already have an account?
                </span>
              </div>
            </div>

            {/* Login Link */}
            <div className="text-center">
              <Link 
                to="/login" 
                className="inline-flex items-center text-blue-400 hover:text-blue-300 font-medium hover:underline"
              >
                Sign in to your account
                <ChevronRight className="h-4 w-4 ml-1" />
              </Link>
            </div>
          </form>
        </div>

        {/* Back to Home */}
        <div className="mt-8">
          <Link
            to="/"
            className="text-blue-300 hover:text-white flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 bg-black bg-opacity-50 py-6 px-6 text-white backdrop-blur-sm">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-300 text-sm">
            © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
          </p>
          <p className="text-blue-300 text-sm mt-2">
            8 KG 7 St, Kacyiru, Kigali-Rwanda | info@ncsa.gov.rw
          </p>
          <div className="flex justify-center space-x-4 mt-4">
            <Link to="#" className="text-blue-300 hover:text-white">
              Privacy Policy
            </Link>
            <Link to="#" className="text-blue-300 hover:text-white">
              Terms of Service
            </Link>
            <Link to="#" className="text-blue-300 hover:text-white">
              Contact Support
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Register;