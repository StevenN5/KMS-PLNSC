// src/pages/RepositoryPage.js
import React, {
  useState,
  useEffect,
  useCallback,
  useMemo
} from "react";
import { Link, useLocation } from "react-router-dom";
import { apiUtils } from "../api/axios";
import { useActivity } from "../contexts/ActivityContext";
import FilterSidebar from "../components/FilterSidebar";

const DOCUMENTS_PER_PAGE = 12;

const RepositoryPage = () => {
  const [documents, setDocuments] = useState([]);
  const [filteredDocuments, setFilteredDocuments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showFilters, setShowFilters] = useState(window.innerWidth >= 1024);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeFilters, setActiveFilters] = useState({
    category: [],
    kategori: [],
    departemen: [],
    tipe_dokumen: [],
    status: [],
    periode: []
  });

  const [currentPage, setCurrentPage] = useState(1);

  const location = useLocation();
  const { trackDocumentView, trackActivity } = useActivity();

  // base URL khusus untuk download (fallback ke localhost)
  const API_BASE_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000/api";

  /* -------------------------------------------
     Helper: get user info dari localStorage
  -------------------------------------------- */
  const getUserInfo = () => {
    try {
      const userInfo = localStorage.getItem("userInfo");
      return userInfo && userInfo !== "undefined"
        ? JSON.parse(userInfo)
        : null;
    } catch (err) {
      console.error("Error parsing userInfo:", err);
      return null;
    }
  };

  const userInfo = getUserInfo();

  /* -------------------------------------------
     Helper: ekstrak array dari response API
  -------------------------------------------- */
  const extractDataFromResponse = (result, dataType = "documents") => {
    if (!result || !result.data) {
      console.log(`❌ No data found in ${dataType} response`);
      return [];
    }

    console.log(`📋 Raw ${dataType} response:`, result);

    // data langsung array
    if (Array.isArray(result.data)) {
      console.log(`✅ ${dataType}: Direct array format`);
      return result.data;
    }

    // data.data adalah array
    if (result.data.data && Array.isArray(result.data.data)) {
      console.log(`✅ ${dataType}: data.data array format`);
      return result.data.data;
    }

    // khusus categories: data.categories adalah array
    if (
      dataType === "categories" &&
      result.data.categories &&
      Array.isArray(result.data.categories)
    ) {
      console.log(`✅ ${dataType}: data.categories array format`);
      return result.data.categories;
    }

    // cari properti array lain
    if (typeof result.data === "object") {
      for (const key in result.data) {
        if (Array.isArray(result.data[key])) {
          console.log(`✅ ${dataType}: Found array in property '${key}'`);
          return result.data[key];
        }
      }
    }

    console.log(`❌ No ${dataType} array found in response`);
    return [];
  };

  const getFallbackCategories = () => [
    { _id: "technical", name: "Technical", description: "Technical documents" },
    { _id: "finance", name: "Finance", description: "Financial documents" },
    { _id: "hr", name: "Human Resources", description: "HR documents" },
    { _id: "operations", name: "Operations", description: "Operational documents" },
    { _id: "general", name: "General", description: "General documents" }
  ];

  /* -------------------------------------------
     Data Fetching: Categories & Documents
  -------------------------------------------- */
  const fetchCategories = useCallback(async () => {
    try {
      console.log("🔄 Fetching categories...");
      const result = await apiUtils.safeGet("/categories");

      if (result.success) {
        const categoriesData = extractDataFromResponse(result, "categories");
        console.log(`✅ Categories loaded: ${categoriesData.length} items`);
        setCategories(categoriesData);
      } else {
        console.error("❌ Categories API error:", result.error);
        setCategories(getFallbackCategories());
      }
    } catch (err) {
      console.warn("⚠️ Categories endpoint not available, using fallback", err);
      setCategories(getFallbackCategories());
    }
  }, []);

  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      console.log("🔄 Fetching documents...");
      const result = await apiUtils.safeGet("/documents");

      if (result.success) {
        const docs = extractDataFromResponse(result, "documents");
        console.log(`✅ Documents loaded: ${docs.length} items`);
        setDocuments(docs);
        setFilteredDocuments(docs);
        setCurrentPage(1);
      } else {
        setError(result.error || "Failed to fetch documents");
        setDocuments([]);
        setFilteredDocuments([]);
      }
    } catch (err) {
      console.error("❌ Error fetching documents:", err);
      setError("Failed to fetch documents. Please try again.");
      setDocuments([]);
      setFilteredDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* -------------------------------------------
     Activity Tracking
  -------------------------------------------- */
  const handleDocumentView = useCallback(
    async (documentId) => {
      try {
        await trackDocumentView(documentId);
      } catch (err) {
        console.error("Error tracking document view:", err);
      }
    },
    [trackDocumentView]
  );

  // tracking download (untuk Activity log)
  const handleDocumentDownloadActivity = useCallback(
    async (documentId) => {
      try {
        await trackActivity({
          action: "Downloaded",
          document: `Document: ${documentId}`,
          documentId,
          type: "document",
          category: "document",
          icon: "⬇️"
        });
      } catch (err) {
        console.error("Error tracking document download:", err);
      }
    },
    [trackActivity]
  );

  /* -------------------------------------------
     Filter Utilities
  -------------------------------------------- */
  const getPeriodeFromDate = (dateString) => {
    if (!dateString) return null;
    try {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      return month <= 6 ? `Jan-Jun ${year}` : `Jul-Des ${year}`;
    } catch (err) {
      console.warn("Invalid date format:", dateString);
      return null;
    }
  };

  const applyFilters = useCallback(
    (docsToFilter, filters = activeFilters) => {
      let filtered = [...docsToFilter];

      Object.keys(filters).forEach((category) => {
        const activeCategoryFilters = filters[category];
        if (activeCategoryFilters?.length > 0) {
          filtered = filtered.filter((doc) => {
            if (!doc || typeof doc !== "object") return false;

            const filterHandlers = {
              category: () =>
                doc.category && activeCategoryFilters.includes(doc.category.name),
              kategori: () => doc.type && activeCategoryFilters.includes(doc.type),
              departemen: () =>
                doc.department && activeCategoryFilters.includes(doc.department),
              tipe_dokumen: () => {
                const fileExt = doc.filename?.split(".").pop()?.toLowerCase();
                return activeCategoryFilters.some((filter) => {
                  const fileTypeMap = {
                    PDF: ["pdf"],
                    "Word Document": ["doc", "docx"],
                    "Excel Spreadsheet": ["xls", "xlsx", "csv"],
                    "PowerPoint Presentation": ["ppt", "pptx"],
                    "Image Files": ["jpg", "jpeg", "png", "gif", "bmp"],
                    "Video Tutorial": ["mp4", "avi", "mov"]
                  };
                  return fileTypeMap[filter]?.includes(fileExt);
                });
              },
              status: () =>
                doc.status && activeCategoryFilters.includes(doc.status),
              periode: () => {
                if (!doc.createdAt) return false;
                const docPeriode = getPeriodeFromDate(doc.createdAt);
                return activeCategoryFilters.includes(docPeriode);
              }
            };

            return filterHandlers[category]
              ? filterHandlers[category]()
              : true;
          });
        }
      });

      return filtered;
    },
    [activeFilters]
  );

  const handleFilterChange = useCallback(
    (filters) => {
      setActiveFilters(filters);
      const filtered = applyFilters(documents, filters);
      setFilteredDocuments(filtered);
      setCurrentPage(1);
    },
    [documents, applyFilters]
  );

  const removeFilter = (category, value) => {
    const updated = {
      ...activeFilters,
      [category]: activeFilters[category].filter((item) => item !== value)
    };
    setActiveFilters(updated);
    const filtered = applyFilters(documents, updated);
    setFilteredDocuments(filtered);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    const reset = {
      category: [],
      kategori: [],
      departemen: [],
      tipe_dokumen: [],
      status: [],
      periode: []
    };
    setActiveFilters(reset);
    setFilteredDocuments(documents);
    setCurrentPage(1);
  };

  /* -------------------------------------------
     Document Actions
  -------------------------------------------- */
  const deleteHandler = async (id) => {
    if (!window.confirm("Are you sure you want to delete this document?")) return;

    try {
      const result = await apiUtils.safeDelete(`/documents/${id}`);
      if (result.success) {
        await fetchDocuments();
        alert("Document deleted successfully");
      } else {
        alert("Failed to delete document: " + (result.error || "Unknown error"));
      }
    } catch (err) {
      console.error("❌ Delete error:", err);
      alert("Failed to delete document");
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Unknown date";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric"
      });
    } catch {
      return "Invalid date";
    }
  };

  const getFileTypeBadge = (filename) => {
    const ext = filename?.split(".").pop()?.toLowerCase() || "";

    const typeConfig = {
      pdf: { color: "bg-red-100 text-red-800", name: "PDF" },
      doc: { color: "bg-blue-100 text-blue-800", name: "Word" },
      docx: { color: "bg-blue-100 text-blue-800", name: "Word" },
      xls: { color: "bg-green-100 text-green-800", name: "Excel" },
      xlsx: { color: "bg-green-100 text-green-800", name: "Excel" },
      ppt: { color: "bg-yellow-100 text-yellow-800", name: "PowerPoint" },
      pptx: { color: "bg-yellow-100 text-yellow-800", name: "PowerPoint" },
      jpg: { color: "bg-purple-100 text-purple-800", name: "Image" },
      jpeg: { color: "bg-purple-100 text-purple-800", name: "Image" },
      png: { color: "bg-purple-100 text-purple-800", name: "Image" },
      gif: { color: "bg-purple-100 text-purple-800", name: "Image" }
    };

    const config = typeConfig[ext] || {
      color: "bg-gray-100 text-gray-800",
      name: "File"
    };

    return (
      <span className={`${config.color} text-xs px-2 py-1 rounded-full font-medium`}>
        {config.name} • {ext.toUpperCase()}
      </span>
    );
  };

  const getAvailablePeriods = (docs) => {
    const periodSet = new Set();

    docs.forEach((doc) => {
      if (doc.createdAt) {
        const period = getPeriodeFromDate(doc.createdAt);
        if (period) periodSet.add(period);
      }
    });

    return Array.from(periodSet).sort((a, b) => {
      const [rangeA, yearA] = a.split(" ");
      const [rangeB, yearB] = b.split(" ");
      const yA = parseInt(yearA, 10);
      const yB = parseInt(yearB, 10);

      if (yA !== yB) return yB - yA;

      const firstHalfA = rangeA === "Jan-Jun";
      const firstHalfB = rangeB === "Jan-Jun";
      return firstHalfB - firstHalfA;
    });
  };
  /* -------------------------------------------
     Effects
  -------------------------------------------- */
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchCategories(), fetchDocuments()]);
    };
    loadData();
  }, [fetchCategories, fetchDocuments]);

  // apply filters ketika documents berubah
  useEffect(() => {
    if (documents.length > 0) {
      const filtered = applyFilters(documents);
      setFilteredDocuments(filtered);
      setCurrentPage(1);
    }
  }, [documents, applyFilters]);

  // handle search dari state router (location.state.searchTerm)
  useEffect(() => {
    if (location.state?.searchTerm) {
      const searchTerm = location.state.searchTerm.toLowerCase().trim();

      if (searchTerm) {
        const filtered = documents.filter((doc) => {
          if (!doc || typeof doc !== "object") return false;

          return (
            doc.title?.toLowerCase().includes(searchTerm) ||
            doc.description?.toLowerCase().includes(searchTerm) ||
            doc.uploader?.username?.toLowerCase().includes(searchTerm) ||
            doc.category?.name?.toLowerCase().includes(searchTerm)
          );
        });

        setFilteredDocuments(filtered);
        setCurrentPage(1);
      } else {
        setFilteredDocuments(documents);
        setCurrentPage(1);
      }

      // bersihkan agar tidak loop
      window.history.replaceState({}, document.title);
    }
  }, [location.state, documents]);

  /* -------------------------------------------
     Pagination Logic
  -------------------------------------------- */
  const activeFiltersCount = Object.values(activeFilters).reduce(
    (count, filters) => count + (Array.isArray(filters) ? filters.length : 0),
    0
  );

  const totalDocuments = filteredDocuments.length;
  const totalPages = Math.max(1, Math.ceil(totalDocuments / DOCUMENTS_PER_PAGE));

  // jaga currentPage agar tidak keluar batas
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const currentDocuments = useMemo(() => {
    const startIndex = (currentPage - 1) * DOCUMENTS_PER_PAGE;
    return filteredDocuments.slice(startIndex, startIndex + DOCUMENTS_PER_PAGE);
  }, [filteredDocuments, currentPage]);

  const searchResultsText = location.state?.searchTerm
    ? `Search results for "${location.state.searchTerm}" - ${filteredDocuments.length} documents found`
    : `Manage and access all your documents in one place - ${filteredDocuments.length} documents total`;

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* -------------------------------------------
     Render Pagination Component
  -------------------------------------------- */
  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisible = 5;
    let start = Math.max(1, currentPage - 2);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) pages.push(i);

    return (
      <div className="flex items-center justify-between mt-8">
        {/* Jumlah Dokumen Info */}
        <div className="text-sm text-gray-500">
          Menampilkan{" "}
          <span className="font-semibold">
            {totalDocuments === 0
              ? 0
              : (currentPage - 1) * DOCUMENTS_PER_PAGE + 1}
          </span>{" "}
          -{" "}
          <span className="font-semibold">
            {Math.min(currentPage * DOCUMENTS_PER_PAGE, totalDocuments)}
          </span>{" "}
          dari <span className="font-semibold">{totalDocuments}</span> dokumen
        </div>

        {/* Pagination Buttons */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => handlePageChange(1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-lg text-sm border ${
              currentPage === 1
                ? "text-gray-300 border-gray-200 cursor-not-allowed"
                : "text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
          >
            «
          </button>

          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-lg text-sm border ${
              currentPage === 1
                ? "text-gray-300 border-gray-200 cursor-not-allowed"
                : "text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
          >
            ‹
          </button>

          {pages.map((page) => (
            <button
              key={page}
              onClick={() => handlePageChange(page)}
              className={`px-3 py-1 rounded-lg text-sm border ${
                page === currentPage
                  ? "bg-cyan-600 border-cyan-600 text-white"
                  : "border-gray-300 text-gray-600 hover:bg-gray-100"
              }`}
            >
              {page}
            </button>
          ))}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-lg text-sm border ${
              currentPage === totalPages
                ? "text-gray-300 border-gray-200 cursor-not-allowed"
                : "text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
          >
            ›
          </button>

          <button
            onClick={() => handlePageChange(totalPages)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-lg text-sm border ${
              currentPage === totalPages
                ? "text-gray-300 border-gray-200 cursor-not-allowed"
                : "text-gray-600 border-gray-300 hover:bg-gray-100"
            }`}
          >
            »
          </button>
        </div>
      </div>
    );
  };

  /* -------------------------------------------
     Loading & Error
  -------------------------------------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto" />
          <p className="mt-4 text-gray-600">Loading documents...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg max-w-md">
            <svg
              className="w-12 h-12 mx-auto mb-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <p className="text-lg font-semibold">{error}</p>

            <button
              onClick={fetchDocuments}
              className="mt-3 bg-red-600 hover:bg-red-700 text-white font-semibold py-2 px-4 rounded-lg transition"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* -------------------------------------------
     MAIN RENDER
  -------------------------------------------- */
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Document Repository
              </h1>
              <p className="text-gray-600">{searchResultsText}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filter */}
          <div
            className={`${showFilters ? "block" : "hidden"} lg:block lg:w-80 flex-shrink-0`}
          >
            <FilterSidebar
              onFilterChange={handleFilterChange}
              categories={categories}
              availablePeriods={getAvailablePeriods(documents)}
            />
          </div>

          {/* Document Grid */}
          <div className="flex-1">
            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"
                    />
                  </svg>
                  <span>{showFilters ? "Hide Filters" : "Show Filters"}</span>

                  {activeFiltersCount > 0 && (
                    <span className="bg-cyan-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {activeFiltersCount}
                    </span>
                  )}
                </button>

                {activeFiltersCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-sm text-red-600 hover:text-red-800 font-medium transition"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>

              {userInfo?.role === "admin" && (
                <Link
                  to="/upload"
                  className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-6 rounded-lg transition"
                >
                  Upload Document
                </Link>
              )}
            </div>

            {/* Active Filters Chip List */}
            {activeFiltersCount > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {Object.entries(activeFilters)
                  .filter(([, values]) => values?.length > 0)
                  .flatMap(([category, values]) =>
                    values.map((val, idx) => (
                      <span
                        key={`${category}-${val}-${idx}`}
                        className="inline-flex items-center px-3 py-1 bg-cyan-100 text-cyan-800 rounded-full text-xs font-medium"
                      >
                        {val}
                        <button
                          onClick={() => removeFilter(category, val)}
                          className="ml-2 hover:text-cyan-900"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
              </div>
            )}

            {/* Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentDocuments.map((doc) => (
                <DocumentCard
                  key={doc._id}
                  doc={doc}
                  userInfo={userInfo}
                  onDelete={deleteHandler}
                  onView={handleDocumentView}
                  onDownload={handleDocumentDownloadActivity}
                  formatDate={formatDate}
                  getFileTypeBadge={getFileTypeBadge}
                  API_BASE_URL={API_BASE_URL}
                />
              ))}
            </div>

            {/* Empty State */}
            {filteredDocuments.length === 0 && (
              <EmptyState
                hasSearchTerm={!!location.state?.searchTerm}
                searchTerm={location.state?.searchTerm}
                activeFiltersCount={activeFiltersCount}
                userInfo={userInfo}
                onClearFilters={clearAllFilters}
              />
            )}

            {/* Pagination */}
            {filteredDocuments.length > 0 && renderPagination()}
          </div>
        </div>
      </div>
    </div>
  );
};
/* -------------------------------------------
   Document Card Component
-------------------------------------------- */
const DocumentCard = ({
  doc,
  userInfo,
  onDelete,
  onView,
  onDownload,
  formatDate,
  getFileTypeBadge,
  API_BASE_URL,
}) => {
  const allowDownload = doc.allowDownload !== false; // default TRUE

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all flex flex-col">
      <div className="p-6 border-b border-gray-100 flex-grow">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-semibold text-gray-800 line-clamp-2 flex-1 mr-2">
            <Link
              to={`/documents/${doc._id}`}
              className="hover:text-cyan-600 transition-colors"
              onClick={() => onView(doc._id)}
            >
              {doc.title || "Untitled Document"}
            </Link>
          </h3>

          {userInfo?.role === "admin" && (
            <button
              onClick={() => onDelete(doc._id)}
              className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition"
              title="Delete document"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>

        {doc.category?.name && (
          <span className="inline-block bg-cyan-100 text-cyan-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full mb-3">
            {doc.category.name}
          </span>
        )}

        <p className="text-gray-600 text-sm line-clamp-2 mb-3">
          {doc.description || "No description available"}
        </p>

        <div className="flex items-center text-sm text-gray-500">
          <svg
            className="w-4 h-4 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
            />
          </svg>
          <span>Uploaded by {doc.uploader?.username || "Unknown User"}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="p-6 bg-gray-50 rounded-b-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center text-sm text-gray-500">
            <svg
              className="w-4 h-4 mr-1"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>

            <span>{formatDate(doc.createdAt)}</span>
          </div>

          <div className="flex items-center">{getFileTypeBadge(doc.filename)}</div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Link
            to={`/documents/${doc._id}`}
            className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white text-center py-2 px-4 rounded-lg transition font-medium text-sm"
            onClick={() => onView(doc._id)}
          >
            Preview Document
          </Link>

          {/* Download Button — Auto Hide If Disabled */}
          {allowDownload && (
            <a
              href={`${API_BASE_URL}/documents/download/${doc._id}`}
              download
              className="flex items-center justify-center bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg transition font-medium text-sm"
              onClick={() => onDownload(doc._id)}
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              Download
            </a>
          )}
        </div>
      </div>
    </div>
  );
};


/* -------------------------------------------
   Empty State Component
-------------------------------------------- */
const EmptyState = ({
  hasSearchTerm,
  searchTerm,
  activeFiltersCount,
  userInfo,
  onClearFilters,
}) => (
  <div className="text-center py-12">
    <svg
      className="w-24 h-24 mx-auto text-gray-300 mb-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    </svg>

    <h3 className="text-xl font-semibold text-gray-600 mb-2">
      {hasSearchTerm ? "No documents found" : "No documents available"}
    </h3>

    <p className="text-gray-500 max-w-md mx-auto mb-6">
      {hasSearchTerm
        ? `No documents match "${searchTerm}". Try different keywords.`
        : activeFiltersCount > 0
        ? "No documents match your filters. Try adjusting filters."
        : "No documents have been uploaded yet."}
    </p>

    <div className="flex justify-center gap-3">
      {activeFiltersCount > 0 && (
        <button
          onClick={onClearFilters}
          className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-6 rounded-lg transition"
        >
          Clear Filters
        </button>
      )}

      {userInfo?.role === "admin" && !hasSearchTerm && (
        <Link
          to="/upload"
          className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg transition"
        >
          Upload Your First Document
        </Link>
      )}
    </div>
  </div>
);


/* -------------------------------------------
   EXPORT FINAL
-------------------------------------------- */
export default RepositoryPage;
