// controllers/examController.js
const asyncHandler = require('express-async-handler');
const Exam = require('../models/examModel');
const ExamAttempt = require('../models/examAttempt');

// ======================================================
// CREATE EXAM
// ======================================================
const createExam = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    duration,
    passingGrade,
    questions,
    startTime,
    endTime,
    maxAttempts,
    allowedUsers
  } = req.body;

  if (!title || !duration || !startTime || !endTime) {
    res.status(400);
    throw new Error(
      'Harap isi semua field wajib: judul, durasi, waktu mulai, waktu selesai'
    );
  }

  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    res.status(400);
    throw new Error('Ujian harus memiliki minimal 1 soal');
  }

  const normalizedQuestions = questions.map((q, index) => {
    if (!q.questionText || !q.questionText.trim()) {
      throw new Error(`Soal ke-${index + 1} tidak memiliki teks pertanyaan`);
    }

    const questionType = q.questionType || 'multiple_choice';
    const points = q.points || 1;
    const maxLength = q.maxLength || 500;

    let options = Array.isArray(q.options) ? q.options : [];
    let correctAnswer = q.correctAnswer;

    if (questionType === 'multiple_choice' || questionType === 'true_false') {
      if (!options.length) {
        throw new Error(
          `Soal ke-${index + 1}: tipe ${questionType} harus memiliki opsi jawaban`
        );
      }

      options = options.map((opt) =>
        typeof opt === 'string' ? opt : (opt && opt.text) || ''
      );

      if (
        correctAnswer === undefined ||
        correctAnswer === null ||
        Number.isNaN(Number(correctAnswer))
      ) {
        throw new Error(
          `Soal ke-${index + 1}: jawaban benar (index) harus diisi`
        );
      }

      correctAnswer = Number(correctAnswer);
      if (correctAnswer < 0 || correctAnswer >= options.length) {
        throw new Error(
          `Soal ke-${index + 1}: index jawaban benar berada di luar range opsi`
        );
      }
    } else if (questionType === 'essay') {
      // Essay: tidak butuh options, correctAnswer bisa kosong/string contoh
      options = [];
      if (correctAnswer === undefined || correctAnswer === null) {
        correctAnswer = ''; // supaya lolos required di schema
      }
    }

    return {
      questionText: q.questionText.trim(),
      questionType,
      options,
      correctAnswer,
      points,
      maxLength,
      explanation: q.explanation || ''
    };
  });

  const examData = {
    title,
    description: description || '',
    duration: parseInt(duration, 10),
    passingGrade: passingGrade || 70,
    questions: normalizedQuestions,
    startTime: new Date(startTime),
    endTime: new Date(endTime),
    maxAttempts: maxAttempts || 1,
    allowedUsers: allowedUsers || [],
    totalQuestions: normalizedQuestions.length,
    createdBy: req.user._id,
    isActive: true
  };

  const exam = await Exam.create(examData);

  res.status(201).json({
    success: true,
    message: 'Ujian berhasil dibuat',
    data: exam
  });
});

// ======================================================
// GET ALL EXAMS (LIST)
// ======================================================
const getExams = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const search = req.query.search || '';

  const filter = { isActive: true };

  // Non-admin harus cek allowedUsers
  if (req.user && req.user.role !== 'admin') {
    filter.$or = [
      { allowedUsers: req.user._id },
      { allowedUsers: { $exists: true, $size: 0 } },
      { allowedUsers: { $exists: false } }
    ];
  }

  if (search) {
    filter.title = { $regex: search, $options: 'i' };
  }

  const [exams, total] = await Promise.all([
    Exam.find(filter)
      .populate('createdBy', 'name email username')
      .populate('allowedUsers', 'name email username')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit),
    Exam.countDocuments(filter)
  ]);

  res.json({
    success: true,
    count: exams.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: page,
    data: exams
  });
});

