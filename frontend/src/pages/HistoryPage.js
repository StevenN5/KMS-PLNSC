import React from 'react';
import HistoryPanel from '../components/HistoryPanel';

const HistoryPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Riwayat Aktivitas</h1>
          <p className="text-gray-600 mt-2">
            Lihat riwayat ujian yang telah dikerjakan dan dokumen yang telah dilihat
          </p>
        </div>
        
        <HistoryPanel />
      </div>
    </div>
  );
};

export default HistoryPage;