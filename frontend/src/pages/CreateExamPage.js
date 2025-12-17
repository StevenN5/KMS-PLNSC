import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

const CreateExamPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [adminId, setAdminId] = useState(null);

  // Exam data state
  const [examData, setExamData] = useState({
    title: '',
    description: '',
    duration: 60,
    passingGrade: 70,
    startTime: '',
    endTime: '',
    maxAttempts: 1,
    questions: [],
    allowedUsers: []
  });

  // Current question state
  const [currentQuestion, setCurrentQuestion] = useState({
    questionText: '',
    questionType: 'multiple_choice',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: 1,
    maxLength: 500,
    explanation: ''
  });

  // ==================== EFFECTS ====================

  useEffect(() => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (userInfo?._id) {
        setAdminId(userInfo._id);
      }
    } catch (error) {
      console.error("Gagal parse userInfo", error);
    }
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/users');
        const usersArray = Array.isArray(data) ? data : 
                          Array.isArray(data?.users) ? data.users : 
                          Array.isArray(data?.data) ? data.data : [];
        setUsers(usersArray);
      } catch (error) {
        console.error('Error fetching users:', error);
        setUsers([]);
      }
    };

    if (step === 2) {
      fetchUsers();
    }
  }, [step]);

  // ==================== HANDLERS ====================

  const handleExamDataChange = (field, value) => {
    setExamData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuestionChange = (field, value) => {
    setCurrentQuestion(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion(prev => ({
      ...prev,
      options: newOptions
    }));
  };

  const handleUserToggle = (userId) => {
    setExamData(prev => ({
      ...prev,
      allowedUsers: prev.allowedUsers.includes(userId)
        ? prev.allowedUsers.filter(id => id !== userId)
        : [...prev.allowedUsers, userId]
    }));
  };

  // ✅ PERBAIKAN: Format options sebagai array string sederhana
  const addQuestion = () => {
    if (!currentQuestion.questionText.trim()) {
      alert('Pertanyaan tidak boleh kosong');
      return;
    }

    if (currentQuestion.questionType === 'multiple_choice' && 
        currentQuestion.options.some(opt => !opt.trim())) {
      alert('Semua opsi jawaban harus diisi');
      return;
    }

    // PERBAIKAN: Simpan options sebagai array string, bukan array object
    const formattedOptions = currentQuestion.options
      .filter(opt => opt && opt.trim()) // Hapus opsi kosong
      .map(opt => opt.trim());   // Simpan sebagai string sederhana

    const newQuestion = {
      questionText: currentQuestion.questionText.trim(),
      questionType: currentQuestion.questionType,
      options: formattedOptions, // ✅ Sekarang array string
      correctAnswer: currentQuestion.questionType === 'essay' 
        ? currentQuestion.correctAnswer || '' 
        : currentQuestion.correctAnswer,
      points: currentQuestion.points || 1,
      maxLength: currentQuestion.maxLength || 500,
      explanation: currentQuestion.explanation || ''
    };

    setExamData(prev => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));

    // Reset current question
    setCurrentQuestion({
      questionText: '',
      questionType: 'multiple_choice',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 1,
      maxLength: 500,
      explanation: ''
    });
  };

  const removeQuestion = (index) => {
    setExamData(prev => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const nextStep = () => {
    if (step === 1) {
      if (!examData.title.trim()) {
        alert('Judul ujian harus diisi');
        return;
      }
      if (!examData.startTime || !examData.endTime) {
        alert('Waktu mulai dan selesai harus diisi');
        return;
      }
      if (new Date(examData.startTime) >= new Date(examData.endTime)) {
        alert('Waktu selesai harus setelah waktu mulai');
        return;
      }
    }

    if (step === 3 && examData.questions.length === 0) {
      alert('Harus ada minimal 1 soal untuk ujian');
      return;
    }

    if (step < 4) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  // ✅ PERBAIKAN: Format data konsisten dengan backend
  const submitExam = async () => {
    try {
      setLoading(true);
      
      // Format data final sesuai dengan backend schema
      const submitData = {
        title: examData.title.trim(),
        description: examData.description?.trim() || '',
        duration: parseInt(examData.duration),
        passingGrade: parseInt(examData.passingGrade),
        startTime: new Date(examData.startTime).toISOString(),
        endTime: new Date(examData.endTime).toISOString(),
        maxAttempts: parseInt(examData.maxAttempts) || 1,
        allowedUsers: examData.allowedUsers || [],
        questions: examData.questions.map((q, index) => ({
          questionText: q.questionText,
          questionType: q.questionType,
          options: q.options || [], // ✅ Sekarang array string
          correctAnswer: q.correctAnswer,
          points: q.points || 1,
          maxLength: q.maxLength || 500,
          explanation: q.explanation || ''
        }))
      };

      console.log('🔄 Mengirim data ujian...', submitData);
      
      const response = await api.post('/exams/admin/create', submitData);
      
      console.log('✅ Response dari server:', response.data);
      
      if (response.status === 201) {
        alert('Ujian berhasil dibuat!');
        navigate('/exams');
      }
    } catch (error) {
      console.error('❌ Error creating exam:', error);
      let errorMessage = 'Gagal membuat ujian. Silakan coba lagi.';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.request) {
        errorMessage = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.';
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // ==================== UTILITIES ====================

  const filteredUsers = Array.isArray(users) 
    ? users.filter(user => 
        user?._id && 
        user._id !== adminId && 
        (
          (user.username?.toLowerCase().includes(userSearch.toLowerCase())) ||
          (user.email?.toLowerCase().includes(userSearch.toLowerCase()))
        )
      )
    : [];

  const totalPoints = examData.questions.reduce((sum, q) => sum + (q.points || 0), 0);

  const getQuestionTypeLabel = (type) => {
    const types = {
      multiple_choice: 'Pilihan Ganda',
      true_false: 'Benar/Salah',
      essay: 'Essay'
    };
    return types[type] || type;
  };

  // ==================== STEP COMPONENTS ====================

  const renderStep1 = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Informasi Ujian</h2>
      
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Judul Ujian *
        </label>
        <input
          type="text"
          value={examData.title}
          onChange={(e) => handleExamDataChange('title', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Contoh: Knowledge Assessment Q1 2024"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Deskripsi
        </label>
        <textarea
          value={examData.description}
          onChange={(e) => handleExamDataChange('description', e.target.value)}
          rows="3"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Deskripsi singkat tentang ujian ini..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Durasi (menit) *
          </label>
          <input
            type="number"
            value={examData.duration}
            onChange={(e) => handleExamDataChange('duration', parseInt(e.target.value) || 60)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Nilai Kelulusan (%) *
          </label>
          <input
            type="number"
            value={examData.passingGrade}
            onChange={(e) => handleExamDataChange('passingGrade', parseInt(e.target.value) || 70)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
            max="100"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Waktu Mulai *
          </label>
          <input
            type="datetime-local"
            value={examData.startTime}
            onChange={(e) => handleExamDataChange('startTime', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Waktu Selesai *
          </label>
          <input
            type="datetime-local"
            value={examData.endTime}
            onChange={(e) => handleExamDataChange('endTime', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Maksimum Attempt
        </label>
        <input
          type="number"
          value={examData.maxAttempts}
          onChange={(e) => handleExamDataChange('maxAttempts', parseInt(e.target.value) || 1)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          min="1"
        />
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Tugaskan Pengguna (Opsional)</h2>
      <p className="text-sm text-gray-600">
        Pilih pengguna yang diizinkan mengambil ujian ini. Jika dibiarkan kosong, ujian akan bersifat publik untuk semua pengguna.
      </p>
      
      <input
        type="text"
        placeholder="Cari user (username atau email)..."
        value={userSearch}
        onChange={(e) => setUserSearch(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      
      <div className="max-h-60 overflow-y-auto border rounded-lg p-2 space-y-2 bg-gray-50">
        {filteredUsers.length > 0 ? (
          filteredUsers.map(user => (
            <label key={user._id} className="flex items-center p-2 rounded-lg hover:bg-gray-100 cursor-pointer">
              <input
                type="checkbox"
                checked={examData.allowedUsers.includes(user._id)}
                onChange={() => handleUserToggle(user._id)}
                className="mr-3 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <div>
                <span className="font-medium text-gray-800">{user.username}</span>
                <span className="text-sm text-gray-500 ml-2">({user.email})</span>
              </div>
            </label>
          ))
        ) : (
          <p className="text-gray-500 text-center py-4">
            {users.length === 0 ? 'Memuat user...' : 'Tidak ada user (non-admin) ditemukan.'}
          </p>
        )}
      </div>
      
      <p className="text-sm text-gray-500">
        Total pengguna dipilih: {examData.allowedUsers.length}
      </p>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Buat Soal</h2>
      
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-4">Soal Baru</h3>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pertanyaan *
          </label>
          <textarea
            value={currentQuestion.questionText}
            onChange={(e) => handleQuestionChange('questionText', e.target.value)}
            rows="3"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Tulis pertanyaan di sini..."
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tipe Soal
          </label>
          <select
            value={currentQuestion.questionType}
            onChange={(e) => handleQuestionChange('questionType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="multiple_choice">Pilihan Ganda</option>
            <option value="true_false">Benar/Salah</option>
            <option value="essay">Essay</option>
          </select>
        </div>

        {currentQuestion.questionType === 'essay' ? (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Jawaban yang Diharapkan (Opsional)
            </label>
            <textarea
              value={currentQuestion.correctAnswer || ''}
              onChange={(e) => handleQuestionChange('correctAnswer', e.target.value)}
              rows="4"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Jawaban contoh untuk essay..."
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Panjang Maksimum Karakter
              </label>
              <input
                type="number"
                value={currentQuestion.maxLength || 500}
                onChange={(e) => handleQuestionChange('maxLength', parseInt(e.target.value) || 500)}
                className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                min="100"
                max="5000"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Opsi Jawaban {currentQuestion.questionType === 'multiple_choice' && '*'}
            </label>
            {currentQuestion.options.map((option, index) => (
              <div key={index} className="flex items-center space-x-3">
                <input
                  type="radio"
                  name="correctAnswer"
                  checked={currentQuestion.correctAnswer === index}
                  onChange={() => handleQuestionChange('correctAnswer', index)}
                  className="text-blue-600"
                />
                <input
                  type="text"
                  value={option}
                  onChange={(e) => handleOptionChange(index, e.target.value)}
                  placeholder={`Opsi ${index + 1}`}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            ))}
          </div>
        )}

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Poin
          </label>
          <input
            type="number"
            value={currentQuestion.points}
            onChange={(e) => handleQuestionChange('points', parseInt(e.target.value) || 1)}
            className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            min="1"
          />
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Penjelasan (Opsional)
          </label>
          <textarea
            value={currentQuestion.explanation}
            onChange={(e) => handleQuestionChange('explanation', e.target.value)}
            rows="2"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Penjelasan untuk jawaban yang benar..."
          />
        </div>

        <button
          onClick={addQuestion}
          className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
        >
          + Tambah Soal
        </button>
      </div>

      <div>
        <h3 className="font-semibold text-gray-700 mb-4">
          Soal yang Sudah Ditambahkan ({examData.questions.length})
        </h3>
        {examData.questions.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            Belum ada soal yang ditambahkan
          </p>
        ) : (
          <div className="space-y-3">
            {examData.questions.map((question, index) => (
              <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-800">
                      {index + 1}. {question.questionText}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      Tipe: {getQuestionTypeLabel(question.questionType)} | 
                      Poin: {question.points}
                    </p>
                    {question.questionType === 'multiple_choice' && (
                      <div className="mt-2 text-xs text-gray-500">
                        Opsi: {question.options.join(', ')}
                      </div>
                    )}
                    {question.explanation && (
                      <div className="mt-2 text-xs text-blue-600">
                        <strong>Penjelasan:</strong> {question.explanation}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => removeQuestion(index)}
                    className="text-red-600 hover:text-red-800 ml-4"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">Review Ujian</h2>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-4">Informasi Ujian</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div><strong>Judul:</strong> {examData.title}</div>
          <div><strong>Durasi:</strong> {examData.duration} menit</div>
          <div><strong>Nilai Kelulusan:</strong> {examData.passingGrade}%</div>
          <div><strong>Maks Attempt:</strong> {examData.maxAttempts}</div>
          <div><strong>Jumlah Soal:</strong> {examData.questions.length}</div>
          <div><strong>Total Poin:</strong> {totalPoints}</div>
        </div>
      </div>
      
      <div className="bg-gray-50 p-6 rounded-lg">
        <h3 className="font-semibold text-gray-700 mb-4">
          Pengguna Ditugaskan ({examData.allowedUsers.length})
        </h3>
        {examData.allowedUsers.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {examData.allowedUsers.map(userId => {
              const user = users.find(u => u._id === userId);
              return (
                <span key={userId} className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                  {user ? user.username : '...'}
                </span>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 text-sm">Ujian ini bersifat publik (untuk semua pengguna).</p>
        )}
      </div>

      <div>
        <h3 className="font-semibold text-gray-700 mb-4">Daftar Soal</h3>
        {examData.questions.map((question, index) => (
          <div key={index} className="bg-white border border-gray-200 rounded-lg p-4 mb-4">
            <h4 className="font-medium text-gray-800 mb-2">
              {index + 1}. {question.questionText}
            </h4>
            
            {question.questionType === 'multiple_choice' && (
              <div className="space-y-1 ml-4">
                {question.options.map((option, optIndex) => (
                  <div key={optIndex} className={`text-sm ${
                    optIndex === question.correctAnswer ? 'text-green-600 font-semibold' : 'text-gray-600'
                  }`}>
                    {String.fromCharCode(65 + optIndex)}. {option}
                  </div>
                ))}
              </div>
            )}
            
            {question.questionType === 'essay' && (
              <div className="ml-4">
                <div className="text-sm text-gray-600">
                  <strong>Jawaban contoh:</strong> {question.correctAnswer || 'Tidak ada'}
                </div>
                <div className="text-sm text-gray-600">
                  <strong>Panjang maks:</strong> {question.maxLength} karakter
                </div>
              </div>
            )}
            
            {question.explanation && (
              <div className="ml-4 mt-2">
                <div className="text-sm text-blue-600">
                  <strong>Penjelasan:</strong> {question.explanation}
                </div>
              </div>
            )}
            
            <div className="text-xs text-gray-500 mt-2">
              Poin: {question.points} | Tipe: {getQuestionTypeLabel(question.questionType)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ==================== MAIN RENDER ====================

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Buat Ujian Baru</h1>
            <p className="text-gray-600">Buat ujian untuk mengetes pengetahuan karyawan</p>
          </div>

          <div className="mb-8">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4].map((stepNumber) => (
                <div key={stepNumber} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step >= stepNumber ? 'bg-blue-600 text-white' : 'bg-gray-300 text-gray-600'
                  }`}>
                    {stepNumber}
                  </div>
                  {stepNumber < 4 && (
                    <div className={`w-24 h-1 mx-2 ${
                      step > stepNumber ? 'bg-blue-600' : 'bg-gray-300'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm text-gray-600 mt-2">
              <span>Info Dasar</span>
              <span>Tugaskan User</span>
              <span>Buat Soal</span>
              <span>Review</span>
            </div>
          </div>

          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}

          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Sebelumnya
              </button>
            ) : (
              <button
                onClick={() => navigate('/exams')}
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Batal
              </button>
            )}

            {step < 4 ? (
              <button
                onClick={nextStep}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Lanjut
              </button>
            ) : (
              <button
                onClick={submitExam}
                disabled={loading || examData.questions.length === 0}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
              >
                {loading ? 'Membuat...' : 'Buat Ujian'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateExamPage;