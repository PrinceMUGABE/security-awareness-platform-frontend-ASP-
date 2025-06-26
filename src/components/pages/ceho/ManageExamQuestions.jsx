/* eslint-disable react/jsx-no-undef */
/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { 
  Eye, 
  Edit, 
  Trash2, 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight,
  Check,
  X,
  List,
  ArrowLeft,
  Loader2
} from "lucide-react";
import NCSALogo from "../../../assets/pictures/Logo.png";

function AdminManageExamQuestions() {
  const { id } = useParams();
  const [questionsData, setQuestionsData] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [questionsPerPage] = useState(5);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    choices: [{ text: '', is_correct: false }]
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const storedUserData = localStorage.getItem("userData");
  const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

  useEffect(() => {
    if (!accessToken) {
      alert("Unauthorized! Please log in again.");
      navigate("/login");
    }
  }, [accessToken, navigate]);

  const axiosConfig = {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  };

  const handleFetchQuestions = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`http://127.0.0.1:8000/exam/${id}/`, axiosConfig);
      setQuestionsData(res.data.questions || []);
      setError("");
    } catch (err) {
      if (err.response && err.response.status === 401) {
        navigate("/login");
      } else {
        setError("Error fetching questions. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      handleFetchQuestions();
    }
  }, [accessToken]);

  const handleDeleteQuestion = async (questionId) => {
    const confirmDelete = window.confirm("Do you want to delete this question?");
    if (confirmDelete) {
      try {
        const res = await axios.delete(
          `http://127.0.0.1:8000/exam/question/delete/${questionId}/`, 
          axiosConfig
        );
        if (res.status === 204) {
          setQuestionsData(prev => prev.filter(q => q.id !== questionId));
          setSuccess("Question deleted successfully!");
          setTimeout(() => setSuccess(""), 3000);
        }
      } catch (err) {
        setError("Failed to delete question");
      }
    }
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const filteredQuestions = questionsData.filter(
    (question) => question.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const indexOfLastQuestion = currentPage * questionsPerPage;
  const indexOfFirstQuestion = indexOfLastQuestion - questionsPerPage;
  const currentQuestions = filteredQuestions.slice(indexOfFirstQuestion, indexOfLastQuestion);
  const totalPages = Math.ceil(filteredQuestions.length / questionsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const toggleModal = () => {
    setShowModal(!showModal);
    setNewQuestion({ text: '', choices: [{ text: '', is_correct: false }] });
    setError("");
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewQuestion(prev => ({ ...prev, [name]: value }));
  };

  const handleChoiceChange = (index, e) => {
    const { name, value, checked } = e.target;
    const updatedChoices = [...newQuestion.choices];
    
    if (name === "is_correct") {
      // Ensure only one correct answer
      updatedChoices.forEach((choice, i) => {
        choice.is_correct = i === index ? checked : false;
      });
    } else {
      updatedChoices[index].text = value;
    }
    
    setNewQuestion(prev => ({ ...prev, choices: updatedChoices }));
  };

  const addChoice = () => {
    if (newQuestion.choices.length < 5) {
      setNewQuestion(prev => ({
        ...prev,
        choices: [...prev.choices, { text: '', is_correct: false }]
      }));
    }
  };

  const removeChoice = (index) => {
    if (newQuestion.choices.length > 1) {
      const updatedChoices = newQuestion.choices.filter((_, i) => i !== index);
      setNewQuestion(prev => ({ ...prev, choices: updatedChoices }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/exam/${id}/add-question/`, 
        {
          text: newQuestion.text,
          choices: newQuestion.choices
        }, 
        axiosConfig
      );
      
      if (response.status === 201) {
        setSuccess("Question added successfully!");
        setShowModal(false);
        handleFetchQuestions();
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (error) {
      setError(error.response?.data?.message || "Failed to add question");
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
      <div className="relative z-10 flex flex-col items-center px-8 py-12">
        {/* Page Title */}
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-8 text-center">
          Manage Exam Questions
        </h1>

        {/* Content Container */}
        <div className="w-full max-w-6xl">
          {/* Messages */}
          {error && (
            <div className="p-3 rounded-lg bg-red-600 text-white text-sm mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 rounded-lg bg-green-600 text-white text-sm mb-4">
              {success}
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex items-center gap-4">
              <Link 
                to="/admin/exams" 
                className="text-blue-200 hover:text-white flex items-center gap-2 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Exams
              </Link>
              
              <button 
                onClick={toggleModal}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Create New Question
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search questions..."
                value={searchQuery}
                onChange={handleSearchChange}
                className="pl-10 pr-4 py-2 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300 w-full md:w-64"
              />
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-blue-300" />
            </div>
          </div>

          {/* Questions List */}
          <div className="bg-white bg-opacity-10 rounded-xl shadow-lg border border-white border-opacity-20 p-6">
            {loading && questionsData.length === 0 ? (
              <div className="flex justify-center items-center h-40">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            ) : currentQuestions.length > 0 ? (
              currentQuestions.map((question, index) => (
                <div 
                  key={question.id} 
                  className="bg-white bg-opacity-5 rounded-lg p-6 mb-4 border border-white border-opacity-10 hover:border-opacity-30 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="mb-3">
                        <span className="text-blue-300 font-medium">Question {indexOfFirstQuestion + index + 1}:</span>
                        <p className="text-white mt-1">{question.text}</p>
                      </div>
                      
                      <div className="mb-3">
                        <span className="text-blue-300 font-medium">Choices:</span>
                        <ul className="mt-1 space-y-1">
                          {question.choices.map((choice, choiceIndex) => (
                            <li key={choice.id} className="flex items-start">
                              <span className="text-blue-200 mr-2">
                                {String.fromCharCode(97 + choiceIndex)})
                              </span>
                              <span className={`${choice.is_correct ? 'text-green-300 font-medium' : 'text-white'}`}>
                                {choice.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      <div>
                        <span className="text-blue-300 font-medium">Correct Answer:</span>
                        <p className="text-green-300 mt-1">
                          {question.choices.find(c => c.is_correct)?.text || "Not specified"}
                        </p>
                      </div>
                    </div>
                    
                    <button
                      onClick={() => handleDeleteQuestion(question.id)}
                      className="text-red-300 hover:text-red-100 transition-colors p-2"
                      title="Delete Question"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center p-8 text-blue-200">
                No questions found
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-6">
                <nav className="flex items-center gap-1">
                  <button
                    onClick={() => paginate(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={i}
                        onClick={() => paginate(pageNum)}
                        className={`px-4 py-2 rounded-lg border ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'border-white border-opacity-20 hover:bg-white hover:bg-opacity-10'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className={`p-2 rounded-lg border border-white border-opacity-20 ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white hover:bg-opacity-10'}`}
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Question Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white bg-opacity-10 backdrop-blur-lg rounded-2xl p-6 w-full max-w-2xl border border-white border-opacity-20 shadow-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-white">Create New Question</h2>
              <button 
                onClick={toggleModal}
                className="text-blue-200 hover:text-white"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-blue-200 mb-2">Question Text</label>
                <textarea
                  name="text"
                  value={newQuestion.text}
                  onChange={handleInputChange}
                  className="w-full bg-white bg-opacity-10 border border-white border-opacity-30 rounded-xl p-4 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  rows={3}
                  required
                />
              </div>
              
              <div>
                <label className="block text-blue-200 mb-2">Choices</label>
                <div className="space-y-3">
                  {newQuestion.choices.map((choice, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex-1 flex items-center gap-2">
                        <span className="text-blue-200 w-6">{String.fromCharCode(97 + index)})</span>
                        <input
                          type="text"
                          value={choice.text}
                          onChange={(e) => handleChoiceChange(index, e)}
                          className="flex-1 bg-white bg-opacity-10 border border-white border-opacity-30 rounded-lg p-2 text-white placeholder-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-300"
                          placeholder={`Choice ${index + 1}`}
                          required
                        />
                      </div>
                      
                      <label className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer ${choice.is_correct ? 'bg-green-600 bg-opacity-30' : 'bg-white bg-opacity-5 hover:bg-opacity-10'}`}>
                        <input
                          type="checkbox"
                          checked={choice.is_correct}
                          onChange={(e) => handleChoiceChange(index, e)}
                          name="is_correct"
                          className="hidden"
                        />
                        <Check className={`h-4 w-4 ${choice.is_correct ? 'text-green-300' : 'text-blue-200'}`} />
                        <span className="text-sm">Correct</span>
                      </label>
                      
                      {newQuestion.choices.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeChoice(index)}
                          className="p-2 text-red-300 hover:text-red-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                {newQuestion.choices.length < 5 && (
                  <button
                    type="button"
                    onClick={addChoice}
                    className="mt-3 text-blue-300 hover:text-blue-100 flex items-center gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Add Choice
                  </button>
                )}
              </div>
              
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={toggleModal}
                  className="px-4 py-2 bg-white bg-opacity-10 hover:bg-opacity-20 text-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow flex items-center gap-2 transition-colors disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      Create Question
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
}

export default AdminManageExamQuestions;