// ======================================================
// GET SINGLE EXAM DETAIL
// ======================================================
const getExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id)
    .populate('createdBy', 'name email username')
    .populate('allowedUsers', 'name email username');

  if (!exam) {
    res.status(404);
    throw new Error('Ujian tidak ditemukan');
  }

  // Batasi akses jika exam punya allowedUsers
  if (
    req.user.role !== 'admin' &&
    Array.isArray(exam.allowedUsers) &&
    exam.allowedUsers.length > 0
  ) {
    const allowed = exam.allowedUsers.some(
      (u) => String(u) === String(req.user._id)
    );
    if (!allowed) {
      res.status(403);
      throw new Error('Anda tidak diizinkan mengakses ujian ini');
    }
  }

  res.json({
    success: true,
    data: exam
  });
});

// ======================================================
// UPDATE EXAM
// ======================================================
const updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);

  if (!exam) {
    res.status(404);
    throw new Error('Ujian tidak ditemukan');
  }

  if (
    exam.createdBy.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Tidak memiliki akses untuk mengubah ujian ini');
  }

  const updatedExam = await Exam.findByIdAndUpdate(
    req.params.id,
    {
      ...req.body,
      totalQuestions: req.body.questions?.length ?? exam.totalQuestions
    },
    { new: true, runValidators: true }
  ).populate('createdBy', 'name email username');

  res.json({
    success: true,
    message: 'Ujian berhasil diupdate',
    data: updatedExam
  });
});

// ======================================================
// DELETE EXAM (+ ALL ATTEMPTS)
// ======================================================
const deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);

  if (!exam) {
    res.status(404);
    throw new Error('Ujian tidak ditemukan');
  }

  if (
    exam.createdBy.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Tidak memiliki akses untuk menghapus ujian ini');
  }

  await ExamAttempt.deleteMany({ exam: req.params.id });
  await Exam.findByIdAndDelete(req.params.id);

  res.json({
    success: true,
    message: 'Ujian dan seluruh attempt terkait berhasil dihapus'
  });
});

// ======================================================
// START EXAM ATTEMPT
// ======================================================
const startExamAttempt = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id);

  if (!exam) {
    res.status(404);
    throw new Error('Ujian tidak ditemukan');
  }

  // Allowed users
  if (
    req.user.role !== 'admin' &&
    Array.isArray(exam.allowedUsers) &&
    exam.allowedUsers.length > 0
  ) {
    const isAllowed = exam.allowedUsers.some(
      (u) => String(u) === String(req.user._id)
    );
    if (!isAllowed) {
      res.status(403);
      throw new Error('Anda tidak diizinkan mengikuti ujian ini');
    }
  }

  const now = new Date();
  if (now < exam.startTime) {
    res.status(400);
    throw new Error('Ujian belum dimulai');
  }
  if (now > exam.endTime) {
    res.status(400);
    throw new Error('Ujian sudah berakhir');
  }

  const attemptCount = await ExamAttempt.countDocuments({
    exam: exam._id,
    user: req.user._id
  });

  if (attemptCount >= (exam.maxAttempts || 1)) {
    res.status(400);
    throw new Error(
      'Anda sudah mencapai batas maksimal percobaan untuk ujian ini'
    );
  }

  // Cek attempt in_progress yang sudah ada
  const existingInProgress = await ExamAttempt.findOne({
    exam: exam._id,
    user: req.user._id,
    status: 'in_progress'
  }).populate('exam');

  if (existingInProgress) {
    return res.json({
      success: true,
      data: existingInProgress,
      message: 'Mengembalikan attempt yang sedang berjalan'
    });
  }

  const attempt = await ExamAttempt.create({
    exam: exam._id,
    user: req.user._id,
    status: 'in_progress',
    startedAt: new Date(),
    timeLeft: (exam.duration || 0) * 60 // seconds
  });

  await attempt.populate('exam');

  res.status(201).json({
    success: true,
    data: attempt,
    message: 'Attempt ujian berhasil dimulai'
  });
});

