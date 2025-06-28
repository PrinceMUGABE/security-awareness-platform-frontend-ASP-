/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowPathIcon, ArrowLeftIcon, CameraIcon, CheckCircleIcon } from "@heroicons/react/20/solid";
import { Shield, User, Camera, RotateCcw } from "lucide-react";
import Webcam from "react-webcam";

const CommunityHealthWork_ApplyNewTraining = () => {
  const token = localStorage.getItem("token");
  console.log("Retrieved user token: ", token);
  const [data, setData] = useState({
    user: "",
  });
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [trainingName, setTrainingName] = useState("");
  const [imageSrc, setImageSrc] = useState(null);
  const [imageCaptured, setImageCaptured] = useState(false);
  const navigate = useNavigate();
  const { trainingId } = useParams();
  const webcamRef = useRef(null);

  // Function to check if trainingId is a valid number
  const isTrainingIdValid = (id) => {
    return id && !isNaN(id);
  };

  useEffect(() => {
    // Ensure the trainingId is valid
    if (!isTrainingIdValid(trainingId)) {
      setErrorMessage("Invalid training ID.");
    } else {
      setErrorMessage("");
      console.log("Training ID from URL:", trainingId);

      // Fetch training information based on trainingId
      axios
        .get(`http://127.0.0.1:8000/training/${trainingId}/`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        })
        .then(response => {
          setTrainingName(response.data.name);
        })
        .catch(err => {
          setErrorMessage("Failed to fetch training information.");
        });
    }
  }, [trainingId, token]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    if (!token) {
      setErrorMessage("No token found. Please login first.");
      return;
    }

    if (!isTrainingIdValid(trainingId)) {
      setErrorMessage("Invalid training ID.");
      return;
    }

    if (!imageSrc) {
      setErrorMessage("Please capture your image before submitting.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    const formData = new FormData();
    formData.append("user", data.user);
    formData.append("training_id", trainingId);

    // Submit the captured image as a base64 string
    if (imageSrc) {
      const base64Image = imageSrc.split(',')[1];
      formData.append("image", base64Image);
    }

    console.log("Submitting data:", {
      user: data.user,
      training_id: trainingId,
      image: imageSrc ? imageSrc : null,
    });

    // Make the API request
    axios.post('http://127.0.0.1:8000/trainingCandidate/create/', formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    })
    .then(() => {
      setSuccessMessage("Training application submitted successfully!");
      setTimeout(() => {
        navigate("/learner/trainings");
      }, 2000);
    })
    .catch((err) => {
      console.error(err);
      // Fixed error message extraction - check for both 'error' and 'detail'
      const errorMsg = err.response?.data?.error || 
                      err.response?.data?.detail || 
                      err.response?.data?.message ||
                      "An unexpected error occurred.";
      setErrorMessage(errorMsg);
    })
    .finally(() => {
      setLoading(false);
    });
  };

  // Capture image function
  const capture = () => {
    const capturedImageSrc = webcamRef.current.getScreenshot();
    setImageSrc(capturedImageSrc);
    setImageCaptured(true);
  };

  // Retake image function
  const retakeImage = () => {
    setImageSrc(null);
    setImageCaptured(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header */}
      <header className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-white mr-3" />
            <h1 className="text-white text-xl font-bold">Training Application Portal</h1>
          </div>
          <Link 
            to="/learner/trainings"
            className="text-blue-300 hover:text-white flex items-center gap-2 transition-colors"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to Trainings
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-8 py-12">
        {/* Page Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 text-center">
          Apply for Training
        </h1>
        <p className="text-blue-200 mb-8 text-center max-w-md">
          Complete your training application by capturing your verification photo
        </p>

        {/* Form Container */}
        <div className="w-full max-w-lg bg-white bg-opacity-10 rounded-2xl p-8 shadow-lg border border-white border-opacity-20">
          
          {/* Error Message */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-xl bg-red-600 bg-opacity-90 text-white">
              <div className="flex items-center">
                <svg className="h-5 w-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">{errorMessage}</span>
              </div>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mb-6 p-4 rounded-xl bg-green-600 bg-opacity-90 text-white">
              <div className="flex items-center">
                <CheckCircleIcon className="h-5 w-5 mr-2" />
                <span className="font-medium">{successMessage}</span>
              </div>
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* Training Information */}
            <div>
              <label className="block text-sm font-medium text-blue-200 mb-2">
                Selected Training
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-blue-300" />
                </div>
                <input
                  type="text"
                  value={trainingName}
                  readOnly
                  className="w-full py-4 pl-12 pr-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                />
              </div>
            </div>

            {/* Webcam Section */}
            <div className="space-y-4">
              <label className="block text-sm font-medium text-blue-200">
                Verification Photo
              </label>
              
              <div className="bg-white bg-opacity-5 rounded-xl p-6 border border-white border-opacity-20">
                {!imageCaptured ? (
                  <div className="space-y-4">
                    <div className="relative">
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/png"
                        className="w-full rounded-lg border-2 border-blue-400 border-opacity-50"
                        videoConstraints={{
                          width: 400,
                          height: 300,
                          facingMode: "user"
                        }}
                      />
                      <div className="absolute inset-0 rounded-lg border-2 border-dashed border-blue-300 border-opacity-50 flex items-center justify-center pointer-events-none">
                        <div className="bg-black bg-opacity-50 rounded-lg px-3 py-1">
                          <span className="text-white text-sm">Position your face in the frame</span>
                        </div>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={capture}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <Camera className="h-5 w-5" />
                      Capture Photo
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="text-center">
                      <p className="text-green-300 text-sm mb-3 flex items-center justify-center gap-2">
                        <CheckCircleIcon className="h-4 w-4" />
                        Photo captured successfully
                      </p>
                      <img 
                        src={imageSrc} 
                        alt="Captured verification" 
                        className="w-full max-w-sm mx-auto rounded-lg border-2 border-green-400 border-opacity-50"
                      />
                    </div>
                    
                    <button
                      type="button"
                      onClick={retakeImage}
                      className="w-full py-3 bg-yellow-600 hover:bg-yellow-700 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
                    >
                      <RotateCcw className="h-5 w-5" />
                      Retake Photo
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !imageCaptured}
              className="w-full py-4 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:opacity-50 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <ArrowPathIcon className="h-5 w-5 animate-spin" />
                  Submitting Application...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="h-5 w-5" />
                  Submit Application
                </>
              )}
            </button>

            {/* Helper Text */}
            <div className="text-center">
              <p className="text-blue-200 text-sm">
                Make sure your face is clearly visible and well-lit for verification
              </p>
            </div>
          </form>
        </div>

        {/* Additional Info */}
        <div className="mt-8 text-center max-w-md">
          <p className="text-blue-200 text-sm">
            Your photo will be used for identity verification during the training session.
            All data is processed securely and in compliance with privacy regulations.
          </p>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-6 px-6 text-white mt-auto">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-200 text-sm">
            © {new Date().getFullYear()} Training Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default CommunityHealthWork_ApplyNewTraining;