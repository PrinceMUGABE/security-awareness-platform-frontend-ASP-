/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { BookOpen, ArrowLeft, Check, Loader2 } from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

const AdminCreateExam = () => {
  const [trainings, setTrainings] = useState([]);
  const [selectedTraining, setSelectedTraining] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMessage("No token found. Please login first.");
      return;
    }

    const fetchTrainings = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/training/trainings/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTrainings(response.data);
      } catch (error) {
        setErrorMessage("Error fetching trainings. Please try again.");
      }
    };

    fetchTrainings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMessage("No token found. Please login first.");
      return;
    }
  
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
  
    try {
      await axios.post(
        "http://127.0.0.1:8000/exam/create/",
        { training: selectedTraining },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
      setSuccessMessage("Exam created successfully! Redirecting...");
      setTimeout(() => navigate("/admin/exams"), 2000);
    } catch (error) {
      console.error("Error creating exam:", error);
      let message = "Error creating the exam. Please try again.";
      if (error.response && error.response.data && error.response.data.error) {
        message = error.response.data.error;
      }
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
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
        {/* Page Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Create New Exam
        </h1>

        {/* Form Container */}
        <div className="w-full max-w-md bg-white bg-opacity-10 rounded-2xl p-8 shadow-lg border border-white border-opacity-20">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">Exam Creation</h2>
            <p className="text-blue-200">Select a training to create an exam</p>
          </div>

          {/* Error Message */}
          {errorMessage && (
            <div className="p-3 rounded-lg bg-red-600 text-white text-sm mb-4">
              {errorMessage}
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="p-3 rounded-lg bg-green-600 text-white text-sm mb-4">
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Training Selection */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <BookOpen className="h-5 w-5 text-blue-300" />
              </div>
              <select
                id="training"
                name="training"
                value={selectedTraining}
                onChange={(e) => setSelectedTraining(e.target.value)}
                required
                className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 appearance-none"
              >
                <option value="" disabled className="bg-blue-900">Select Training</option>
                {trainings.map((training) => (
                  <option 
                    key={training.id} 
                    value={training.id}
                    className="bg-blue-900"
                  >
                    {training.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg disabled:opacity-50 mt-6 flex items-center justify-center"
            >
              {loading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Creating Exam...
                </>
              ) : (
                <>
                  <Check className="h-5 w-5 mr-2" />
                  Create Exam
                </>
              )}
            </button>

            {/* Back Link */}
            <div className="text-center pt-4">
              <Link 
                to="/admin/exams" 
                className="text-blue-200 hover:text-white flex items-center justify-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Exams List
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

export default AdminCreateExam;