// ======================================================
// SUBMIT EXAM ATTEMPT (+ AUTO GRADE OBJEKTIF, SIMPAN ESSAY)
// ======================================================
const submitExamAttempt = asyncHandler(async (req, res) => {
  const { answers } = req.body; // [{ questionId, answer }]
  const attemptId = req.params.attemptId || req.params.id;

  const attempt = await ExamAttempt.findById(attemptId).populate('exam');

  if (!attempt) {
    res.status(404);
    throw new Error('Attempt tidak ditemukan');
  }

  if (
    String(attempt.user) !== String(req.user._id) &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Tidak diizinkan untuk submit attempt ini');
  }

  if (
    attempt.status === 'completed' ||
    attempt.status === 'graded' ||
    attempt.status === 'expired'
  ) {
    res.status(400);
    throw new Error('Attempt ini sudah disubmit sebelumnya');
  }

  const exam = attempt.exam;
  const examQuestions = exam.questions || [];

  const answerMap = new Map();
  (answers || []).forEach((a) => {
    if (!a || !a.questionId) return;
    answerMap.set(String(a.questionId), a.answer);
  });

  const evaluatedAnswers = [];
  const essayAnswers = [];

  let objectiveMaxPoints = 0;
  let objectiveScorePoints = 0;

  for (const q of examQuestions) {
    const qId = String(q._id);
    const qType = q.questionType || 'multiple_choice';
    const qPoints = q.points || 1;

    const rawAnswer = answerMap.has(qId) ? answerMap.get(qId) : null;

    if (qType === 'essay') {
      // Essay: disimpan untuk penilaian manual
      const textAnswer =
        typeof rawAnswer === 'string' ? rawAnswer : (rawAnswer ?? '');

      evaluatedAnswers.push({
        questionId: q._id,
        answer: textAnswer,
        isCorrect: null,
        pointsEarned: 0,
        questionType: 'essay'
      });

      essayAnswers.push({
        questionId: q._id,
        answerText: textAnswer,
        maxPoints: qPoints,
        score: null
      });
    } else {
      // Objektif
      objectiveMaxPoints += qPoints;

      const normalizedAnswer =
        rawAnswer !== null && rawAnswer !== undefined
          ? Number(rawAnswer)
          : null;

      const isCorrect =
        normalizedAnswer !== null &&
        normalizedAnswer == q.correctAnswer;

      const pointsEarned = isCorrect ? qPoints : 0;
      objectiveScorePoints += pointsEarned;

      evaluatedAnswers.push({
        questionId: q._id,
        answer: normalizedAnswer,
        isCorrect,
        pointsEarned,
        questionType: qType
      });
    }
  }

  const autoScore =
    objectiveMaxPoints > 0
      ? (objectiveScorePoints / objectiveMaxPoints) * 100
      : 0;

  attempt.answers = evaluatedAnswers;
  attempt.essayAnswers = essayAnswers;
  attempt.autoScorePoints = objectiveScorePoints;
  attempt.autoMaxPoints = objectiveMaxPoints;
  attempt.autoScore = autoScore;
  attempt.timeSpent = Math.floor(
    (Date.now() - attempt.startedAt.getTime()) / 1000
  );
  attempt.submittedAt = new Date();

  // ManualScore awal 0
  attempt.manualScore = 0;

  // Hitung skor akhir
  attempt.recalculateScore();

  if (essayAnswers.length > 0) {
    attempt.status = 'pending_review';
    attempt.needsReview = true;
  } else {
    attempt.status = 'completed';
    attempt.needsReview = false;
  }

  await attempt.save();

  res.json({
    success: true,
    data: attempt,
    message:
      essayAnswers.length > 0
        ? 'Jawaban berhasil disubmit. Beberapa soal essay menunggu penilaian admin.'
        : 'Jawaban berhasil disubmit'
  });
});

