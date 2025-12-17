// src/pages/UploadPage.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiUtils } from "../api/axios";

/* -------------------------------------------
   Helper → Extract array from backend response
-------------------------------------------- */
const extractArrayFromApiResult = (result, label = "items") => {
  if (!result || !result.data) return [];

  const payload = result.data;

  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload.data)) return payload.data;
  if (Array.isArray(payload[label])) return payload[label];

  if (typeof payload === "object") {
    for (const key of Object.keys(payload)) {
      if (Array.isArray(payload[key])) return payload[key];
    }
  }

  return [];
};

const UploadPage = () => {
  const navigate = useNavigate();

  /* -------------------------------------------
     FORM STATES
  -------------------------------------------- */
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    allowDownload: true, // ⭐ NEW FEATURE
  });

  const [file, setFile] = useState(null);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState("");

  /* -------------------------------------------
     FETCH CATEGORIES (Premium Version)
  -------------------------------------------- */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log("📂 Fetching categories...");
        setLoadingCategories(true);

        const result = await apiUtils.safeGet("/categories");

        if (result.success) {
          const categoriesData = extractArrayFromApiResult(
            result,
            "categories"
          );

          setCategories(categoriesData);

          if (categoriesData.length === 0) {
            setError("No categories available. Please contact admin.");
          }
        } else {
          console.error("❌ Category error:", result.message);
          setError(
            "Failed to load categories: " +
              (result.message || "Unknown error")
          );
        }
      } catch (err) {
        console.error("❌ Error fetching categories:", err);
        setError("Failed to load categories. Please try again later.");
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);
  /* -------------------------------------------
     FORM INPUT HANDLER
  -------------------------------------------- */
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (error) setError("");
  };

  /* -------------------------------------------
     FILE VALIDATION (Premium Version)
  -------------------------------------------- */
  const validateFile = (selectedFile) => {
    const maxSize = 50 * 1024 * 1024; // 50MB

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg",
      "image/png",
      "image/gif",
      "text/plain",
    ];

    if (selectedFile.size > maxSize) {
      throw new Error("File size too large. Maximum size is 50MB.");
    }

    if (!allowedTypes.includes(selectedFile.type)) {
      throw new Error(
        "Unsupported file type. Please select PDF / Office / Image / TXT."
      );
    }
  };

  /* -------------------------------------------
     FILE CHANGE HANDLER
  -------------------------------------------- */
  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    try {
      validateFile(selected);
      setFile(selected);

      // Auto-fill title if empty
      if (!formData.title.trim()) {
        const cleanName = selected.name.replace(/\.[^/.]+$/, "");
        setFormData((prev) => ({ ...prev, title: cleanName }));
      }

      setError("");
    } catch (err) {
      setError(err.message);
      e.target.value = "";
      setFile(null);
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setError("");
    const fileInput = document.getElementById("file-upload");
    if (fileInput) fileInput.value = "";
  };

  /* -------------------------------------------
     FORM VALIDATION (Premium)
  -------------------------------------------- */
  const validateForm = () => {
    if (!formData.title.trim()) return "Please enter document title.";
    if (!formData.description.trim()) return "Please enter description.";
    if (!formData.categoryId) return "Please select a category.";
    if (!file) return "Please choose a file.";

    if (formData.title.trim().length < 2)
      return "Title must be at least 2 characters.";
    if (formData.description.trim().length < 10)
      return "Description must be at least 10 characters.";

    return null;
  };

  /* -------------------------------------------
     SUBMIT HANDLER (Premium Upload System)
  -------------------------------------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validation = validateForm();
    if (validation) {
      setError(validation);
      return;
    }

    setLoading(true);
    setUploadProgress(0);
    setError("");

    const submitData = new FormData();
    submitData.append("title", formData.title.trim());
    submitData.append("description", formData.description.trim());
    submitData.append("categoryId", formData.categoryId);
    submitData.append("document", file);

    // ⭐ NEW FEATURE: allow download flag
    submitData.append("allowDownload", formData.allowDownload ? "true" : "false");

    try {
      const result = await apiUtils.safePost("/documents/upload", submitData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          if (event.total) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
          }
        },
      });

      if (!result.success) {
        throw new Error(result.error || "Upload failed.");
      }

      alert("Document uploaded successfully!");
      navigate("/repository");
    } catch (err) {
      setError(err.message || "Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  /* -------------------------------------------
     CATEGORY RENDERER
  -------------------------------------------- */
  const renderCategoryOptions = () => {
    if (loadingCategories) return <option>Loading categories...</option>;
    if (categories.length === 0) return <option>No categories available</option>;

    return categories.map((cat) => (
      <option key={cat._id} value={cat._id}>
        {cat.name} {cat.description ? `- ${cat.description}` : ""}
      </option>
    ));
  };
  /* -------------------------------------------
     UI RENDER (PREMIUM NEW UI)
  -------------------------------------------- */
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center py-10 px-4">
      <div className="max-w-2xl w-full space-y-10">

        {/* HEADER */}
        <div className="text-center">
          <div className="mx-auto w-20 h-20 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-2xl
                          flex items-center justify-center shadow-xl mb-4">
            <svg
              className="w-12 h-12 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path d="M7 16a4 4 0 01-.88-7.9A5 5 0 1115.9 6h.1a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/>
            </svg>
          </div>

          <h2 className="text-3xl font-bold text-gray-900">Upload Document</h2>
          <p className="text-gray-600 text-lg">Share knowledge with your team</p>
        </div>

        {/* FORM CARD */}
        <div className="bg-white p-10 rounded-2xl shadow-xl border border-gray-100">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* ERROR BAR */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                {error}
              </div>
            )}

            {/* UPLOAD PROGRESS */}
            {loading && uploadProgress > 0 && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Uploading…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {/* TITLE */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Document Title *
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleInputChange}
                placeholder="e.g. Technical Report v2.0"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm
                           focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            {/* DESCRIPTION */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Write a clear description of this document..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm
                           focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-vertical"
              ></textarea>
            </div>

            {/* CATEGORY */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg shadow-sm
                           bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              >
                <option value="">Select a category…</option>
                {renderCategoryOptions()}
              </select>
            </div>

            {/* ALLOW DOWNLOAD CHECKBOX */}
            <div className="flex items-center gap-3 pt-2">
              <input
                id="allowDownload"
                type="checkbox"
                name="allowDownload"
                checked={formData.allowDownload}
                onChange={handleInputChange}
                className="w-5 h-5 text-cyan-600 rounded border-gray-300"
              />

              <label htmlFor="allowDownload" className="text-sm text-gray-700 font-medium">
                Allow document to be downloaded
              </label>
            </div>

            {/* FILE UPLOAD */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select File *
              </label>

              <div className={`border-2 border-dashed rounded-xl p-6 flex flex-col items-center justify-center
                               bg-gray-50 hover:bg-gray-100 transition cursor-pointer
                               ${file ? "border-green-300" : "border-gray-300"}`}>
                
                {/* CENTERED ICON */}
                <div className="flex flex-col items-center justify-center text-center">
                  <svg
                    className={`w-14 h-14 mb-3 ${file ? "text-green-500" : "text-gray-400"}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 48 48"
                    strokeWidth="2"
                  >
                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v12a4 4 0 01-4 4H12a4 4 0 01-4-4v-4" />
                    <path d="M32 20l-10 10-6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>

                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer px-4 py-2 border border-cyan-600 rounded-lg
                               text-cyan-700 font-medium hover:bg-cyan-50 transition"
                  >
                    Choose File
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.txt"
                    />
                  </label>

                  <p className="text-xs text-gray-500 mt-2">
                    PDF • DOC • XLS • PPT • Images • TXT — Max 50MB
                  </p>
                </div>

                {/* SELECTED FILE */}
                {file && (
                  <div className="w-full mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex justify-between">
                    <div>
                      <p className="font-medium text-gray-800">{file.name}</p>
                      <p className="text-xs text-gray-600">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="text-red-500 hover:text-red-700 text-lg"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* ACTION BUTTONS */}
            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate("/repository")}
                className="flex-1 border border-gray-300 py-3 rounded-lg
                           hover:bg-gray-50 transition"
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading || !file}
                className="flex-1 bg-cyan-600 text-white py-3 rounded-lg 
                           hover:bg-cyan-700 transition shadow-md
                           disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? `Uploading... ${uploadProgress}%` : "Upload Document"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
