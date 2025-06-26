/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { Phone, Mail, User, ArrowLeft, Check } from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

const AdminEditWorkerDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    status: "accepted",
    phone: ""
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch worker details when component loads
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      setErrors({ form: "No token found. Please login first." });
      return;
    }

    const fetchWorker = async () => {
      try {
        setLoading(true);
        const workerResponse = await axios.get(
          `http://127.0.0.1:8000/learner/${id}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        setFormData({
          first_name: workerResponse.data.first_name,
          last_name: workerResponse.data.last_name,
          email: workerResponse.data.created_by.email,
          status: workerResponse.data.status,
          phone: workerResponse.data.created_by.phone_number || ""
        });
      } catch (error) {
        setErrors({ form: "Error fetching worker data. Please try again." });
      } finally {
        setLoading(false);
      }
    };

    fetchWorker();
  }, [id]);

  // Validate names
  const validateName = (name) => {
    const regex = /^[A-Z][a-zA-Z]*$/;
    return regex.test(name);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      setErrors({ form: "No token found. Please login first." });
      return;
    }

    if (!validateName(formData.first_name)) {
      setErrors({ 
        first_name: "First name must start with a capital letter and contain only letters." 
      });
      return;
    }

    if (!validateName(formData.last_name)) {
      setErrors({ 
        last_name: "Last name must start with a capital letter and contain only letters." 
      });
      return;
    }

    setLoading(true);
    setErrors({});
    setMessage("");

    // Create form data
    const formDataToSend = new FormData();
    formDataToSend.append("first_name", formData.first_name);
    formDataToSend.append("last_name", formData.last_name);
    formDataToSend.append("email", formData.email);
    formDataToSend.append("status", formData.status);

    axios
      .put(`http://127.0.0.1:8000/learner/update/${id}/`, formDataToSend, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      })
      .then(() => {
        setMessage("Learner updated successfully! Redirecting...");
        setTimeout(() => navigate("/admin/worker"), 2000);
      })
      .catch((err) => {
        setErrors({ 
          form: err.response?.data?.message || "Error updating learner." 
        });
      })
      .finally(() => {
        setLoading(false);
      });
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
        {/* Edit Learner Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Update Learner Information
        </h1>

        {/* Edit Learner Form Container */}
        <div className="w-full max-w-2xl bg-white bg-opacity-10 rounded-2xl p-8 shadow-lg border border-white border-opacity-20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Admin Learner Update</h2>
            <p className="text-blue-200">Update learner account information</p>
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

            {/* Personal Information Section */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-blue-300" />
                Personal Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                {/* First Name Input */}
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      name="first_name"
                      value={formData.first_name}
                      onChange={handleChange}
                      placeholder="First Name"
                      className="w-full py-4 pl-4 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      required
                    />
                  </div>
                  {errors.first_name && (
                    <p className="mt-1 text-red-300 text-sm">{errors.first_name}</p>
                  )}
                </div>

                {/* Last Name Input */}
                <div>
                  <div className="relative">
                    <input
                      type="text"
                      name="last_name"
                      value={formData.last_name}
                      onChange={handleChange}
                      placeholder="Last Name"
                      className="w-full py-4 pl-4 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      required
                    />
                  </div>
                  {errors.last_name && (
                    <p className="mt-1 text-red-300 text-sm">{errors.last_name}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Contact Information Section */}
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Mail className="h-5 w-5 text-blue-300" />
                Contact Information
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
                    placeholder="Phone Number"
                    className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    readOnly
                  />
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
                    placeholder="Email Address"
                    className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    required
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Status Selection */}
            <div className="relative mb-6">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-blue-300" />
              </div>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 appearance-none"
                required
              >
                <option value="accepted" className="bg-blue-900">Accepted</option>
                <option value="rejected" className="bg-blue-900">Rejected</option>
              </select>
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
                  Update Learner Account
                </>
              )}
            </button>

            {/* Back to Learners Link */}
            <div className="text-center pt-4">
              <Link 
                to="/admin/worker" 
                className="text-blue-200 hover:text-white flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Learners List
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

export default AdminEditWorkerDetails;