// ======================================================
// ADMIN: GRADE ESSAY ATTEMPTS
// Body: { scores: { [questionId]: nilaiInteger } }
// ======================================================
const gradeExamAttempt = asyncHandler(async (req, res) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Hanya admin yang dapat menilai ujian');
  }

  const attemptId = req.params.attemptId || req.params.id;
  const { scores } = req.body; // object: { questionId: nilai }

  const attempt = await ExamAttempt.findById(attemptId).populate('exam');

  if (!attempt) {
    res.status(404);
    throw new Error('Attempt tidak ditemukan');
  }

  if (
    !Array.isArray(attempt.essayAnswers) ||
    attempt.essayAnswers.length === 0
  ) {
    res.status(400);
    throw new Error('Attempt ini tidak memiliki soal essay untuk dinilai');
  }

  if (!scores || typeof scores !== 'object') {
    res.status(400);
    throw new Error('Payload scores tidak valid');
  }

  const updatedEssayAnswers = attempt.essayAnswers.map((eaDoc) => {
    const ea = eaDoc.toObject ? eaDoc.toObject() : eaDoc;
    const key = String(ea.questionId);
    const maxPoints = ea.maxPoints || 0;

    if (!Object.prototype.hasOwnProperty.call(scores, key)) {
      // belum dinilai / tidak diubah
      return ea;
    }

    let s = parseInt(scores[key], 10);

    if (Number.isNaN(s)) s = 0;
    if (s < 0) s = 0;
    if (s > maxPoints) s = maxPoints;

    return {
      ...ea,
      score: s,
      gradedBy: req.user._id,
      gradedAt: new Date()
    };
  });

  attempt.essayAnswers = updatedEssayAnswers;

  // Hitung ulang skor (auto + manual)
  attempt.recalculateScore();

  // Jika masih ada essay tanpa nilai → pending_review, kalau tidak → graded
  attempt.status = attempt.needsReview ? 'pending_review' : 'graded';

  await attempt.save();

  res.json({
    success: true,
    data: attempt,
    message: 'Penilaian essay berhasil disimpan dan skor akhir diperbarui'
  });
});

// ======================================================
// GET EXAM ATTEMPT BY ID (USER & ADMIN)
// ======================================================
const getExamAttempt = asyncHandler(async (req, res) => {
  const attempt = await ExamAttempt.findById(req.params.id)
    .populate('exam')
    .populate('user', 'name email username');

  if (!attempt) {
    res.status(404);
    throw new Error('Exam attempt tidak ditemukan');
  }

  if (
    String(attempt.user._id) !== String(req.user._id) &&
    req.user.role !== 'admin'
  ) {
    res.status(403);
    throw new Error('Tidak diizinkan melihat attempt ini');
  }

  res.json({
    success: true,
    data: attempt
  });
});

// ======================================================
// GET USER RESULTS (HISTORY UNTUK USER)
// ======================================================
const getUserResults = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  const results = await ExamAttempt.find({
    user: userId,
    status: { $in: ['completed', 'graded', 'pending_review'] }
  })
    .populate(
      'exam',
      'title passingGrade duration totalQuestions startTime endTime'
    )
    .populate('user', 'name email username')
    .sort({ submittedAt: -1 });

  res.json({
    success: true,
    data: results
  });
});

// ======================================================
// ADMIN: GET ALL ATTEMPTS
// ======================================================
const getAllAttempts = asyncHandler(async (req, res) => {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Hanya admin yang dapat mengakses data ini');
  }

  const attempts = await ExamAttempt.find()
    .populate('exam', 'title passingGrade')
    .populate('user', 'name email username')
    .sort({ submittedAt: -1 });

  res.json({
    success: true,
    data: attempts
  });
});

module.exports = {
  createExam,
  getExams,
  getExam,
  updateExam,
  deleteExam,
  startExamAttempt,
  submitExamAttempt,
  gradeExamAttempt,
  getExamAttempt,
  getUserResults,
  getAllAttempts
};
