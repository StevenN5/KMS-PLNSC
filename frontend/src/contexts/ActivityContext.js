// src/contexts/ActivityContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';
import { apiUtils } from '../api/axios';

const ActivityContext = createContext();

export const useActivity = () => {
  const context = useContext(ActivityContext);
  if (!context) {
    throw new Error('useActivity must be used within ActivityProvider');
  }
  return context;
};

export const ActivityProvider = ({ children }) => {
  const [activities, setActivities] = useState([]);
  const [viewedDocuments, setViewedDocuments] = useState([]);
  const [examHistory, setExamHistory] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);

  // Clear error state
  const clearError = useCallback(() => setError(null), []);

  // ==================== CORE TRACKING ====================
  const trackDocumentView = useCallback(async (documentId) => {
    try {
      setLoading(true);
      clearError();
      
      console.log(`📚 Tracking document view: ${documentId}`);
      const result = await apiUtils.trackDocumentView(documentId);
      
      if (result.success) {
        console.log('✅ Document view tracked');
        return { success: true };
      } else if (result.useFallback) {
        console.log('⚠️ Using fallback tracking');
        setUsingFallback(true);
        return { success: true, usingFallback: true };
      } else {
        setError(result.error || 'Failed to track document view');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to track document view';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  const trackActivity = useCallback(async (activityData) => {
    try {
      console.log('📝 Tracking activity:', activityData);
      const result = await apiUtils.safePost('/activities/track', activityData);
      
      if (result.success) {
        console.log('✅ Activity tracked');
        return { success: true, data: result.data };
      } else {
        setError(result.error || 'Failed to track activity');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to track activity';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    }
  }, []);

  // ==================== DATA LOADING ====================
  const loadUserActivities = useCallback(async (limit = 20) => {
    setLoading(true);
    clearError();
    
    try {
      console.log('🔄 Loading user activities...');
      const result = await apiUtils.safeGet('/activities/history', { 
        params: { limit } 
      });
      
      if (result.success) {
        const data = result.data.data || result.data || [];
        setActivities(data);
        console.log(`✅ Loaded ${data.length} activities`);
        return { success: true, data };
      } else {
        setError(result.error || 'Failed to load activities');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to load activities';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  const loadExamHistory = useCallback(async (userId = null) => {
    setLoading(true);
    clearError();
    setUsingFallback(false);
    
    try {
      console.log('🔄 Loading exam history...');
      const result = await apiUtils.smartHistoryGet('exams', userId);
      
      if (result.success) {
        const data = result.data.data || [];
        setExamHistory(data);
        setUsingFallback(result.useFallback);
        console.log(`✅ Loaded ${data.length} exam records`);
        return { 
          success: true, 
          data, 
          usingFallback: result.useFallback 
        };
      } else {
        setError(result.error || 'Failed to load exam history');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to load exam history';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  const loadViewedDocuments = useCallback(async (userId = null) => {
    setLoading(true);
    clearError();
    setUsingFallback(false);
    
    try {
      console.log('🔄 Loading viewed documents...');
      const result = await apiUtils.smartHistoryGet('documents', userId);
      
      if (result.success) {
        const data = result.data.data || [];
        setViewedDocuments(data);
        setUsingFallback(result.useFallback);
        console.log(`✅ Loaded ${data.length} viewed documents`);
        return { 
          success: true, 
          data, 
          usingFallback: result.useFallback 
        };
      } else {
        setError(result.error || 'Failed to load viewed documents');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to load viewed documents';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  const loadUserStats = useCallback(async () => {
    setLoading(true);
    clearError();
    
    try {
      console.log('🔄 Loading user stats...');
      const result = await apiUtils.safeGet('/activities/stats');
      
      if (result.success) {
        const data = result.data.data || result.data || {};
        setStats(data);
        console.log('✅ User stats loaded');
        return { success: true, data };
      } else {
        setError(result.error || 'Failed to load stats');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to load stats';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  // ==================== BATCH OPERATIONS ====================
  const batchTrackDocumentViews = useCallback(async (documentIds) => {
    try {
      setLoading(true);
      clearError();
      
      console.log(`📚 Batch tracking ${documentIds.length} documents`);
      const activities = documentIds.map(documentId => ({
        action: 'Viewed',
        document: `Document: ${documentId}`,
        documentId,
        type: 'document',
        category: 'document',
        icon: '📄'
      }));
      
      const result = await apiUtils.batchTrack(activities);
      
      if (result.success) {
        console.log(`✅ Batch tracked ${result.successCount} documents`);
        return { 
          success: true, 
          successCount: result.successCount,
          total: result.total 
        };
      } else {
        setError(result.error || 'Batch tracking failed');
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Batch tracking failed';
      setError(errorMsg);
      console.error('❌', errorMsg, err);
      return { success: false, error: errorMsg };
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  // ==================== BACKWARD COMPATIBILITY ====================
  const recordDocumentView = useCallback(async (documentId) => {
    return await trackDocumentView(documentId);
  }, [trackDocumentView]);

  const recordExamActivity = useCallback(async (examId, action, metadata = {}) => {
    return await apiUtils.trackExamActivity(examId, action, metadata);
  }, []);

  const getActivitySummary = useCallback(() => {
    const totalActivities = activities.length;
    const totalDocuments = viewedDocuments.length;
    const totalExams = examHistory.length;
    
    const recentActivity = activities.slice(0, 5);
    const recentDocuments = viewedDocuments.slice(0, 5);
    const recentExams = examHistory.slice(0, 5);
    
    return {
      totals: { totalActivities, totalDocuments, totalExams },
      recent: { recentActivity, recentDocuments, recentExams },
      stats: stats || {},
      usingFallback
    };
  }, [activities, viewedDocuments, examHistory, stats, usingFallback]);

  // ==================== PROVIDER VALUE ====================
  const value = {
    // State
    activities,
    viewedDocuments,
    examHistory,
    stats,
    loading,
    error,
    usingFallback,
    
    // Actions
    trackDocumentView,
    trackActivity,
    loadUserActivities,
    loadExamHistory,
    loadViewedDocuments,
    loadUserStats,
    batchTrackDocumentViews,
    clearError,
    
    // Utilities
    getActivitySummary,
    
    // Backward Compatibility
    recordDocumentView,
    recordExamActivity
  };

  return (
    <ActivityContext.Provider value={value}>
      {children}
    </ActivityContext.Provider>
  );
};

// Export hook for easy use
export default useActivity;