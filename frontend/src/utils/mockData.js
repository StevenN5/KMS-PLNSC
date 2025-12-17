// src/utils/mockData.js

// Mock categories for consistent testing
export const mockCategories = [
  { _id: 'cat1', name: 'Pedoman Kerja', description: 'Dokumen pedoman kerja perusahaan' },
  { _id: 'cat2', name: 'Laporan Keuangan', description: 'Dokumen laporan keuangan perusahaan' },
  { _id: 'cat3', name: 'SOP Maintenance', description: 'Standar operasional prosedur maintenance' },
  { _id: 'cat4', name: 'Training Material', description: 'Materi training dan pembelajaran' },
  { _id: 'cat5', name: 'Policy & Procedure', description: 'Kebijakan dan prosedur perusahaan' },
];

// Mock users
export const mockUsers = [
  { _id: 'user1', username: 'admin2', name: 'Admin Dua', email: 'admin2@plnsc.co.id' },
  { _id: 'user2', username: 'user1', name: 'User Satu', email: 'user1@plnsc.co.id' },
  { _id: 'user3', username: 'tech1', name: 'Teknisi Satu', email: 'tech1@plnsc.co.id' },
  { _id: 'user4', username: 'engineer1', name: 'Engineer Satu', email: 'engineer1@plnsc.co.id' },
];

// Generate mock documents
const generateMockDocuments = () => {
  const documents = [
    {
      _id: 'doc1',
      title: 'Pedoman Kerja PLN 2024',
      description: 'Pedoman kerja resmi untuk semua pegawai PLN tahun 2024',
      category: mockCategories[0],
      fileType: 'application/pdf',
      fileSize: 692180, // 692.18 KB
      uploader: mockUsers[0],
      viewCount: 88,
      downloadCount: 15,
      createdAt: '2024-12-04T08:00:00.000Z',
      updatedAt: '2024-12-04T08:00:00.000Z'
    },
    {
      _id: 'doc2',
      title: 'Laporan Keuangan Q3 2024',
      description: 'Laporan keuangan triwulan ketiga tahun 2024',
      category: mockCategories[1],
      fileType: 'application/pdf',
      fileSize: 1536000, // 1.5 MB
      uploader: mockUsers[0],
      viewCount: 45,
      downloadCount: 8,
      createdAt: '2024-12-03T14:30:00.000Z',
      updatedAt: '2024-12-03T14:30:00.000Z'
    },
    {
      _id: 'doc3',
      title: 'SOP Maintenance Transformator',
      description: 'Standar operasional prosedur untuk maintenance transformator',
      category: mockCategories[2],
      fileType: 'application/pdf',
      fileSize: 892000, // 892 KB
      uploader: mockUsers[2],
      viewCount: 32,
      downloadCount: 12,
      createdAt: '2024-12-02T08:45:00.000Z',
      updatedAt: '2024-12-02T08:45:00.000Z'
    },
    {
      _id: 'doc4',
      title: 'Training Safety Electrical',
      description: 'Materi training keselamatan kerja listrik',
      category: mockCategories[3],
      fileType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      fileSize: 2457600, // 2.4 MB
      uploader: mockUsers[0],
      viewCount: 67,
      downloadCount: 20,
      createdAt: '2024-12-01T10:15:00.000Z',
      updatedAt: '2024-12-01T10:15:00.000Z'
    },
    {
      _id: 'doc5',
      title: 'Prosedur Audit Internal',
      description: 'Prosedur standar untuk audit internal perusahaan',
      category: mockCategories[4],
      fileType: 'application/msword',
      fileSize: 512000, // 512 KB
      uploader: mockUsers[1],
      viewCount: 29,
      downloadCount: 5,
      createdAt: '2024-11-30T16:20:00.000Z',
      updatedAt: '2024-11-30T16:20:00.000Z'
    },
  ];
  
  return documents;
};

// Generate mock viewed documents
export const mockViewedDocuments = [
  {
    _id: 'act1',
    user: mockUsers[1],
    document: generateMockDocuments()[0],
    activityType: 'document_view',
    viewCount: 3,
    lastViewedAt: '2024-12-04T10:51:00.000Z',
    createdAt: '2024-12-04T10:51:00.000Z',
    updatedAt: '2024-12-04T10:51:00.000Z'
  },
  {
    _id: 'act2',
    user: mockUsers[1],
    document: generateMockDocuments()[1],
    activityType: 'document_view',
    viewCount: 1,
    lastViewedAt: '2024-12-04T09:15:00.000Z',
    createdAt: '2024-12-04T09:15:00.000Z',
    updatedAt: '2024-12-04T09:15:00.000Z'
  }
];

