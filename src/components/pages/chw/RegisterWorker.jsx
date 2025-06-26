/* eslint-disable react/display-name */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useState, useRef } from "react";
import { Camera, X, Check, ArrowLeft, User, Home, RefreshCw, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Mock Webcam component since react-webcam isn't available in this environment
// In your actual project, you would import: import Webcam from "react-webcam";
const Webcam = React.forwardRef(({ audio = false, screenshotFormat = "image/jpeg", className, ...props }, ref) => {
  const videoRef = useRef(null);
  const [stream, setStream] = useState(null);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    const startCamera = async () => {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user' }, 
          audio: audio 
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err) {
        setError(err);
      }
    };

    startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [audio]);

  React.useImperativeHandle(ref, () => ({
    getScreenshot: () => {
      if (!videoRef.current) return null;
      
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      
      const ctx = canvas.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0);
      
      return canvas.toDataURL(screenshotFormat);
    }
  }));

  if (error) {
    return (
      <div className={`${className} bg-gray-200 flex items-center justify-center`}>
        <p className="text-red-500">Camera Error: {error.message}</p>
      </div>
    );
  }

  return (
    <video
      ref={videoRef}
      className={className}
      autoPlay
      muted
      playsInline
      style={{ transform: 'scaleX(-1)' }}
    />
  );
});

