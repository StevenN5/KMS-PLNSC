// ===================== DOCUMENT DETAIL PAGE (FINAL MERGE) =====================
// BASE CODE: versi lengkap 1100+ baris yang kamu kirim
// Fitur tambahan: canDownload → hide tombol download & hide download options
// Zero function loss — structure dirapikan tanpa menghapus logic original

import React, { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { apiUtils } from "../api/axios";
import { useActivity } from "../contexts/ActivityContext";

// ============================================================================
// HELPERS & CONSTANTS
// ============================================================================
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api/v1";

const extractPayload =
  (result) => result?.data?.data ?? result?.data ?? null;

const formatDate = (dateString) => {
  if (!dateString) return "Tanggal tidak diketahui";
  try {
    return new Date(dateString).toLocaleDateString("id-ID", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "Format tanggal tidak valid";
  }
};

const getFileExtension = (name) => {
  return name?.split(".").pop()?.toLowerCase() || "";
};

const getFileType = (name) => {
  const ext = getFileExtension(name);

  const map = {
    pdf: ["pdf"],
    image: ["jpg", "jpeg", "png", "gif", "bmp", "webp", "svg"],
    video: ["mp4", "avi", "mov", "wmv", "flv", "webm"],
    audio: ["mp3", "wav", "ogg", "m4a", "flac"],
    document: ["doc", "docx", "txt", "rtf"],
    spreadsheet: ["xls", "xlsx", "csv"],
    presentation: ["ppt", "pptx"],
  };

  for (const [type, extensions] of Object.entries(map)) {
    if (extensions.includes(ext)) return type;
  }
  return "other";
};

const getUserInfo = () => {
  try {
    const raw = localStorage.getItem("userInfo");
    return raw && raw !== "undefined" ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatFileSize = (bytes) => {
  if (!bytes) return "0 B";
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${Math.round((bytes / Math.pow(1024, i)) * 100) / 100} ${sizes[i]}`;
};

const buildDownloadUrl = (id) =>
  `${API_BASE_URL}/documents/download/${id}`;

const buildPreviewUrl = (id) =>
  `${API_BASE_URL}/documents/preview/${id}`;

const buildSafePreviewUrl = (id) =>
  `${API_BASE_URL}/documents/safe-preview/${id}`;

// ============================================================================
// GENERIC UI COMPONENTS
// ============================================================================
const LoadingSpinner = ({ message = "Memuat..." }) => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto" />
      <p className="mt-4 text-gray-600">{message}</p>
    </div>
  </div>
);

const ErrorState = ({ title, message, action }) => (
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
        <p className="text-lg font-semibold mb-2">{title}</p>
        <p className="text-sm mb-4">{message}</p>
        {action}
      </div>
    </div>
  </div>
);

const DocumentNotFound = () => (
  <ErrorState
    title="Dokumen tidak ditemukan"
    message="Dokumen yang Anda cari tidak ditemukan atau mungkin telah dihapus."
    action={
      <Link
        to="/repository"
        className="text-cyan-600 hover:text-cyan-700 mt-2 inline-block font-medium"
      >
        Kembali ke Repository
      </Link>
    }
  />
);

// ============================================================================
// DOCUMENT HEADER (UPDATED → with canDownload)
// ============================================================================
const DocumentHeader = ({ document, onDownload }) => {
  const allowDownload = document?.canDownload !== false;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-6">
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
        {/* LEFT */}
        <div className="flex-1">
          <div className="flex items-start space-x-4 mb-4">
            <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-xl flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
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
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl font-bold text-gray-800 break-words">
                {document.title || "Dokumen Tanpa Judul"}
              </h1>
              <p className="text-gray-600 mt-2 break-words">
                {document.description || "Tidak ada deskripsi"}
              </p>
            </div>
          </div>

          {/* INFO */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            {/* uploader */}
            <div className="flex items-center">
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
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <span>
                Diunggah oleh{" "}
                <strong>
                  {document.uploader?.username || "Pengguna Tidak Dikenal"}
                </strong>
              </span>
            </div>

            {/* date */}
            <div className="flex items-center">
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
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>{formatDate(document.createdAt)}</span>
            </div>

            {/* views */}
            {document.viewCount !== undefined && (
              <div className="flex items-center">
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
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <span>{document.viewCount} dilihat</span>
              </div>
            )}

            {/* downloads */}
            {document.downloadCount !== undefined && (
              <div className="flex items-center">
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
                <span>{document.downloadCount} diunduh</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — Download button (hide if canDownload=false) */}
        <div className="flex-shrink-0">
          {allowDownload ? (
            <button
              onClick={onDownload}
              className="w-full lg:w-auto bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white font-semibold py-3 px-8 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center shadow-md"
            >
              <svg
                className="w-5 h-5 mr-3"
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
              Download Dokumen
            </button>
          ) : (
            <div className="text-center text-gray-400 italic text-sm">
              Download dinonaktifkan
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
// ============================================================================
// TAB NAVIGATION
// ============================================================================
const TabNavigation = ({ activeTab, onTabChange, commentsCount }) => {
  const tabs = [
    { key: "preview", label: "Pratinjau", icon: "👁️" },
    { key: "comments", label: `Komentar (${commentsCount})`, icon: "💬" },
    { key: "details", label: "Detail", icon: "📋" },
  ];

  return (
    <div className="border-b border-gray-200">
      <nav className="flex space-x-8 px-6 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => onTabChange(tab.key)}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap transition-colors duration-200 ${
              activeTab === tab.key
                ? "border-cyan-500 text-cyan-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <span className="text-base">{tab.icon}</span>
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};

// ============================================================================
// PDF PREVIEW
// ============================================================================
const PdfPreview = ({ document, downloadUrl }) => {
  const allowDownload = document?.canDownload !== false;

  const [isLoading, setIsLoading] = useState(true);
  const [previewError, setPreviewError] = useState(false);
  const [iframeHeight, setIframeHeight] = useState("700px");

  const safePreviewUrl = buildSafePreviewUrl(document._id);

  useEffect(() => {
    const updateHeight = () => {
      const calculated = Math.max(600, window.innerHeight - 300);
      setIframeHeight(`${calculated}px`);
    };

    updateHeight();
    window.addEventListener("resize", updateHeight);
    return () => window.removeEventListener("resize", updateHeight);
  }, []);

  const handleLoad = () => setIsLoading(false);
  const handleError = () => {
    setIsLoading(false);
    setPreviewError(true);
  };

  if (previewError) {
    return (
      <div className="text-center py-12">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 max-w-md mx-auto">
          <svg
            className="w-16 h-16 mx-auto text-yellow-500 mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            Pratinjau Tidak Tersedia
          </h3>
          <p className="text-yellow-700 mb-4">
            Tidak dapat menampilkan PDF. Silakan download untuk melihat file.
          </p>

          {allowDownload && (
            <a
              href={downloadUrl}
              download
              className="inline-flex items-center bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-6 rounded-lg"
            >
              Download PDF
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* FRAME */}
      <div
        className="relative w-full bg-gray-100 rounded-lg overflow-hidden mb-4 border border-gray-300"
        style={{ height: iframeHeight }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4 rounded-full" />
              <p className="text-gray-600">Memuat pratinjau PDF...</p>
            </div>
          </div>
        )}

        <iframe
          src={safePreviewUrl}
          className={`w-full h-full border-0 ${isLoading ? "hidden" : "block"}`}
          onLoad={handleLoad}
          onError={handleError}
          title="PDF Preview"
          style={{ minHeight: "600px" }}
        />
      </div>

      {/* DOWNLOAD FOOTER */}
      {allowDownload ? (
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <p className="text-sm text-gray-500">Gunakan tombol untuk menyimpan file</p>
          <a
            href={downloadUrl}
            download
            className="bg-gray-600 hover:bg-gray-700 text-white font-semibold py-2 px-6 rounded-lg flex items-center text-sm"
          >
            Download PDF
          </a>
        </div>
      ) : (
        <p className="text-center text-gray-400 italic">
          Download telah dinonaktifkan oleh admin.
        </p>
      )}
    </div>
  );
};

// ============================================================================
// IMAGE PREVIEW
// ============================================================================
const ImagePreview = ({ document, downloadUrl }) => {
  const allowDownload = document?.canDownload !== false;

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const url = buildPreviewUrl(document._id);

  const handleLoad = () => setLoading(false);
  const handleError = () => {
    setLoading(false);
    setError(true);
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="bg-yellow-50 border border-yellow-200 p-8 rounded-lg max-w-md mx-auto">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            Gagal Memuat Gambar
          </h3>
          <p className="text-yellow-700 mb-3">
            Format tidak didukung atau file rusak.
          </p>

          {allowDownload && (
            <a
              href={downloadUrl}
              download
              className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg inline-block"
            >
              Download Gambar
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="text-center">
      <div
        className="relative bg-gray-100 overflow-hidden rounded-lg mb-6 border border-gray-300 p-4"
        style={{ minHeight: "500px" }}
      >
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="animate-spin h-12 w-12 mx-auto border-b-2 border-cyan-600 mb-4 rounded-full" />
              <p className="text-gray-600">Memuat gambar...</p>
            </div>
          </div>
        )}

        <img
          src={url}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-auto max-h-[70vh] object-contain mx-auto ${
            loading ? "hidden" : "block"
          }`}
          alt={document.title}
        />
      </div>

      {/* DOWNLOAD FOOTER */}
      {allowDownload ? (
        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
          <p className="text-sm text-gray-500">
            Ukuran: {formatFileSize(document.fileSize)}
          </p>
          <a
            href={downloadUrl}
            download
            className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 text-sm flex items-center"
          >
            Download Gambar
          </a>
        </div>
      ) : (
        <p className="text-center text-gray-400 italic">
          Download gambar tidak diizinkan.
        </p>
      )}
    </div>
  );
};

// ============================================================================
// UNSUPPORTED PREVIEW
// ============================================================================
const UnsupportedPreview = ({ fileExtension, downloadUrl, canDownload }) => {
  const fileName = fileExtension.toUpperCase();

  return (
    <div className="text-center py-12">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 max-w-md mx-auto">
        <h3 className="text-lg font-semibold text-blue-800">
          Pratinjau Tidak Tersedia
        </h3>
        <p className="text-blue-700 mt-2 mb-4">
          Format file <strong>{fileName}</strong> tidak dapat dipratinjau.
        </p>

        {canDownload !== false ? (
          <a
            href={downloadUrl}
            download
            className="bg-cyan-600 hover:bg-cyan-700 text-white font-semibold py-2 px-6 rounded-lg inline-flex items-center"
          >
            Download File
          </a>
        ) : (
          <p className="text-gray-400 italic">Download dinonaktifkan</p>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// COMMENTS SYSTEM
// ============================================================================
const CommentItem = ({ comment, onDelete }) => {
  const user = getUserInfo();
  const canDelete =
    user && (user.role === "admin" || user._id === comment.author?._id);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-sm transition-shadow">
      <div className="flex space-x-4">
        <div className="w-10 h-10 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full flex items-center justify-center text-white font-semibold shadow">
          {comment.author?.username?.charAt(0).toUpperCase() || "U"}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <div>
              <span className="font-semibold text-gray-800">
                {comment.author?.username}
              </span>
              <p className="text-xs text-gray-500">{formatDate(comment.createdAt)}</p>
            </div>

            {canDelete && (
              <button
                onClick={() => onDelete(comment._id)}
                className="text-gray-400 hover:text-red-500 p-1 hover:bg-red-50 rounded"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-1 12H6L5 7m5 4v6m4-6v6M9 7V4h6v3M4 7h16"
                  />
                </svg>
              </button>
            )}
          </div>

          <p className="text-gray-700 break-words">{comment.content}</p>
        </div>
      </div>
    </div>
  );
};

const CommentsSection = ({
  comments,
  newComment,
  onCommentChange,
  onCommentSubmit,
  onCommentDelete,
  isSubmitting,
}) => {
  const user = getUserInfo();
  const hasComments = comments.length > 0;

  return (
    <div className="space-y-6">
      {/* FORM */}
      {user ? (
        <div className="bg-gray-50 p-6 rounded-xl">
          <form onSubmit={onCommentSubmit}>
            <div className="flex space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-full flex items-center justify-center text-white font-bold">
                {user.username?.charAt(0).toUpperCase()}
              </div>

              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                  Tambahkan Komentar
                </label>
                <textarea
                  value={newComment}
                  onChange={onCommentChange}
                  placeholder="Tuliskan komentar..."
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                  rows={4}
                  maxLength={500}
                  required
                  disabled={isSubmitting}
                />

                <div className="flex justify-between mt-2 text-sm">
                  <span className="text-gray-500">{newComment.length}/500</span>
                  <button
                    disabled={!newComment.trim() || isSubmitting}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2 rounded-lg"
                  >
                    {isSubmitting ? "Memposting..." : "Kirim"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      ) : (
        <div className="bg-cyan-50 border border-cyan-200 p-6 rounded-xl text-center">
          <p className="text-cyan-800">
            Anda harus{" "}
            <Link to="/login" className="font-semibold text-cyan-600 underline">
              login
            </Link>{" "}
            untuk berkomentar.
          </p>
        </div>
      )}

      {/* LIST */}
      {!hasComments ? (
        <div className="text-center py-12 text-gray-400">
          Belum ada komentar
        </div>
      ) : (
        comments.map((c) => (
          <CommentItem key={c._id} comment={c} onDelete={onCommentDelete} />
        ))
      )}
    </div>
  );
};

// ============================================================================
// DOCUMENT DETAILS
// ============================================================================
const DocumentDetails = ({ document }) => {
  const fileExt = getFileExtension(document.filename);
  const fileType = getFileType(document.filename);

  const details = [
    { label: "Judul", value: document.title, icon: "📄" },
    { label: "Deskripsi", value: document.description, icon: "📝" },
    {
      label: "Nama File",
      value: document.originalFilename || document.filename,
      icon: "📁",
    },
    {
      label: "Tipe File",
      value: `${fileExt.toUpperCase()} • ${fileType}`,
      icon: "🔍",
    },
    {
      label: "Ukuran File",
      value: formatFileSize(document.fileSize),
      icon: "💾",
    },
    {
      label: "Kategori",
      value: document.category?.name || "Tidak ada kategori",
      icon: "📂",
    },
    {
      label: "Uploader",
      value: document.uploader?.username,
      icon: "👤",
    },
    {
      label: "Tanggal Upload",
      value: formatDate(document.createdAt),
      icon: "📅",
    },
    {
      label: "Terakhir Update",
      value: formatDate(document.updatedAt),
      icon: "🔄",
    },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {details.map((d, i) => (
        <div
          key={i}
          className="bg-gray-50 border border-gray-200 rounded-xl p-6"
        >
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-xl">{d.icon}</span>
            <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-800">
              {d.label}
            </h3>
          </div>
          <p className="text-gray-700 pl-9 break-words">{d.value}</p>
        </div>
      ))}
    </div>
  );
};
// ============================================================================
// MAIN PAGE COMPONENT
// ============================================================================
const DocumentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState(null);
  const [comments, setComments] = useState([]);
  const [activeTab, setActiveTab] = useState("preview");
  const [newComment, setNewComment] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { trackDocumentView, trackDocumentDownload } = useActivity();

  // ============================================================================
  // FETCH DOCUMENT
  // ============================================================================
  const fetchDocument = useCallback(async () => {
    try {
      setError(null);
      const result = await apiUtils.safeGet(`/documents/${id}`);

      if (!result.success) {
        setError("Dokumen tidak ditemukan");
        return;
      }

      const doc = extractPayload(result);
      if (!doc) {
        setError("Dokumen tidak ditemukan");
        return;
      }

      setDocument(doc);

      // Tracking view
      if (trackDocumentView) {
        await trackDocumentView(id);
      }
    } catch (err) {
      console.error("Error fetching document:", err);
      setError("Gagal memuat dokumen. Silakan coba lagi.");
    }
  }, [id, trackDocumentView]);

  // ============================================================================
  // FETCH COMMENTS
  // ============================================================================
  const fetchComments = useCallback(async () => {
    try {
      const result = await apiUtils.safeGet(`/comments/document/${id}`);
      if (!result.success) return;

      const data = extractPayload(result);
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching comments:", err);
    }
  }, [id]);

  // ============================================================================
  // INITIAL LOAD
  // ============================================================================
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        await Promise.all([fetchDocument(), fetchComments()]);
      } catch (err) {
        console.error("Load error:", err);
        setError("Gagal memuat data.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [fetchDocument, fetchComments]);

  // Refresh comments when opening comment tab
  useEffect(() => {
    if (activeTab === "comments") fetchComments();
  }, [activeTab, fetchComments]);

  // ============================================================================
  // COMMENT HANDLER
  // ============================================================================
  const handleCommentChange = (e) => setNewComment(e.target.value);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmittingComment(true);
    try {
      const result = await apiUtils.safePost("/comments", {
        documentId: id,
        content: newComment.trim(),
      });

      if (!result.success) {
        alert("Gagal menambahkan komentar");
        return;
      }

      const newData = extractPayload(result);
      setComments((prev) => [newData, ...prev]);
      setNewComment("");
    } catch (err) {
      console.error("Post comment error:", err);
      alert("Terjadi kesalahan saat mengirim komentar.");
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!window.confirm("Yakin ingin menghapus komentar?")) return;

    try {
      const result = await apiUtils.safeDelete(`/comments/${commentId}`);

      if (!result.success) {
        alert("Gagal menghapus komentar");
        return;
      }

      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch (err) {
      console.error("Delete comment error:", err);
      alert("Terjadi kesalahan saat menghapus komentar.");
    }
  };

  // ============================================================================
  // DOWNLOAD HANDLER ↘️ (Dengan canDownload)
  // ============================================================================
  const handleDownload = async () => {
    if (!document) return;
    if (document.canDownload === false) {
      alert("Download file tidak diizinkan untuk dokumen ini.");
      return;
    }

    const url = buildDownloadUrl(document._id);

    try {
      if (trackDocumentDownload) {
        await trackDocumentDownload(document._id);
      }
    } catch {
      // tracking boleh error tapi download tetap jalan
    }

    window.open(url, "_blank");
  };

  // ============================================================================
  // PREVIEW SELECTOR
  // ============================================================================
  const renderPreview = () => {
    if (!document) return null;

    const filetype = getFileType(document.filename);
    const downloadUrl = buildDownloadUrl(document._id);
    const canDownload = document.canDownload !== false;

    switch (filetype) {
      case "pdf":
        return (
          <PdfPreview
            document={document}
            downloadUrl={downloadUrl}
            canDownload={canDownload}
          />
        );

      case "image":
        return (
          <ImagePreview
            document={document}
            downloadUrl={downloadUrl}
            canDownload={canDownload}
          />
        );

      default:
        return (
          <UnsupportedPreview
            fileExtension={getFileExtension(document.filename)}
            downloadUrl={downloadUrl}
            canDownload={canDownload}
          />
        );
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "preview":
        return renderPreview();

      case "comments":
        return (
          <CommentsSection
            comments={comments}
            newComment={newComment}
            onCommentChange={handleCommentChange}
            onCommentSubmit={handleCommentSubmit}
            onCommentDelete={handleCommentDelete}
            isSubmitting={submittingComment}
          />
        );

      case "details":
        return <DocumentDetails document={document} />;

      default:
        return renderPreview();
    }
  };

  // ============================================================================
  // LOADING / ERROR / NOT FOUND
  // ============================================================================
  if (loading)
    return <LoadingSpinner message="Memuat detail dokumen..." />;

  if (error || !document) return <DocumentNotFound />;

  // ============================================================================
  // PAGE RETURN (FINAL RENDER)
  // ============================================================================
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER */}
        <DocumentHeader
          document={document}
          onDownload={document.canDownload === false ? null : handleDownload}
        />

        {/* CONTAINER */}
        <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">
          <TabNavigation
            activeTab={activeTab}
            onTabChange={setActiveTab}
            commentsCount={comments.length}
          />

          <div className="p-6 lg:p-8">{renderContent()}</div>
        </div>

        {/* BACK BUTTON */}
        <div className="text-center mt-8">
          <button
            onClick={() => navigate("/repository")}
            className="text-cyan-600 hover:text-cyan-700 inline-flex items-center font-medium transition-colors"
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
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Kembali ke Repository
          </button>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailPage;