// Mock viewed documents for admin (all users)
export const mockAllUsersDocuments = [
  ...mockViewedDocuments,
  {
    _id: 'act3',
    user: mockUsers[3],
    document: generateMockDocuments()[2],
    activityType: 'document_view',
    viewCount: 2,
    lastViewedAt: '2024-12-04T11:30:00.000Z',
    createdAt: '2024-12-04T11:30:00.000Z',
    updatedAt: '2024-12-04T11:30:00.000Z'
  },
  {
    _id: 'act4',
    user: mockUsers[2],
    document: generateMockDocuments()[3],
    activityType: 'document_view',
    viewCount: 5,
    lastViewedAt: '2024-12-04T14:20:00.000Z',
    createdAt: '2024-12-04T14:20:00.000Z',
    updatedAt: '2024-12-04T14:20:00.000Z'
  },
  {
    _id: 'act5',
    user: mockUsers[0],
    document: generateMockDocuments()[0],
    activityType: 'document_view',
    viewCount: 12,
    lastViewedAt: '2024-12-04T16:45:00.000Z',
    createdAt: '2024-12-04T16:45:00.000Z',
    updatedAt: '2024-12-04T16:45:00.000Z'
  }
];

// Mock exam history for regular user
export const mockExamHistory = [
  {
    _id: 'exam1',
    user: { _id: 'user2', username: 'user1', name: 'User Satu' },
    exam: {
      _id: 'exam1',
      title: 'Tes Pengetahuan Dasar Listrik',
      passingGrade: 70,
      duration: 60,
      category: { _id: 'cat4', name: 'Training Material' }
    },
    score: 85.5,
    timeSpent: 1800, // 30 minutes
    status: 'completed',
    submittedAt: '2024-12-04T10:30:00.000Z',
    createdAt: '2024-12-04T10:30:00.000Z'
  }
];

// Mock exam history for admin (all users)
export const mockAllUsersHistory = [
  ...mockExamHistory,
  {
    _id: 'exam2',
    user: { _id: 'user1', username: 'admin2', name: 'Admin Dua' },
    exam: {
      _id: 'exam2',
      title: 'Tes Safety Procedure',
      passingGrade: 80,
      duration: 45,
      category: { _id: 'cat3', name: 'SOP Maintenance' }
    },
    score: 92.0,
    timeSpent: 2400, // 40 minutes
    status: 'completed',
    submittedAt: '2024-12-04T09:15:00.000Z',
    createdAt: '2024-12-04T09:15:00.000Z'
  },
  {
    _id: 'exam3',
    user: { _id: 'user3', username: 'tech1', name: 'Teknisi Satu' },
    exam: {
      _id: 'exam3',
      title: 'Tes Kompetensi Teknis',
      passingGrade: 75,
      duration: 90,
      category: { _id: 'cat2', name: 'Training Material' }
    },
    score: 68.5,
    timeSpent: 3200, // 53 minutes
    status: 'completed',
    submittedAt: '2024-12-03T14:20:00.000Z',
    createdAt: '2024-12-03T14:20:00.000Z'
  }
];

// Mock activity stats
export const mockUserStats = {
  viewed: 15,
  downloaded: 8,
  uploaded: 3,
  completed: 5,
  created: 2,
  deleted: 1,
  activeDays: 7,
  totalActivities: 34
};

// Mock admin stats
export const mockAdminStats = {
  totalActivities: 125,
  recentActivities: 45,
  activeUsers: 8,
  popularActions: [
    { _id: 'Viewed', count: 85 },
    { _id: 'Completed', count: 25 },
    { _id: 'Downloaded', count: 15 }
  ],
  topDocuments: [
    {
      document: {
        _id: 'doc1',
        title: 'Pedoman Kerja PLN 2024',
        category: 'Pedoman Kerja'
      },
      viewCount: 88,
      lastViewed: '2024-12-04T10:51:00.000Z'
    },
    {
      document: {
        _id: 'doc4',
        title: 'Training Safety Electrical',
        category: 'Training Material'
      },
      viewCount: 67,
      lastViewed: '2024-12-04T14:20:00.000Z'
    }
  ],
  timeframe: 'last_30_days'
};

// Helper function to get mock data by type
export const getMockData = (type, userId = null) => {
  switch (type) {
    case 'exams':
      return userId ? mockExamHistory : mockAllUsersHistory;
    case 'documents':
      return userId ? mockViewedDocuments : mockAllUsersDocuments;
    case 'stats':
      return mockUserStats;
    case 'adminStats':
      return mockAdminStats;
    case 'categories':
      return mockCategories;
    case 'users':
      return mockUsers;
    default:
      return [];
  }
};