/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import Webcam from "react-webcam";
import { Shield, Camera, ArrowLeft, CheckCircle, XCircle } from "lucide-react";

// Shuffle function remains the same
const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

function CommunityHealthWork_TakeTrainingExam() {
  const { id } = useParams();
  const [questionsData, setQuestionsData] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [examId, setExamId] = useState(null);
  const [imageSrc, setImageSrc] = useState(null);
  const [imageCaptured, setImageCaptured] = useState(false);
  const [trainingName, setTrainingName] = useState("");
  const [marks, setMarks] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resultMessage, setResultMessage] = useState("");
  const [resultColor, setResultColor] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [pictureMatchScore, setPictureMatchScore] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showMatchScore, setShowMatchScore] = useState(false);
  const navigate = useNavigate();

  const storedUserData = localStorage.getItem("userData");
  const userData = storedUserData ? JSON.parse(storedUserData) : null;
  const accessToken = userData ? userData.access_token : null;

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  const webcamRef = useRef(null);

  useEffect(() => {
    const fetchExamByTrainingId = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/exam/training/${id}/`,
          axiosConfig
        );
        const exam = res.data;
        setExamId(exam.exam_id);
        setTrainingName(exam.training_name);
        return exam.exam_id;
      } catch (err) {
        console.error("Error fetching exam for training:", err);
        setLoading(false);
      }
    };

    const fetchQuestionsByExamId = async (examId) => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/exam/${examId}/`,
          axiosConfig
        );

        const shuffledQuestions = shuffleArray(res.data.questions || []);
        const shuffledQuestionsWithChoices = shuffledQuestions.map(question => ({
          ...question,
          choices: shuffleArray(question.choices),
        }));

        setQuestionsData(shuffledQuestionsWithChoices);
      } catch (err) {
        if (err.response && err.response.status === 401) {
          alert("Session expired. Please log in again.");
          navigate("/login");
        } else {
          console.error("Error fetching questions:", err);
        }
      } finally {
        setLoading(false);
      }
    };

    if (accessToken) {
      fetchExamByTrainingId().then((examId) => {
        if (examId) {
          fetchQuestionsByExamId(examId);
        } else {
          setLoading(false);
        }
      });
    } else {
      setLoading(false);
    }
  }, [accessToken, id, navigate]);

  const handleAnswerSelect = (questionId, choiceId) => {
    setSelectedAnswers((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: choiceId,
    }));
  };

  const capture = () => {
    const capturedImageSrc = webcamRef.current.getScreenshot();
    setImageSrc(capturedImageSrc);
    setImageCaptured(true);
  };

  const retakeImage = () => {
    setImageSrc(null);
    setImageCaptured(false);
    setErrorMessage("");
    setPictureMatchScore(null);
    setShowMatchScore(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setPictureMatchScore(null);
    setShowMatchScore(false);

    if (Object.keys(selectedAnswers).length !== questionsData.length) {
      setErrorMessage("Please answer all questions.");
      return;
    }
    if (!imageSrc) {
      setErrorMessage("Please capture your photo.");
      return;
    }

    let correctAnswersCount = 0;
    questionsData.forEach((question) => {
      const correctChoice = question.choices.find(
        (choice) => choice.is_correct
      );
      if (correctChoice && selectedAnswers[question.id] === correctChoice.id) {
        correctAnswersCount++;
      }
    });

    const totalQuestions = questionsData.length;
    const percentage = (correctAnswersCount / totalQuestions) * 100;
    setMarks(percentage);

    const isPassed = percentage >= 80;
    const status = isPassed ? "succeed" : "failed";

    try {
      const response = await fetch(imageSrc);
      const blob = await response.blob();
      const reader = new FileReader();

      reader.readAsDataURL(blob);
      reader.onloadend = async () => {
        const base64String = reader.result.split(",")[1];

        const formData = {
          exam: examId,
          marks: percentage === 0 ? 0 : percentage,
          status: status,
          image: base64String,
        };

        try {
          const response = await axios.post(
            `http://127.0.0.1:8000/result/create/`,
            formData,
            axiosConfig
          );
          setIsSubmitted(true);

          const formattedMatchScore = parseFloat(response.data.match_score).toFixed(2);
          setPictureMatchScore(formattedMatchScore);
          setShowMatchScore(true);

          if (isPassed) {
            setResultMessage(`Congratulations for passing the exam with ${percentage}%! You can now view the award on the certificate panel!`);
            setResultColor("text-green-400");
            // navigate('/learner/myCertificates');
          } else {
            setResultMessage(`Unfortunately, the ${percentage}% marks you have got do not allow you to pass the exam. You can retake the training.`);
            setResultColor("text-red-400");
          }
        } catch (err) {
          if (err.response && err.response.data.error) {
            setErrorMessage(err.response.data.error);
            
            if (err.response.data.match_score !== undefined) {
              const formattedMatchScore = parseFloat(err.response.data.match_score).toFixed(2);
              setPictureMatchScore(formattedMatchScore);
              setShowMatchScore(true);
            }
          } else {
            setErrorMessage("An error occurred while submitting the result.");
          }
          console.error("Error submitting exam result:", err);
        }
      };
    } catch (err) {
      setErrorMessage("Failed to process the captured image. Please try taking the photo again.");
      console.error("Error processing captured image:", err);
    }
  };

  const nextQuestions = () => {
    if (currentQuestionIndex + 2 < questionsData.length) {
      setCurrentQuestionIndex((prevIndex) => prevIndex + 2);
    }
  };

  const previousQuestions = () => {
    if (currentQuestionIndex - 2 >= 0) {
      setCurrentQuestionIndex((prevIndex) => prevIndex - 2);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
      {/* Header */}
      <div className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <Shield className="h-8 w-8 text-white mr-2" />
            <h1 className="text-white text-xl font-bold">Exam Portal</h1>
          </div>
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-200 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center px-4 py-8">
        {loading ? (
          <div className="text-center text-blue-200">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
            <p className="mt-2">Loading exam questions...</p>
          </div>
        ) : (
          <div className="w-full max-w-6xl">
            {/* Exam Title */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-white mb-2">EXAMINATION</h1>
              <h2 className="text-xl text-blue-300">{trainingName}</h2>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-4 mb-6 rounded-lg bg-red-600 text-white text-center">
                {errorMessage}
              </div>
            )}

            {/* Face Recognition Results */}
            {showMatchScore && pictureMatchScore !== null && (
              <div className="mb-6 p-4 rounded-xl bg-blue-800 border border-blue-700">
                <h3 className="text-lg font-semibold text-white mb-2 flex items-center">
                  {parseFloat(pictureMatchScore) >= 0.7 ? (
                    <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-400 mr-2" />
                  )}
                  Face Verification Results
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-blue-100">
                      <span className="font-medium">Match Score:</span> {pictureMatchScore}
                    </p>
                    <p className="text-sm text-blue-200">
                      (Minimum required: 0.70)
                    </p>
                  </div>
                  <div>
                    <p className={parseFloat(pictureMatchScore) >= 0.7 ? "text-green-300" : "text-red-300"}>
                      {parseFloat(pictureMatchScore) >= 0.7 
                        ? "✅ Verification successful" 
                        : "❌ Verification failed - Please retake your photo"}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Exam Instructions */}
            <div className="mb-8 p-6 rounded-xl bg-blue-800 border border-blue-700">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2" />
                Important Instructions
              </h2>
              <ul className="space-y-3 text-blue-100">
                <li className="flex items-start">
                  <span className="inline-block mr-2">•</span>
                  <span>The system will verify your identity through facial recognition. Any mismatch will result in disqualification.</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block mr-2">•</span>
                  <span>A minimum score of 80% is required to pass the exam.</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block mr-2">•</span>
                  <span>Your photo will be securely stored for verification purposes only.</span>
                </li>
                <li className="flex items-start">
                  <span className="inline-block mr-2">•</span>
                  <span>Successful completion will grant you a professional certificate.</span>
                </li>
              </ul>
            </div>

            {/* Result Message */}
            {isSubmitted && (
              <div className={`mb-8 p-6 rounded-xl ${resultColor.includes("green") ? "bg-green-900/50" : "bg-red-900/50"} border ${resultColor.includes("green") ? "border-green-700" : "border-red-700"}`}>
                <p className={`text-lg ${resultColor} font-medium`}>
                  {resultMessage}
                </p>
              </div>
            )}

            {/* Exam Content */}
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Webcam Section */}
              <div className="lg:w-1/3">
                <div className="bg-blue-800/50 border border-blue-700 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <Camera className="h-5 w-5 mr-2" />
                    Identity Verification
                  </h3>
                  {!imageCaptured ? (
                    <div className="space-y-4">
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/png"
                        className="w-full rounded-lg border-2 border-blue-600"
                      />
                      <button
                        type="button"
                        onClick={capture}
                        className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg transition duration-200 flex items-center justify-center"
                      >
                        <Camera className="h-5 w-5 mr-2" />
                        Capture Image
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="relative">
                        <img 
                          src={imageSrc} 
                          alt="Captured" 
                          className="w-full rounded-lg border-2 border-blue-600"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <span className="text-white text-sm bg-black/50 px-2 py-1 rounded">
                            Verification Photo
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={retakeImage}
                        className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-medium rounded-lg transition duration-200"
                      >
                        Retake Photo
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Questions Section */}
              <div className="lg:w-2/3">
                <div className="bg-blue-800/50 border border-blue-700 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-white mb-6 flex items-center">
                    Exam Questions
                  </h3>
                  
                  <form onSubmit={handleSubmit}>
                    {questionsData.slice(currentQuestionIndex, currentQuestionIndex + 2).map((question, index) => (
                      <div key={question.id} className="mb-6 p-4 bg-blue-900/30 rounded-lg border border-blue-700">
                        <h3 className="font-bold text-white mb-3">
                          <span className="text-blue-300 mr-2">{currentQuestionIndex + index + 1}.</span>
                          {question.text}
                        </h3>
                        <div className="space-y-3">
                          {question.choices.map((choice) => (
                            <label 
                              key={choice.id} 
                              className={`flex items-center p-3 rounded-lg cursor-pointer transition ${selectedAnswers[question.id] === choice.id ? 'bg-blue-700 border-blue-500' : 'bg-blue-900/50 border-blue-800 hover:bg-blue-800/30'}`}
                            >
                              <input
                                type="radio"
                                name={question.id}
                                value={choice.id}
                                checked={selectedAnswers[question.id] === choice.id}
                                onChange={() => handleAnswerSelect(question.id, choice.id)}
                                className="h-4 w-4 text-blue-500 border-blue-300 focus:ring-blue-500"
                              />
                              <span className="ml-3 text-blue-100">{choice.text}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Navigation Controls */}
                    <div className="flex justify-between mt-6">
                      <button
                        type="button"
                        onClick={previousQuestions}
                        disabled={currentQuestionIndex === 0}
                        className={`px-6 py-2 rounded-lg font-medium ${currentQuestionIndex === 0 ? 'bg-blue-900/50 text-blue-600 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-600 text-white'}`}
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={nextQuestions}
                        disabled={currentQuestionIndex + 2 >= questionsData.length}
                        className={`px-6 py-2 rounded-lg font-medium ${currentQuestionIndex + 2 >= questionsData.length ? 'bg-blue-900/50 text-blue-600 cursor-not-allowed' : 'bg-blue-700 hover:bg-blue-600 text-white'}`}
                      >
                        Next
                      </button>
                    </div>

                    {/* Submit Button */}
                    {currentQuestionIndex + 2 >= questionsData.length && (
                      <button
                        type="submit"
                        className={`mt-6 w-full py-3 rounded-lg font-semibold text-white transition ${!imageCaptured ? 'bg-gray-600 cursor-not-allowed' : 'bg-green-600 hover:bg-green-500'}`}
                        disabled={!imageCaptured}
                      >
                        Submit Exam
                      </button>
                    )}
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-blue-900 py-6 px-6 text-white">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-blue-200 text-sm">
            © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default CommunityHealthWork_TakeTrainingExam;