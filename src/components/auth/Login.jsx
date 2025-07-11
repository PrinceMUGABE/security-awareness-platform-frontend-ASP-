/* eslint-disable react/no-unescaped-entities */
/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Phone, Mail, Lock, Eye, EyeOff, ArrowLeft, Shield, ChevronRight } from "lucide-react";
import axios from "axios";
import NCSALogo from "../../assets/pictures/Logo.png";
import img from "../../assets/pictures/cyber security333.jpeg";

const Login = () => {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isPhoneLogin, setIsPhoneLogin] = useState(true);

  const validatePhone = (phone) => {
    const phoneRegex = /^(078|072|079|073)\d{7}$/;
    return phoneRegex.test(phone);
  };

  const validateEmail = (email) => {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password) => {
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasDigit = /\d/.test(password);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);
    const isValidLength = password.length >= 8;

    return (
      hasUpperCase &&
      hasLowerCase &&
      hasDigit &&
      hasSpecialChar &&
      isValidLength
    );
  };

  const handleIdentifierChange = (e) => {
    const newIdentifier = e.target.value;
    setIdentifier(newIdentifier);

    if (isPhoneLogin && newIdentifier && !validatePhone(newIdentifier)) {
      setError("Please enter a valid Rwanda phone number (078/072/079/073)");
    } else if (!isPhoneLogin && newIdentifier && !validateEmail(newIdentifier)) {
      setError("Please enter a valid email address");
    } else {
      setError("");
    }
  };

  const checkUserRegistration = async (token) => {
    try {
      const response = await axios.get(
        "http://127.0.0.1:8000/learner/me/",
        { headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }}
      );
      return response.data;
    } catch (error) {
      console.error("Error checking user registration:", error);
      return false;
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (isPhoneLogin && !validatePhone(identifier)) {
      setError("Please enter a valid Rwanda phone number");
      return;
    }

    if (!isPhoneLogin && !validateEmail(identifier)) {
      setError("Please enter a valid email address");
      return;
    }

    if (!validatePassword(password)) {
      setError("Password must be at least 8 characters with uppercase, lowercase, number, and special character");
      return;
    }

    setIsLoading(true);

    axios
      .post(
        "http://127.0.0.1:8000/login/",
        { identifier, password },
        { headers: { "Content-Type": "application/json" } }
      )
      .then(async (res) => {
        if (res.data) {
          const user = {
            id: res.data.id,
            role: res.data.role,
            email: res.data.email,
            created_at: res.data.created_at,
            phone: res.data.phone_number,
            refresh_token: res.data.token.refresh,
            access_token: res.data.token.access,
          };

          localStorage.setItem("userData", JSON.stringify(user));
          localStorage.setItem("token", res.data.token.access);

          if (user.role.trim().toLowerCase() === "admin") {
            navigate("/admin");
          } else if (user.role.trim().toLowerCase() === "learner") {
            const userData = await checkUserRegistration(res.data.token.access);
            if (userData) {
              navigate("/learner/training");
            } else {
              navigate("/register");
            }
          }
          setIsLoading(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        console.error("Login error", error.response || error.message || error);
        setError("Invalid credentials. Please try again.");
      });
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
        {/* Login Title */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Secure Access Portal
          </h1>
          <p className="text-blue-200 max-w-md mx-auto">
            Sign in to access your cybersecurity training dashboard
          </p>
        </div>

        {/* Login Form Container */}
        <div className="w-full max-w-md bg-white bg-opacity-5 rounded-2xl p-8 shadow-lg border border-white border-opacity-10 backdrop-blur-sm">
          <form onSubmit={handleLogin} className="space-y-6">
            {error && (
              <div className="p-3 rounded-lg bg-red-600 text-white text-sm flex items-center">
                <Shield className="h-4 w-4 mr-2" />
                {error}
              </div>
            )}

            {/* Login Method Toggle */}
            <div className="flex justify-center mb-4">
              <div className="bg-gray-900 rounded-xl p-1 border border-gray-700">
                <button
                  type="button"
                  onClick={() => setIsPhoneLogin(true)}
                  className={`px-6 py-2 rounded-lg transition duration-200 ${
                    isPhoneLogin 
                      ? "bg-blue-600 text-white font-semibold" 
                      : "text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  Phone Login
                </button>
                <button
                  type="button"
                  onClick={() => setIsPhoneLogin(false)}
                  className={`px-6 py-2 rounded-lg transition duration-200 ${
                    !isPhoneLogin 
                      ? "bg-blue-600 text-white font-semibold" 
                      : "text-gray-300 hover:bg-gray-800"
                  }`}
                >
                  Email Login
                </button>
              </div>
            </div>

            {/* Identifier Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                {isPhoneLogin ? (
                  <Phone className="h-5 w-5 text-blue-400" />
                ) : (
                  <Mail className="h-5 w-5 text-blue-400" />
                )}
              </div>
              <input
                type={isPhoneLogin ? "text" : "email"}
                value={identifier}
                onChange={handleIdentifierChange}
                placeholder={isPhoneLogin ? "Phone number (e.g. 0781234567)" : "Email address"}
                className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-gray-600 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-blue-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full py-4 pl-12 pr-12 bg-white bg-opacity-10 border border-gray-600 rounded-xl text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 pr-4 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 text-blue-400" />
                ) : (
                  <Eye className="h-5 w-5 text-blue-400" />
                )}
              </button>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-600 rounded bg-gray-800"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-300">
                  Remember me
                </label>
              </div>
              <Link 
                to="/password-reset" 
                className="text-sm text-blue-400 hover:text-blue-300 hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 mr-2 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Authenticating...
                </>
              ) : (
                <>
                  <Shield className="h-5 w-5 mr-2" />
                  Login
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
                  Don't have an account?
                </span>
              </div>
            </div>

            {/* Register Link */}
            <div className="text-center">
              <Link 
                to="/signup" 
                className="inline-flex items-center text-blue-400 hover:text-blue-300 font-medium hover:underline"
              >
                Create new account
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

export default Login;