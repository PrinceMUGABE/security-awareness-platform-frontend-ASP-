/* eslint-disable no-unused-vars */
import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Loader2, ChevronLeft, ChevronRight, Shield, BookOpen, CheckCircle, BarChart2 } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import * as pdfjsLib from "pdfjs-dist";

const CommunityHealthWork_ViewTrainingDetails = () => {
  const { id: trainingId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [currentModulePage, setCurrentModulePage] = useState(0);
  const [progressData, setProgressData] = useState(null);
  const [candidateId, setCandidateId] = useState(null);

  const fetchTrainingData = useCallback(async () => {
    if (!trainingId) {
      setErrorMessage("Training ID is required");
      return;
    }

    const token = localStorage.getItem("token");
    if (!token) {
      setErrorMessage("No token found. Please login first.");
      return;
    }

    setLoading(true);
    try {
      // Fetch candidate data
      const candidatesResponse = await fetch(
        "http://127.0.0.1:8000/trainingCandidate/my_trainings/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!candidatesResponse.ok) {
        throw new Error(`Failed to fetch candidate data: ${candidatesResponse.status}`);
      }

      const candidatesData = await candidatesResponse.json();
      const candidateForTraining = candidatesData.find(
        (candidate) => candidate.training.id === parseInt(trainingId)
      );

      if (!candidateForTraining) {
        throw new Error("You are not registered for this training");
      }

      setCandidateId(candidateForTraining.id);

      // Fetch training details
      const trainingResponse = await fetch(
        `http://127.0.0.1:8000/trainingCandidate/${candidateForTraining.id}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!trainingResponse.ok) {
        throw new Error(`Failed to fetch training data: ${trainingResponse.status}`);
      }

      const trainingData = await trainingResponse.json();
      setData(trainingData);

      // Fetch progress data
      const progressResponse = await fetch(
        `http://127.0.0.1:8000/learning-progress/training/${trainingId}/progress/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!progressResponse.ok) {
        throw new Error(`Failed to fetch progress data: ${progressResponse.status}`);
      }

      const progressJson = await progressResponse.json();
      console.log("Training Learning progress: ", progressJson);
      setProgressData(progressJson);

      // Find the first incomplete module or default to first module
      if (progressJson.module_completions && trainingData.training.modules) {
        const firstIncompleteModule = trainingData.training.modules.find(module => {
          const completion = progressJson.module_completions.find(mc => mc.module === module.id);
          return !completion || !completion.is_completed;
        });

        if (firstIncompleteModule) {
          const firstIncompleteIndex = trainingData.training.modules.findIndex(
            m => m.id === firstIncompleteModule.id
          );
          if (firstIncompleteIndex >= 0) {
            setCurrentModulePage(firstIncompleteIndex);
          }
        }
      }

    } catch (error) {
      setErrorMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  }, [trainingId]);

  useEffect(() => {
    fetchTrainingData();
  }, [fetchTrainingData]);

  const handleMarkAsCompleted = async (moduleId) => {
    if (!candidateId) return;
    
    const token = localStorage.getItem("token");
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/learning-progress/module-completion/`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ module_id: moduleId, is_completed: true })
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        console.log("Failed to mark module as completed", errorData);
        throw new Error("Failed to mark module as completed");
      }

      const result = await response.json();
      
      // Update progress data - update the specific module completion
      setProgressData(prev => {
        const updatedModuleCompletions = prev.module_completions.map(mc => 
          mc.module === moduleId 
            ? { ...mc, is_completed: true, completed_at: new Date().toISOString() }
            : mc
        );

        return {
          ...prev,
          module_completions: updatedModuleCompletions,
          completed_modules: result.completed_modules,
          progress_percentage: result.progress_percentage
        };
      });

      // Auto-navigate to next incomplete module if available
      if (data?.training?.modules) {
        // Find next incomplete module
        const nextIncompleteModule = data.training.modules.find((module, index) => {
          if (index <= currentModulePage) return false; // Skip current and previous modules
          const completion = progressData.module_completions.find(mc => mc.module === module.id);
          return !completion || !completion.is_completed;
        });

        if (nextIncompleteModule) {
          const nextIncompleteIndex = data.training.modules.findIndex(
            m => m.id === nextIncompleteModule.id
          );
          if (nextIncompleteIndex >= 0) {
            setCurrentModulePage(nextIncompleteIndex);
          }
        }
      }

    } catch (error) {
      console.error("Error marking module as completed:", error);
      setErrorMessage("Failed to mark module as completed. Please try again.");
    }
  };

  const handleTakeExam = useCallback(() => {
    if (data?.training?.id) {
      navigate(`/learner/takeExam/${data.training.id}`);
    }
  }, [data, navigate]);

  const renderMaterial = useCallback((material) => {
    const fileExtension = material.file.split(".").pop().toLowerCase();
    const materialFileUrl = `http://127.0.0.1:8000${material.file}`;

    if (fileExtension === "pdf") {
      return (
        <div className="bg-blue-900/10 border border-blue-900/20 rounded-lg p-4 hover:bg-blue-900/20 transition-colors">
          <a
            href={materialFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-100 hover:text-white flex items-center gap-2"
          >
            <BookOpen className="h-5 w-5" />
            <span>Open PDF: {material.file.split("/").pop()}</span>
          </a>
        </div>
      );
    } else if (["mp4", "webm", "ogg"].includes(fileExtension)) {
      return (
        <div className="bg-blue-900/10 rounded-lg overflow-hidden border border-blue-900/20">
          <video 
            src={materialFileUrl} 
            controls 
            className="w-full"
          >
            Your browser does not support the video tag.
          </video>
        </div>
      );
    } else {
      return (
        <div className="bg-blue-900/10 border border-blue-900/20 rounded-lg p-4 hover:bg-blue-900/20 transition-colors">
          <a
            href={materialFileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-100 hover:text-white flex items-center gap-2"
          >
            <BookOpen className="h-5 w-5" />
            <span>Download: {material.file.split("/").pop()}</span>
          </a>
        </div>
      );
    }
  }, []);

  const currentModule = useMemo(
    () => data?.training?.modules?.[currentModulePage],
    [data, currentModulePage]
  );

  const isModuleCompleted = useMemo(() => {
    if (!progressData?.module_completions || !currentModule) return false;
    const completion = progressData.module_completions.find(mc => mc.module === currentModule.id);
    return completion?.is_completed || false;
  }, [progressData, currentModule]);

  const allModulesCompleted = useMemo(() => {
    if (!progressData?.module_completions || !data?.training?.modules) return false;
    return data.training.modules.every(module => {
      const completion = progressData.module_completions.find(mc => mc.module === module.id);
      return completion?.is_completed;
    });
  }, [progressData, data]);

  const isFirstModule = currentModulePage === 0;
  const isLastModule = currentModulePage >= (data?.training?.modules?.length || 0) - 1;

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
        <Loader2 className="animate-spin h-12 w-12 text-blue-300" />
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gradient-to-b from-blue-900 to-blue-950">
        <div className="bg-red-600/90 text-white p-6 rounded-xl max-w-md mx-4">
          <p className="text-center">{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (!data || !progressData) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <Shield className="h-12 w-12 text-blue-300" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            {data?.training?.name || "Training Details"}
          </h2>
          <p className="text-blue-200">
            {data?.training?.description || "Community Health Work Training Program"}
          </p>
          
          {/* Progress Bar */}
          <div className="mt-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-blue-300">
                Progress: {Math.round(parseFloat(progressData.progress_percentage || 0))}%
              </span>
              <span className="text-sm font-medium text-blue-300">
                {progressData.completed_modules} of {progressData.total_modules} modules completed
              </span>
            </div>
            <div className="w-full bg-blue-900/30 rounded-full h-4">
              <div 
                className="bg-blue-500 h-4 rounded-full transition-all duration-500" 
                style={{ width: `${Math.round(parseFloat(progressData.progress_percentage || 0))}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Module Content */}
        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl shadow-xl overflow-hidden">
          {currentModule ? (
            <div className="p-6 sm:p-8">
              {/* Module Header */}
              <div className="text-center mb-8">
                <h3 className="text-2xl font-semibold text-white mb-1">
                  Module {currentModulePage + 1}: {currentModule.name}
                </h3>
                <div className="flex justify-center">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    isModuleCompleted 
                      ? "bg-green-500/20 text-green-300" 
                      : "bg-blue-500/20 text-blue-300"
                  }`}>
                    {isModuleCompleted ? "Completed" : "In Progress"}
                  </span>
                </div>
              </div>

              {/* Module Description */}
              <div className="prose max-w-none mb-8">
                <div className="bg-blue-900/20 rounded-lg p-4 border border-blue-900/30">
                  <h4 className="text-blue-100 font-medium mb-2">Description:</h4>
                  <p className="text-white/90">{currentModule.description}</p>
                </div>
              </div>

              {/* Materials Section */}
              {currentModule.materials?.length > 0 && (
                <div className="mb-8">
                  <h4 className="text-blue-100 font-medium mb-4 text-center">Learning Materials</h4>
                  <div className="space-y-3">
                    {currentModule.materials.map((material, index) => (
                      <div key={index}>{renderMaterial(material)}</div>
                    ))}
                  </div>
                </div>
              )}

              {/* Navigation Controls */}
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                <button
                  onClick={() => setCurrentModulePage((prev) => Math.max(prev - 1, 0))}
                  disabled={isFirstModule}
                  className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${
                    isFirstModule
                      ? "bg-gray-700/50 text-gray-500 cursor-not-allowed"
                      : "bg-blue-700 hover:bg-blue-600 text-white"
                  }`}
                >
                  <ChevronLeft className="h-5 w-5" />
                  Previous
                </button>

                {/* Conditional button rendering */}
                {!allModulesCompleted && (
                  <button
                    onClick={() => handleMarkAsCompleted(currentModule.id)}
                    disabled={isModuleCompleted}
                    className={`px-6 py-3 rounded-lg flex items-center gap-2 ${
                      isModuleCompleted
                        ? "bg-green-600/50 text-green-200 cursor-not-allowed"
                        : "bg-green-600 hover:bg-green-500 text-white"
                    } transition-colors`}
                  >
                    {isModuleCompleted ? (
                      <>
                        <CheckCircle className="h-5 w-5" />
                        Completed
                      </>
                    ) : (
                      "Mark as Completed"
                    )}
                  </button>
                )}

                {allModulesCompleted && (
                  <button
                    onClick={handleTakeExam}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-lg transition-colors shadow-lg hover:shadow-blue-600/30 flex items-center gap-2"
                  >
                    <BarChart2 className="h-5 w-5" />
                    Take Final Exam
                  </button>
                )}

                <button
                  onClick={() => setCurrentModulePage((prev) => Math.min(prev + 1, data.training.modules.length - 1))}
                  disabled={isLastModule}
                  className={`px-4 py-3 rounded-lg flex items-center gap-2 transition-colors ${
                    isLastModule
                      ? "bg-gray-700/50 text-gray-500 cursor-not-allowed"
                      : "bg-blue-700 hover:bg-blue-600 text-white"
                  }`}
                >
                  Next
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-6 text-center text-blue-200">
              No modules available for this training.
            </div>
          )}
        </div>

        {/* Bottom Exam Button - Only show if all modules completed and not in navigation */}
        {allModulesCompleted && (
          <div className="mt-8 text-center">
            <div className="bg-green-600/20 border border-green-600/30 rounded-lg p-4 mb-4">
              <p className="text-green-300 font-medium">
                🎉 Congratulations! You have completed all modules in this training.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityHealthWork_ViewTrainingDetails;