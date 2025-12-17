import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUtils } from '../api/axios';

const DocumentUploadForm = () => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        categoryId: '',
        // ✅ default: boleh di-download
        allowDownload: 'true',
    });
    const [file, setFile] = useState(null);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    // Fetch categories from API - DIPERBAIKI
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                console.log('🔄 Fetching categories for upload form...');
                setCategoriesLoading(true);
                
                const result = await apiUtils.safeGet('/categories');
                console.log('📦 Categories API response:', result);
                
                if (result.success) {
                    const categoriesData = result.data || [];
                    console.log(`✅ Loaded ${categoriesData.length} categories from database`, categoriesData);
                    
                    if (categoriesData.length > 0) {
                        setCategories(categoriesData);
                    } else {
                        console.warn('⚠️ No categories found in database');
                        setError('No categories available. Please contact administrator to add categories.');
                    }
                } else {
                    console.error('❌ Categories API returned error:', result.message);
                    setError('Failed to load categories: ' + (result.message || 'Unknown error'));
                }
            } catch (err) {
                console.error('❌ Error fetching categories:', err);
                setError('Failed to load categories. Please try again later.');
            } finally {
                setCategoriesLoading(false);
            }
        };

        fetchCategories();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
        if (error) setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const validationError = validateForm();
        if (validationError) {
            setError(validationError);
            return;
        }

        setLoading(true);
        setError('');

        const submitData = new FormData();
        submitData.append('title', formData.title.trim());
        submitData.append('description', formData.description.trim());
        submitData.append('categoryId', formData.categoryId);
        submitData.append('document', file);
        // ✅ kirim allowDownload ke backend sebagai string 'true' / 'false'
        submitData.append('allowDownload', formData.allowDownload);

        console.log('📤 Uploading document:', {
            title: formData.title.trim(),
            categoryId: formData.categoryId,
            categoryName: categories.find(cat => cat._id === formData.categoryId)?.name,
            allowDownload: formData.allowDownload,
            file: file.name,
            size: (file.size / 1024 / 1024).toFixed(2) + ' MB'
        });

        try {
            const result = await apiUtils.safePost('/documents/upload', submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (result.success) {
                console.log('✅ Upload successful:', result.data);
                alert('Document uploaded successfully!');
                navigate('/repository');
            } else {
                throw new Error(result.message || 'Upload failed');
            }
            
        } catch (err) {
            console.error('❌ Upload error:', err);
            
            let errorMessage = 'Upload failed. Please try again.';
            
            if (err.response?.status === 500) {
                const serverError = err.response.data;
                if (serverError.message?.includes('Validation failed')) {
                    errorMessage = `Validation error: ${serverError.message}`;
                } else if (serverError.message?.includes('category')) {
                    errorMessage = 'Invalid category selected.';
                } else {
                    errorMessage = 'Server error. Please try again or contact administrator.';
                }
            } else if (err.code === 'ECONNABORTED') {
                errorMessage = 'Request timeout. File might be too large or network is slow.';
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message === 'Network Error') {
                errorMessage = 'Network error. Please check your internet connection.';
            } else if (err.response?.status === 413) {
                errorMessage = 'File too large. Please select a smaller file.';
            } else if (err.response?.status === 400) {
                errorMessage = 'Invalid request. Please check your input.';
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    // Comprehensive form validation
    const validateForm = () => {
        if (!formData.title.trim()) return 'Please enter a document title';
        if (!formData.description.trim()) return 'Please enter a description';
        if (!formData.categoryId) return 'Please select a category';
        if (!file) return 'Please select a file to upload';
        
        if (formData.title.trim().length < 2) return 'Title must be at least 2 characters long';
        if (formData.description.trim().length < 10) return 'Description must be at least 10 characters long';
        
        return null;
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            try {
                validateFile(selectedFile);
                setFile(selectedFile);
                
                if (!formData.title.trim()) {
                    const fileNameWithoutExt = selectedFile.name.replace(/\.[^/.]+$/, "");
                    setFormData(prev => ({ ...prev, title: fileNameWithoutExt }));
                }
                setError('');
            } catch (err) {
                setError(err.message);
                e.target.value = '';
                setFile(null);
            }
        }
    };

    // File validation
    const validateFile = (selectedFile) => {
        const maxSize = 50 * 1024 * 1024; // 50MB
        if (selectedFile.size > maxSize) {
            throw new Error('File size too large. Maximum size is 50MB.');
        }

        const allowedTypes = [
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
            'image/jpeg', 'image/png', 'image/gif', 
            'text/plain'
        ];
        
        if (!allowedTypes.includes(selectedFile.type)) {
            throw new Error('File type not supported. Please select a valid document or image file.');
        }
    };

    const handleRemoveFile = () => {
        setFile(null);
        setError('');
        const fileInput = document.getElementById('document');
        if (fileInput) fileInput.value = '';
    };

    // Safe categories rendering
    const renderCategoryOptions = () => {
        if (categoriesLoading) {
            return <option value="" disabled>Loading categories...</option>;
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            return <option value="" disabled>No categories available</option>;
        }

        return categories.map((category) => (
            <option key={category._id} value={category._id}>
                {category.name} {category.description ? `- ${category.description}` : ''}
            </option>
        ));
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900">Upload Document</h1>
                        <p className="text-gray-600 mt-2">Add a new document to the repository</p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                            <div className="flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {error}
                            </div>
                        </div>
                    )}

                    {/* Upload Form */}
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title Field */}
                        <div>
                            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                                Document Title *
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200"
                                placeholder="Enter document title"
                                required
                                minLength={2}
                                maxLength={200}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                {formData.title.length}/200 characters
                            </p>
                        </div>

                        {/* Description Field */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                                Description *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleInputChange}
                                rows="4"
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200 resize-vertical"
                                placeholder="Enter document description"
                                required
                                minLength={10}
                                maxLength={1000}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                {formData.description.length}/1000 characters
                            </p>
                        </div>

                        {/* Category Field */}
                        <div>
                            <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
                                Category *
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition duration-200 bg-white"
                                required
                                disabled={categoriesLoading || categories.length === 0}
                            >
                                <option value="">
                                    {categoriesLoading 
                                        ? 'Loading categories...' 
                                        : categories.length === 0 
                                            ? 'No categories available'
                                            : '-- Select a Category --'
                                    }
                                </option>
                                {renderCategoryOptions()}
                            </select>
                            <div className="mt-2">
                                {categoriesLoading ? (
                                    <p className="text-sm text-blue-600 flex items-center">
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-blue-600" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Loading categories from database...
                                    </p>
                                ) : categories.length === 0 ? (
                                    <p className="text-sm text-amber-600 flex items-center">
                                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                        No categories available. Please contact administrator.
                                    </p>
                                ) : (
                                    <p className="text-sm text-green-600">
                                        ✅ {categories.length} categories loaded from database
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* ✅ Download Permission (Admin-style toggle) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Download Permission
                            </label>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition ${
                                    formData.allowDownload === 'true'
                                        ? 'border-cyan-500 bg-cyan-50'
                                        : 'border-gray-300 bg-white hover:bg-gray-50'
                                }`}>
                                    <input
                                        type="radio"
                                        name="allowDownload"
                                        value="true"
                                        checked={formData.allowDownload === 'true'}
                                        onChange={handleInputChange}
                                        className="h-4 w-4 text-cyan-600 border-gray-300 focus:ring-cyan-500"
                                    />
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900">Enabled</p>
                                        <p className="text-xs text-gray-500">
                                            Users can download this document.
                                        </p>
                                    </div>
                                </label>

                                <label className={`flex items-center p-3 border rounded-lg cursor-pointer transition ${
                                    formData.allowDownload === 'false'
                                        ? 'border-amber-500 bg-amber-50'
                                        : 'border-gray-300 bg-white hover:bg-gray-50'
                                }`}>
                                    <input
                                        type="radio"
                                        name="allowDownload"
                                        value="false"
                                        checked={formData.allowDownload === 'false'}
                                        onChange={handleInputChange}
                                        className="h-4 w-4 text-amber-600 border-gray-300 focus:ring-amber-500"
                                    />
                                    <div className="ml-3">
                                        <p className="text-sm font-medium text-gray-900">Disabled</p>
                                        <p className="text-xs text-gray-500">
                                            Users can only preview (if supported), download is blocked.
                                        </p>
                                    </div>
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                This setting can be changed later in the document settings.
                            </p>
                        </div>

                        {/* File Upload Field */}
                        <div>
                            <label htmlFor="document" className="block text-sm font-medium text-gray-700 mb-2">
                                Select File *
                            </label>
                            <div className="flex items-center justify-center w-full">
                                <label htmlFor="document" className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer transition duration-200 ${
                                    file ? 'border-green-300 bg-green-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100'
                                }`}>
                                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                        <svg className={`w-8 h-8 mb-3 ${file ? 'text-green-500' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="mb-2 text-sm text-gray-500">
                                            <span className="font-semibold">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-gray-500">PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, Images, TXT (Max 50MB)</p>
                                    </div>
                                    <input
                                        id="document"
                                        type="file"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.txt"
                                        required
                                    />
                                </label>
                            </div>
                            
                            {/* Selected file info */}
                            {file && (
                                <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center">
                                            <svg className="w-5 h-5 text-green-600 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                            <span className="text-sm font-medium text-green-800">
                                                {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                                            </span>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleRemoveFile}
                                            className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition duration-200"
                                            title="Remove file"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-3 pt-4">
                            <button
                                type="submit"
                                disabled={loading || categories.length === 0}
                                className="flex-1 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 disabled:scale-100 flex items-center justify-center"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 01 1 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        Upload Document
                                    </>
                                )}
                            </button>
                            
                            <button
                                type="button"
                                onClick={() => navigate('/repository')}
                                disabled={loading}
                                className="flex-1 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
                            >
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default DocumentUploadForm;
