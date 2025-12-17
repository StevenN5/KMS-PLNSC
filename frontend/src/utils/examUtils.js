// src/utils/examUtils.js

/**
 * Format exam date for display
 */
export const formatExamDate = (dateString) => {
  if (!dateString) return 'Tanggal tidak diketahui';
  
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Format tanggal tidak valid';
  }
};

/**
 * Determine exam result status
 */
export const getResultStatus = (score, passingGrade = 70) => {
  const passed = score >= passingGrade;
  
  if (passed) {
    return {
      status: 'LULUS',
      color: 'green',
      textColor: 'text-green-600',
      bgColor: 'bg-green-100',
      borderColor: 'border-green-200',
      icon: '✅'
    };
  } else {
    return {
      status: 'TIDAK LULUS',
      color: 'red',
      textColor: 'text-red-600',
      bgColor: 'bg-red-100',
      borderColor: 'border-red-200',
      icon: '❌'
    };
  }
};

/**
 * Format time spent in exam
 */
export const formatTimeSpent = (seconds) => {
  if (!seconds || seconds === 0) return '0 menit';
  
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;
  
  const parts = [];
  if (hours > 0) parts.push(`${hours} jam`);
  if (minutes > 0) parts.push(`${minutes} menit`);
  if (remainingSeconds > 0 && hours === 0) parts.push(`${remainingSeconds} detik`);
  
  return parts.join(' ') || '0 menit';
};

/**
 * Format file size with proper units
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    sizes.length - 1
  );
  
  const size = bytes / Math.pow(1024, i);
  return `${size.toFixed(2)} ${sizes[i]}`;
};

/**
 * Get appropriate document icon based on file type
 */
export const getDocumentIcon = (fileType) => {
  if (!fileType) return '📁';
  
  const type = fileType.toLowerCase();
  
  if (type.includes('pdf')) return '📕';
  if (type.includes('word') || type.includes('doc')) return '📄';
  if (type.includes('excel') || type.includes('spreadsheet') || type.includes('xls')) return '📊';
  if (type.includes('powerpoint') || type.includes('presentation') || type.includes('ppt')) return '📑';
  if (type.includes('image') || type.includes('jpg') || type.includes('jpeg') || type.includes('png') || type.includes('gif')) return '🖼️';
  if (type.includes('video') || type.includes('mp4') || type.includes('avi')) return '🎥';
  if (type.includes('audio') || type.includes('mp3') || type.includes('wav')) return '🎵';
  if (type.includes('text') || type.includes('txt')) return '📝';
  if (type.includes('zip') || type.includes('rar') || type.includes('7z')) return '📦';
  
  return '📁';
};

/**
 * Get category name from activity/document
 */
export const getCategoryName = (category) => {
  if (!category) return 'Tidak ada kategori';
  
  if (typeof category === 'object') {
    return category.name || category.title || 'Tidak ada kategori';
  }
  
  if (typeof category === 'string' && category.length > 0) {
    return category;
  }
  
  return 'Tidak ada kategori';
};

/**
 * Format duration in minutes to readable format
 */
export const formatExamDuration = (minutes) => {
  if (!minutes || minutes < 0) return 'Tidak ditentukan';
  
  if (minutes < 60) {
    return `${minutes} menit`;
  } else {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours} jam${mins > 0 ? ` ${mins} menit` : ''}`;
  }
};

/**
 * Calculate progress percentage
 */
export const calculateProgress = (current, total) => {
  if (!total || total === 0) return 0;
  return Math.round((current / total) * 100);
};

/**
 * Check if exam can be taken
 */
export const canTakeExam = (exam, userAttempts = []) => {
  const now = new Date();
  const startTime = new Date(exam.startTime || now);
  const endTime = new Date(exam.endTime || new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000));
  
  // Check time constraints
  if (now < startTime) {
    return { canTake: false, reason: 'Ujian belum dimulai' };
  }
  
  if (now > endTime) {
    return { canTake: false, reason: 'Ujian sudah berakhir' };
  }
  
  // Check if exam is active
  if (exam.isActive === false) {
    return { canTake: false, reason: 'Ujian tidak aktif' };
  }
  
  // Check attempt limits
  const userAttemptCount = userAttempts.filter(
    attempt => attempt.exam === exam._id || attempt.exam?._id === exam._id
  ).length;
  
  if (exam.maxAttempts && userAttemptCount >= exam.maxAttempts) {
    return { canTake: false, reason: 'Sudah mencapai batas maksimal percobaan' };
  }
  
  return { canTake: true, reason: '' };
};

/**
 * Format time from seconds to MM:SS
 */
export const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

/**
 * Calculate exam statistics
 */
export const calculateExamStats = (attempts) => {
  if (!attempts || attempts.length === 0) {
    return {
      totalAttempts: 0,
      averageScore: 0,
      highestScore: 0,
      lowestScore: 0,
      passRate: 0,
      totalTimeSpent: 0,
      averageTimeSpent: 0
    };
  }
  
  const completedAttempts = attempts.filter(a => a.status === 'completed');
  const scores = completedAttempts.map(a => a.score || 0);
  const times = completedAttempts.map(a => a.timeSpent || 0);
  
  const totalScore = scores.reduce((a, b) => a + b, 0);
  const totalTime = times.reduce((a, b) => a + b, 0);
  const passedCount = completedAttempts.filter(a => 
    a.score >= (a.exam?.passingGrade || 70)
  ).length;
  
  return {
    totalAttempts: attempts.length,
    completedAttempts: completedAttempts.length,
    averageScore: completedAttempts.length > 0 ? 
      Math.round(totalScore / completedAttempts.length) : 0,
    highestScore: completedAttempts.length > 0 ? Math.max(...scores) : 0,
    lowestScore: completedAttempts.length > 0 ? Math.min(...scores) : 0,
    passRate: completedAttempts.length > 0 ? 
      Math.round((passedCount / completedAttempts.length) * 100) : 0,
    totalTimeSpent: totalTime,
    averageTimeSpent: completedAttempts.length > 0 ? 
      Math.round(totalTime / completedAttempts.length) : 0
  };
};