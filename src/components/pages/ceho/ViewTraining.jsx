/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  File,
  Image,
  Upload,
  X,
  Check,
  Edit,
  Trash2,
  Download,
  Plus,
  ChevronDown,
  ChevronUp,
  Eye,
  Video,
} from "lucide-react";

const AdminViewTraining = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [training, setTraining] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [expandedModules, setExpandedModules] = useState([]);
  const [editMode, setEditMode] = useState({
    training: false,
    modules: {},
  });
  const [editData, setEditData] = useState({
    name: "",
    description: "",
    picture: null,
    picturePreview: null,
  });

  useEffect(() => {
    const fetchTraining = async () => {
      try {
        const response = await axios.get(
          `http://127.0.0.1:8000/training/${id}/`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );
        setTraining(response.data);
        setEditData({
          name: response.data.name,
          description: response.data.description || "",
          picture: null,
          picturePreview: response.data.picture_data
            ? `data:image/jpeg;base64,${response.data.picture_data}`
            : null,
        });
        setLoading(false);
      } catch (err) {
        setError(
          err.response?.data?.error || "Failed to fetch training details"
        );
        setLoading(false);
      }
    };

    fetchTraining();
  }, [id]);

  const toggleModuleExpand = (moduleId) => {
    setExpandedModules((prev) =>
      prev.includes(moduleId)
        ? prev.filter((id) => id !== moduleId)
        : [...prev, moduleId]
    );
  };

  const handleTrainingEdit = () => {
    setEditMode((prev) => ({ ...prev, training: !prev.training }));
  };

  const handleTrainingChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData((prev) => ({
          ...prev,
          picture: file,
          picturePreview: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleModuleEdit = (moduleId) => {
    setEditMode((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [moduleId]: !prev.modules[moduleId],
      },
    }));
  };

  const handleModuleChange = (moduleId, e) => {
    const { name, value } = e.target;
    setTraining((prev) => ({
      ...prev,
      modules: prev.modules.map((module) =>
        module.id === moduleId ? { ...module, [name]: value } : module
      ),
    }));
  };

  const handleMaterialUpload = async (moduleId, e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("materials", file));

      const response = await axios.post(
        `http://127.0.0.1:8000/training/modules/${moduleId}/materials/upload/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updatedResponse = await axios.get(
        `http://127.0.0.1:8000/training/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setTraining(updatedResponse.data);
      setSuccess("Materials uploaded successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to upload materials");
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm("Are you sure you want to delete this material?"))
      return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/training/materials/${materialId}/delete/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const updatedResponse = await axios.get(
        `http://127.0.0.1:8000/training/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setTraining(updatedResponse.data);
      setSuccess("Material deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete material");
    }
  };

  const handleAddModule = async () => {
    try {
      const response = await axios.post(
        `http://127.0.0.1:8000/training/${id}/modules/create/`,
        {
          name: "New Module",
          description: "",
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const updatedResponse = await axios.get(
        `http://127.0.0.1:8000/training/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setTraining(updatedResponse.data);
      setSuccess("Module added successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to add module");
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this module and all its materials?"
      )
    )
      return;

    try {
      await axios.delete(
        `http://127.0.0.1:8000/training/modules/${moduleId}/delete/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const updatedResponse = await axios.get(
        `http://127.0.0.1:8000/training/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setTraining(updatedResponse.data);
      setSuccess("Module deleted successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to delete module");
    }
  };

  const handleSaveTraining = async () => {
    try {
      const formData = new FormData();
      formData.append("name", editData.name);
      formData.append("description", editData.description);
      if (editData.picture) {
        formData.append("picture_data", editData.picture);
      }

      await axios.put(
        `http://127.0.0.1:8000/training/update/${id}/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updatedResponse = await axios.get(
        `http://127.0.0.1:8000/training/${id}/`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setTraining(updatedResponse.data);
      setEditMode((prev) => ({ ...prev, training: false }));
      setSuccess("Training updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update training");
    }
  };

  const handleSaveModule = async (moduleId) => {
    const module = training.modules.find((m) => m.id === moduleId);
    if (!module) return;

    try {
      await axios.put(
        `http://127.0.0.1:8000/training/modules/${moduleId}/update/`,
        {
          name: module.name,
          description: module.description,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      setEditMode((prev) => ({
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: false,
        },
      }));
      setSuccess("Module updated successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to update module");
    }
  };

  const renderMaterial = (material) => {
    const fileExtension = material.filename.split('.').pop().toLowerCase();
    const materialUrl = material.download_url;

    const getFileIcon = () => {
      if (['mp4', 'webm', 'ogg', 'avi', 'mov'].includes(fileExtension)) {
        return <Video className="h-5 w-5 mr-2" />;
      }
      return <File className="h-5 w-5 mr-2" />;
    };

    return (
      <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 mb-2">
        <div className="flex items-center">
          {getFileIcon()}
          <div>
            <p className="text-white">{material.filename}</p>
            <p className="text-xs text-blue-300/70">
              {material.file_type.toUpperCase()} • {material.file_size}
            </p>
          </div>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => window.open(materialUrl, '_blank')}
            className="text-blue-300 hover:text-white p-1"
            title="View"
          >
            <Eye className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDownloadMaterial(material)}
            className="text-blue-300 hover:text-white p-1"
            title="Download"
          >
            <Download className="h-5 w-5" />
          </button>
          <button
            onClick={() => handleDeleteMaterial(material.id)}
            className="text-red-400 hover:text-red-300 p-1"
            title="Delete"
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      </div>
    );
  };

  const handleDownloadMaterial = async (material) => {
    try {
      const response = await axios.get(material.download_url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = material.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Download failed:", err);
      window.open(material.download_url, "_blank");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
        <div className="text-white text-xl">Loading training details...</div>
      </div>
    );
  }

  if (!training) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 flex items-center justify-center">
        <div className="text-white text-xl">
          {error || "Training not found"}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-blue-300 hover:text-white mr-4"
          >
            <ArrowLeft className="h-5 w-5 mr-1" />
            Back
          </button>
          <h1 className="text-3xl font-bold text-white">
            {editMode.training ? (
              <input
                type="text"
                name="name"
                value={editData.name}
                onChange={handleTrainingChange}
                className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            ) : (
              training.name
            )}
          </h1>
          <button
            onClick={
              editMode.training ? handleSaveTraining : handleTrainingEdit
            }
            className="ml-auto flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white"
          >
            {editMode.training ? (
              <>
                <Check className="h-5 w-5 mr-1" />
                Save
              </>
            ) : (
              <>
                <Edit className="h-5 w-5 mr-1" />
                Edit
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="bg-red-600/20 border-l-4 border-red-500 p-4 mb-6 rounded-r-lg flex items-start">
            <X className="h-5 w-5 text-red-400 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-red-100">{error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-600/20 border-l-4 border-green-500 p-4 mb-6 rounded-r-lg flex items-start">
            <Check className="h-5 w-5 text-green-400 mr-2 mt-0.5 flex-shrink-0" />
            <p className="text-green-100">{success}</p>
          </div>
        )}

        <div className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden border border-white/10 mb-8">
          <div className="px-6 py-5 border-b border-white/10">
            <h2 className="text-xl font-semibold text-white">
              Training Details
            </h2>
          </div>
          <div className="px-6 py-5 space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1 space-y-6">
                {editMode.training ? (
                  <div>
                    <label
                      htmlFor="description"
                      className="block text-sm font-medium text-blue-200 mb-2"
                    >
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={editData.description}
                      onChange={handleTrainingChange}
                      rows={4}
                      className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Training description"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-sm font-medium text-blue-200 mb-2">
                      Description
                    </label>
                    <p className="text-white">
                      {training.description || "No description provided"}
                    </p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-blue-200 mb-2">
                    Statistics
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                      <p className="text-blue-300 text-sm">Modules</p>
                      <p className="text-white text-2xl font-bold">
                        {training.modules_count || 0}
                      </p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-lg border border-white/10">
                      <p className="text-blue-300 text-sm">Materials</p>
                      <p className="text-white text-2xl font-bold">
                        {training.total_materials_count || 0}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 w-full md:w-64">
                <label className="block text-sm font-medium text-blue-200 mb-2">
                  Training Image
                </label>
                {editMode.training ? (
                  <div>
                    <label
                      htmlFor="picture"
                      className="flex flex-col items-center justify-center w-full h-40 border-2 border-white/20 border-dashed rounded-lg cursor-pointer bg-white/5 hover:bg-white/10 transition-colors"
                    >
                      {editData.picturePreview ? (
                        <img
                          src={editData.picturePreview}
                          alt="Preview"
                          className="h-full w-full object-cover rounded-lg"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <Upload className="w-8 h-8 mb-3 text-blue-300" />
                          <p className="mb-2 text-sm text-blue-300">
                            <span className="font-semibold">
                              Click to upload
                            </span>
                          </p>
                        </div>
                      )}
                      <input
                        id="picture"
                        name="picture"
                        type="file"
                        onChange={handlePictureChange}
                        className="hidden"
                        accept="image/*"
                      />
                    </label>
                    {editData.picturePreview && (
                      <button
                        type="button"
                        onClick={() =>
                          setEditData((prev) => ({
                            ...prev,
                            picture: null,
                            picturePreview: null,
                          }))
                        }
                        className="mt-2 text-sm text-red-400 hover:text-red-300"
                      >
                        Remove Image
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="h-40 bg-white/5 rounded-lg border border-white/10 flex items-center justify-center overflow-hidden">
                    {training.picture_data ? (
                      <img
                        src={`data:image/jpeg;base64,${training.picture_data}`}
                        alt="Training"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Image className="h-12 w-12 text-blue-300" />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/5 backdrop-blur-sm rounded-xl overflow-hidden border border-white/10">
          <div className="px-6 py-5 border-b border-white/10 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-white">
              Training Modules
            </h2>
            <button
              onClick={handleAddModule}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Module
            </button>
          </div>
          <div className="px-6 py-5 space-y-4">
            {training.modules.length === 0 ? (
              <div className="text-center py-8 text-blue-300">
                No modules added yet. Click Add Module to get started.
              </div>
            ) : (
              training.modules.map((module) => (
                <div
                  key={module.id}
                  className="border border-white/10 rounded-lg overflow-hidden bg-white/5"
                >
                  <div
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/10 transition-colors"
                    onClick={() => toggleModuleExpand(module.id)}
                  >
                    <div className="flex items-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleModuleExpand(module.id);
                        }}
                        className="mr-3 text-blue-300 hover:text-white"
                      >
                        {expandedModules.includes(module.id) ? (
                          <ChevronUp className="h-5 w-5" />
                        ) : (
                          <ChevronDown className="h-5 w-5" />
                        )}
                      </button>
                      {editMode.modules[module.id] ? (
                        <input
                          type="text"
                          name="name"
                          value={module.name}
                          onChange={(e) => handleModuleChange(module.id, e)}
                          className="bg-white/10 border border-white/20 rounded px-2 py-1 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      ) : (
                        <h3 className="text-lg font-medium text-white">
                          {module.name}
                        </h3>
                      )}
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (editMode.modules[module.id]) {
                            handleSaveModule(module.id);
                          } else {
                            handleModuleEdit(module.id);
                          }
                        }}
                        className="text-blue-300 hover:text-white p-1"
                      >
                        {editMode.modules[module.id] ? (
                          <Check className="h-5 w-5" />
                        ) : (
                          <Edit className="h-5 w-5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteModule(module.id);
                        }}
                        className="text-red-400 hover:text-red-300 p-1"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>

                  {expandedModules.includes(module.id) && (
                    <div className="px-4 pb-4">
                      <div className="mb-4">
                        {editMode.modules[module.id] ? (
                          <textarea
                            name="description"
                            value={module.description}
                            onChange={(e) => handleModuleChange(module.id, e)}
                            rows={3}
                            className="block w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg shadow-sm text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Module description"
                          />
                        ) : (
                          <p className="text-blue-200">
                            {module.description || "No description provided"}
                          </p>
                        )}
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="text-sm font-medium text-blue-200">
                            Training Materials
                          </h4>
                          <label className="flex items-center px-3 py-1 bg-blue-600/50 hover:bg-blue-600 rounded-lg text-white text-sm cursor-pointer">
                            <Upload className="h-4 w-4 mr-1" />
                            Upload
                            <input
                              type="file"
                              multiple
                              onChange={(e) =>
                                handleMaterialUpload(module.id, e)
                              }
                              className="hidden"
                              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,.mp4,.mov,.avi"
                            />
                          </label>
                        </div>

                        {module.materials.length === 0 ? (
                          <div className="text-center py-4 text-blue-300/70">
                            No materials added to this module yet.
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {module.materials.map((material) => (
                              <div key={material.id}>
                                {renderMaterial(material)}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminViewTraining;