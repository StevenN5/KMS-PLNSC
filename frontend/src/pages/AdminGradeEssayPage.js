// src/pages/AdminGradeEssayPage.js
import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import api from "../api/axios";

const AdminGradeEssayPage = () => {
  const { attemptId } = useParams();
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scores, setScores] = useState({});
  const [saving, setSaving] = useState(false);

  // ============================
  // LOAD ATTEMPT
  // ============================
  const loadAttempt = useCallback(async () => {
    try {
      setLoading(true);

      const res = await api.get(`/exams/attempts/${attemptId}`);
      const attemptData = res.data.data;

      setAttempt(attemptData);

      // Prepare essay score fields
      const essayAnswers = attemptData.essayAnswers || [];
      const init = {};

      essayAnswers.forEach((ea) => {
        init[ea.questionId] = ea.score ?? "";
      });

      setScores(init);
    } catch (err) {
      console.error("Error loading attempt:", err);
    } finally {
      setLoading(false);
    }
  }, [attemptId]);

  useEffect(() => {
    loadAttempt();
  }, [loadAttempt]);

  // ============================
  // VALIDASI INTEGER NILAI
  // ============================
  const handleScoreChange = (qid, value, max) => {
    if (value === "") {
      return setScores((prev) => ({ ...prev, [qid]: "" }));
    }

    let num = parseInt(value, 10);

    if (isNaN(num)) return;

    if (num < 0) num = 0;
    if (num > max) num = max;

    setScores((prev) => ({ ...prev, [qid]: num }));
  };

  // ============================
  // SUBMIT NILAI
  // ============================
  const submitAllScores = async () => {
    setSaving(true);
    try {
      const payload = {
        scores: scores, // backend akan convert otomatis
      };

      await api.post(
        `/exams/admin/attempts/${attemptId}/grade`,
        payload
      );

      alert("Nilai berhasil disimpan!");
      loadAttempt();
    } catch (err) {
      console.error("Saving error:", err);
      alert("Gagal menyimpan nilai");
    }
    setSaving(false);
  };

  if (loading)
    return <div className="p-10 text-center">Loading Attempt...</div>;

  if (!attempt)
    return (
      <div className="p-10 text-center text-red-600">
        Attempt tidak ditemukan.
      </div>
    );

  const essayAnswers = attempt.essayAnswers || [];

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Essay Grading</h1>

      <p className="text-gray-600 mb-6">
        Exam: <strong>{attempt.exam.title}</strong>
        <br />
        User: <strong>{attempt.user.username}</strong>
      </p>

      {essayAnswers.length === 0 && (
        <div className="p-6 border rounded bg-yellow-50 text-yellow-700">
          Attempt ini tidak memiliki soal essay.
        </div>
      )}

      {essayAnswers.map((ea, idx) => {
        const question = attempt.exam.questions.find(
          (q) => q._id === ea.questionId
        );

        return (
          <div
            key={ea.questionId}
            className="border p-4 rounded-lg mb-6 bg-gray-50"
          >
            <h3 className="font-semibold mb-2">Soal {idx + 1}</h3>

            <p className="mb-3">{question?.questionText}</p>

            <div className="mb-3">
              <h4 className="font-semibold">Jawaban User:</h4>
              <p className="p-3 bg-white border rounded">{ea.answerText}</p>
            </div>

            <label className="font-semibold text-sm">
              Nilai (0–{ea.maxPoints})
            </label>
            <input
              type="number"
              min="0"
              max={ea.maxPoints}
              step="1"
              className="border p-2 rounded w-full mt-1"
              value={scores[ea.questionId]}
              onChange={(e) =>
                handleScoreChange(
                  ea.questionId,
                  e.target.value,
                  ea.maxPoints
                )
              }
            />
          </div>
        );
      })}

      {essayAnswers.length > 0 && (
        <button
          onClick={submitAllScores}
          disabled={saving}
          className="bg-cyan-600 text-white py-3 px-6 rounded-lg hover:bg-cyan-700"
        >
          {saving ? "Menyimpan..." : "Simpan Semua Nilai"}
        </button>
      )}
    </div>
  );
};

export default AdminGradeEssayPage;