const EnhancedCameraRegistration = () => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    middle_name: "",

  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isRedirecting, setIsRedirecting] = useState(false);
  const navigate = useNavigate();
  
  // Webcam states
  const [capturedImage, setCapturedImage] = useState(null);
  const [imageCaptured, setImageCaptured] = useState(false);
  
  const webcamRef = useRef(null);



  // Go back to previous page
  const goBack = () => {
    // In your actual app, use: navigate(-1) or window.history.back()
    window.history.back();
  };

  // Capture photo function
  const capture = () => {
    const capturedImageSrc = webcamRef.current.getScreenshot();
    setCapturedImage(capturedImageSrc);
    setImageCaptured(true);
  };

  // Retake image function
  const retakeImage = () => {
    setCapturedImage(null);
    setImageCaptured(false);
  };

  // Form validation
  const validateForm = () => {
    const requiredFields = ['first_name', 'last_name'];
    const missingFields = [];

    requiredFields.forEach(field => {
      if (!formData[field] || !formData[field].trim()) {
        missingFields.push(field.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()));
      }
    });

    if (!capturedImage) {
      missingFields.push('Profile Picture');
    }

    if (missingFields.length > 0) {
      setError(`Missing required fields: ${missingFields.join(', ')}`);
      return false;
    }


    return true;
  };

  // Form submission
  const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) {
    return;
  }
  
  setLoading(true);
  setError("");
  setSuccess("");
  
  try {
    const token = localStorage.getItem("token");
    
    if (!token) {
      setError("Authentication required. Please login first.");
      setLoading(false);
      return;
    }

    // Prepare form data for API
    const apiData = {
      first_name: formData.first_name.trim(),
      last_name: formData.last_name.trim(),
      middle_name: formData.middle_name.trim() || null,
      picture_data: capturedImage
    };

    const response = await fetch('http://127.0.0.1:8000/learner/register-learner/', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(apiData)
    });

    const responseData = await response.json();

    if (response.ok) {
      setSuccess(responseData.message || 'Learner profile created successfully!');
      
      // Reset form
      setFormData({
        first_name: "",
        last_name: "",
        middle_name: "",
      });
      setCapturedImage(null);
      setImageCaptured(false);
      
      // Start redirect process
      setIsRedirecting(true);
      
      // Navigate to dashboard after short delay
      setTimeout(() => {
        navigate('/learner');
      }, 2000);
      
    } else {
      // Handle API errors
      if (responseData.error) {
        setError(responseData.error);
      } else if (responseData.detail) {
        setError(responseData.detail);
      } else {
        setError('Registration failed. Please try again.');
      }
      setIsRedirecting(false);
    }
    
  } catch (err) {
    console.error('Registration error:', err);
    
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      setError('Network error. Please check your connection and try again.');
    } else {
      setError(`Registration failed: ${err.message || 'Unknown error occurred'}`);
    }
    setIsRedirecting(false);
  } finally {
    setLoading(false);
  }
};

  // Handle input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (error) {
      setError("");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 p-4 md:p-8">
      <div className="max-w-2xl mx-auto">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={goBack}
            className="flex items-center gap-2 text-blue-200 hover:text-white transition-colors py-2 px-3 rounded-lg hover:bg-white hover:bg-opacity-10"
            disabled={loading || isRedirecting}
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="hidden sm:inline">Back</span>
          </button>
          
          <h1 className="text-2xl md:text-3xl font-bold text-white text-center flex-1">
            Learner Registration
          </h1>
          
          <div className="w-16"></div> {/* Spacer for centering */}
        </div>

        <div className="bg-white bg-opacity-10 rounded-2xl p-6 md:p-8 shadow-lg border border-white border-opacity-20">
          <div className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="p-4 rounded-lg bg-red-600/20 border border-red-500 text-red-300 flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Registration Error</p>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="p-4 rounded-lg bg-green-600/20 border border-green-500 text-green-300 flex items-start space-x-3">
                <Check className="h-5 w-5 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium">Success!</p>
                  <p className="text-sm mt-1">{success}</p>
                  {isRedirecting && (
                    <div className="flex items-center gap-2 mt-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <p className="text-xs opacity-75">Redirecting to dashboard...</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Form Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleInputChange}
                placeholder="First Name *"
                className="w-full py-3 px-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                required
                disabled={loading || isRedirecting}
              />
              <input
                type="text"
                name="middle_name"
                value={formData.middle_name}
                onChange={handleInputChange}
                placeholder="Middle Name"
                className="w-full py-3 px-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                disabled={loading || isRedirecting}
              />
            </div>

            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleInputChange}
              placeholder="Last Name *"
              className="w-full py-3 px-4 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
              required
              disabled={loading || isRedirecting}
            />



            {/* Camera Section */}
            <div>
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <Camera className="h-5 w-5 text-blue-300" />
                Profile Picture *
              </h3>
              
              <div className="flex flex-col items-center">
                {!imageCaptured ? (
                  <>
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/png"
                      className="w-full max-w-md h-64 rounded-xl border-2 border-blue-400 object-cover"
                    />
                    <button
                      type="button"
                      onClick={capture}
                      disabled={loading || isRedirecting}
                      className="mt-4 flex justify-center items-center py-3 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Camera className="mr-2 h-5 w-5" />
                      Capture Profile Picture
                    </button>
                  </>
                ) : (
                  <div className="w-full max-w-md">
                    <p className="text-white mb-2 text-center">Profile Picture Captured:</p>
                    <div className="relative rounded-xl overflow-hidden border-2 border-green-400">
                      <img 
                        src={capturedImage} 
                        alt="Captured profile" 
                        className="w-full h-64 object-cover"
                        style={{ transform: 'scaleX(-1)' }}
                      />
                      <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded">
                        ✓ CAPTURED
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={retakeImage}
                      disabled={loading || isRedirecting}
                      className="mt-4 w-full flex justify-center items-center py-3 px-6 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl transition shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <RefreshCw className="mr-2 h-5 w-5" />
                      Retake Picture
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Required Fields Notice */}
            <div className="text-blue-200 text-sm">
              <p>* Required fields</p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={goBack}
                disabled={loading || isRedirecting}
                className="flex-1 py-3 px-4 bg-gray-600 hover:bg-gray-700 text-white font-semibold rounded-xl transition shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Cancel
              </button>

              <button
                type="submit"
                onClick={handleSubmit}
                disabled={loading || isRedirecting}
                className="flex-1 py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition shadow hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <RefreshCw className="animate-spin h-5 w-5 mr-2" />
                    Creating Profile...
                  </div>
                ) : isRedirecting ? (
                  <div className="flex items-center justify-center">
                    <RefreshCw className="animate-spin h-5 w-5 mr-2" />
                    Redirecting...
                  </div>
                ) : (
                  <>
                    <Check className="inline mr-2 h-5 w-5" />
                    Register as Learner
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedCameraRegistration;