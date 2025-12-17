import React, { useState, useEffect } from 'react';

const FilterSidebar = ({ onFilterChange, categories = [], availablePeriods = [] }) => {
    const [filters, setFilters] = useState({
        category: {},
        kategori: {},
        departemen: {},
        tipe_dokumen: {},
        status: {},
        periode: {}
    });

    const [expandedSections, setExpandedSections] = useState({});

    // ✅ Initialize expanded sections
    useEffect(() => {
        const initialExpanded = {
            category: true,
            kategori: true,
            departemen: false,
            tipe_dokumen: true,
            status: true,
            periode: true
        };
        setExpandedSections(initialExpanded);
    }, []);

    // ✅ Safe categories handling
    const safeCategories = Array.isArray(categories) ? categories : [];
    const safePeriods = Array.isArray(availablePeriods) ? availablePeriods : [];

    const handleFilterChange = (category, value) => {
        const newFilters = {
            ...filters,
            [category]: {
                ...filters[category],
                [value]: !filters[category]?.[value]
            }
        };
        
        setFilters(newFilters);
        
        if (onFilterChange) {
            const activeFilters = {};
            Object.keys(newFilters).forEach(cat => {
                activeFilters[cat] = Object.keys(newFilters[cat]).filter(
                    item => newFilters[cat][item]
                );
            });
            onFilterChange(activeFilters);
        }
    };

    const toggleSection = (sectionId) => {
        setExpandedSections(prev => ({
            ...prev,
            [sectionId]: !prev[sectionId]
        }));
    };

    const resetFilters = () => {
        const resetState = {
            category: {},
            kategori: {},
            departemen: {},
            tipe_dokumen: {},
            status: {},
            periode: {}
        };
        setFilters(resetState);
        if (onFilterChange) {
            const emptyFilters = {
                category: [],
                kategori: [],
                departemen: [],
                tipe_dokumen: [],
                status: [],
                periode: []
            };
            onFilterChange(emptyFilters);
        }
    };

    // ✅ Count active filters
    const getActiveFilterCount = (category) => {
        return Object.values(filters[category] || {}).filter(Boolean).length;
    };

    const kmsSections = [
        {
            id: 'category',
            title: 'Kategori',
            type: 'simple',
            items: safeCategories.length > 0 
                ? safeCategories.map(cat => cat.name)
                : ['General', 'Technical', 'Reports']
        },
        {
            id: 'kategori',
            title: 'Jenis Dokumen',
            type: 'simple',
            items: [
                'Prosedur Operasional',
                'Panduan Teknis', 
                'Kebijakan Perusahaan',
                'Laporan Tahunan',
                'Standar Kualitas',
                'Manual Pengguna'
            ]
        },
        {
            id: 'departemen',
            title: 'Departemen',
            type: 'nested',
            items: [
                {
                    label: 'Divisi Teknologi',
                    children: [
                        'IT Infrastructure',
                        'Software Development', 
                        'Network Security',
                        'Data Center',
                        'Cloud Services'
                    ]
                },
                {
                    label: 'Divisi Operasi',
                    children: [
                        'Power Generation',
                        'Transmission',
                        'Distribution',
                        'Maintenance',
                        'Grid Management'
                    ]
                },
                {
                    label: 'Divisi Bisnis',
                    children: [
                        'Customer Service',
                        'Billing & Collection',
                        'Business Development',
                        'Strategic Planning'
                    ]
                }
            ]
        },
        {
            id: 'tipe_dokumen',
            title: 'Tipe File',
            type: 'simple',
            items: [
                'PDF',
                'Word Document',
                'Excel Spreadsheet', 
                'PowerPoint Presentation',
                'Image Files',
                'Video Tutorial'
            ]
        },
        {
            id: 'status',
            title: 'Status',
            type: 'simple',
            items: [
                'Draft',
                'Review', 
                'Approved',
                'Published',
                'Archived'
            ]
        },
        {
            id: 'periode',
            title: 'Periode 6 Bulan',
            type: 'simple', 
            items: safePeriods.length > 0 
                ? safePeriods 
                : ['Jan-Jun 2024', 'Jul-Des 2023', 'Jan-Jun 2023']
        }
    ];

    const renderFilterSection = (section) => {
        const isExpanded = expandedSections[section.id];
        const activeCount = getActiveFilterCount(section.id);

        return (
            <div key={section.id} className="border-b border-gray-100 pb-6 last:border-b-0">
                {/* Section Header */}
                <button
                    onClick={() => toggleSection(section.id)}
                    className="flex items-center justify-between w-full mb-4 focus:outline-none"
                >
                    <h3 className="font-semibold text-gray-800 flex items-center">
                        <svg 
                            className={`w-4 h-4 mr-2 text-cyan-600 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        {section.title}
                    </h3>
                    <div className="flex items-center space-x-2">
                        {activeCount > 0 && (
                            <span className="bg-cyan-100 text-cyan-800 text-xs px-2 py-1 rounded-full">
                                {activeCount}
                            </span>
                        )}
                        <svg 
                            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </div>
                </button>

                {/* Section Content */}
                {isExpanded && (
                    <div className="ml-6">
                        {section.type === 'simple' ? (
                            <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                                {section.items.map((item, index) => (
                                    <label key={`${section.id}-${index}`} className="flex items-center space-x-3 cursor-pointer group">
                                        <input
                                            type="checkbox"
                                            checked={!!filters[section.id]?.[item]}
                                            onChange={() => handleFilterChange(section.id, item)}
                                            className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500 transition duration-200"
                                        />
                                        <span className="text-sm text-gray-700 group-hover:text-cyan-700 transition-colors flex-1">
                                            {item}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        ) : (
                            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                {section.items.map((group, groupIndex) => (
                                    <div key={groupIndex}>
                                        <h4 className="text-sm font-medium text-gray-600 mb-2 px-1">{group.label}</h4>
                                        <div className="space-y-2 ml-2">
                                            {group.children.map((item, itemIndex) => (
                                                <label key={`${section.id}-${groupIndex}-${itemIndex}`} className="flex items-center space-x-3 cursor-pointer group">
                                                    <input
                                                        type="checkbox"
                                                        checked={!!filters[section.id]?.[item]}
                                                        onChange={() => handleFilterChange(section.id, item)}
                                                        className="w-4 h-4 text-cyan-600 border-gray-300 rounded focus:ring-cyan-500 transition duration-200"
                                                    />
                                                    <span className="text-sm text-gray-700 group-hover:text-cyan-700 transition-colors flex-1">
                                                        {item}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    // ✅ Calculate total active filters
    const totalActiveFilters = Object.values(filters).reduce(
        (total, category) => total + Object.values(category).filter(Boolean).length, 0
    );

    return (
        <div className="w-80 bg-white rounded-lg shadow-sm border border-gray-200 h-fit sticky top-24">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-cyan-50 to-blue-50 rounded-t-lg">
                <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-gray-800">Filter Dokumen</h2>
                    {totalActiveFilters > 0 && (
                        <span className="bg-cyan-600 text-white text-xs px-2 py-1 rounded-full">
                            {totalActiveFilters}
                        </span>
                    )}
                </div>
                <p className="text-sm text-gray-600">
                    Saring dokumen berdasarkan kriteria
                </p>
            </div>

            {/* Filter Sections */}
            <div className="p-6 space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto">
                {kmsSections.map(renderFilterSection)}
            </div>

            {/* Action Buttons */}
            <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
                <div className="flex space-x-3">
                    <button 
                        onClick={resetFilters}
                        disabled={totalActiveFilters === 0}
                        className="flex-1 px-4 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Reset Filter
                    </button>
                    <button 
                        onClick={() => console.log('Applied filters:', filters)}
                        className="flex-1 px-4 py-2 text-sm text-white bg-cyan-600 border border-transparent rounded-lg hover:bg-cyan-700 disabled:bg-cyan-400 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                        </svg>
                        Terapkan
                    </button>
                </div>
                
                {/* Quick Stats */}
                {totalActiveFilters > 0 && (
                    <div className="mt-3 text-center">
                        <p className="text-xs text-gray-500">
                            {totalActiveFilters} filter aktif
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterSidebar;