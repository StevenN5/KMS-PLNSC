import React, { useEffect, useState } from 'react';

const Timer = ({ initialTime, onTimeUp, isActive = true }) => {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    setTimeLeft(initialTime);
  }, [initialTime]);

  useEffect(() => {
    if (!isActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onTimeUp && onTimeUp();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isActive, onTimeUp]);

  const formatTime = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeLeft < 300) return 'text-red-600'; // Kurang dari 5 menit
    if (timeLeft < 600) return 'text-orange-600'; // Kurang dari 10 menit
    return 'text-gray-700';
  };

  const getProgressPercentage = () => {
    return (timeLeft / initialTime) * 100;
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-lg shadow-md">
      <div className="text-center mb-2">
        <div className={`text-2xl font-bold ${getTimerColor()} mb-2`}>
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-600">
          Sisa Waktu
        </div>
      </div>
      
      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div 
          className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
          style={{ width: `${getProgressPercentage()}%` }}
        ></div>
      </div>
      
      {timeLeft < 300 && (
        <div className="text-xs text-red-500 mt-2 font-semibold animate-pulse">
          ⚠️ Waktu hampir habis!
        </div>
      )}
    </div>
  );
};

export default Timer;