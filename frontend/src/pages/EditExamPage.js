import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";

const EditExamPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadExam = useCallback(async () => {
    try {
      const res = await api.get(`/exams/${id}`);
      const data = res.data.data || res.data;
      setExam(data);
    } catch (err) {
      setError("Gagal memuat data ujian");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadExam();
  }, [loadExam]);

  const handleExamChange = (e) => {
    setExam({ ...exam, [e.target.name]: e.target.value });
  };

  const handleQuestionChange = (index, field, value) => {
    const updated = [...exam.questions];
    updated[index][field] = value;
    setExam({ ...exam, questions: updated });
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const questions = [...exam.questions];
    questions[qIndex].options[optIndex] = value;
    setExam({ ...exam, questions });
  };

  const addQuestion = () => {
    setExam({
      ...exam,
      questions: [...exam.questions, { text: "", options: ["", "", "", ""], correctAnswer: 0 }],
    });
  };

  const removeQuestion = (index) => {
    if (!window.confirm("Hapus pertanyaan ini?")) return;
    setExam({
      ...exam,
      questions: exam.questions.filter((_, i) => i !== index),
    });
  };

  const saveExam = async () => {
    setSaving(true);
    try {
      await api.put(`/exams/${id}`, exam);
      alert("Exam berhasil diperbarui");
      navigate("/admin/exams");
    } catch {
      setError("Gagal menyimpan perubahan ujian");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <div className="text-center py-10">
        <div className="animate-spin h-12 w-12 border-b-2 border-cyan-600 mx-auto"></div>
      </div>
    );

  if (!exam) return <p className="text-center text-red-600">{error}</p>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Edit Exam</h1>

      {/* BASIC INFO */}
      <div className="bg-white p-6 rounded shadow space-y-4">
        <input
          name="title"
          value={exam.title}
          onChange={handleExamChange}
          className="w-full border p-2 rounded"
          placeholder="Judul Ujian"
        />

        <div className="grid grid-cols-2 gap-4">
          <input
            name="duration"
            type="number"
            value={exam.duration}
            onChange={handleExamChange}
            className="border p-2 rounded"
            placeholder="Durasi (menit)"
          />
          <input
            name="passingGrade"
            type="number"
            value={exam.passingGrade}
            onChange={handleExamChange}
            className="border p-2 rounded"
            placeholder="Passing Grade"
          />
        </div>

        <select
          name="isActive"
          value={exam.isActive}
          onChange={handleExamChange}
          className="border p-2 rounded"
        >
          <option value={true}>Aktif</option>
          <option value={false}>Tidak Aktif</option>
        </select>
      </div>

      {/* QUESTIONS */}
      <div className="bg-white p-6 rounded shadow mt-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Pertanyaan</h2>
          <button onClick={addQuestion} className="px-3 py-2 bg-cyan-600 text-white rounded">
            + Tambah
          </button>
        </div>

        {exam.questions.map((q, index) => (
          <div key={index} className="border p-4 rounded mb-4">
            <textarea
              className="w-full border p-2 rounded mb-3"
              value={q.text}
              placeholder="Teks pertanyaan"
              onChange={(e) => handleQuestionChange(index, "text", e.target.value)}
            />

            {q.options.map((opt, oi) => (
              <input
                key={oi}
                className="w-full border p-2 rounded my-1"
                value={opt}
                placeholder={`Opsi ${oi + 1}`}
                onChange={(e) => handleOptionChange(index, oi, e.target.value)}
              />
            ))}

            <input
              type="number"
              className="w-full border p-2 rounded mt-3"
              value={q.correctAnswer}
              min="0"
              max="3"
              onChange={(e) => handleQuestionChange(index, "correctAnswer", e.target.value)}
            />

            <button
              onClick={() => removeQuestion(index)}
              className="mt-3 bg-red-100 text-red-600 px-3 py-1 rounded"
            >
              Hapus
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={saveExam}
        disabled={saving}
        className="mt-6 px-6 py-3 bg-green-600 text-white rounded"
      >
        {saving ? "Menyimpan..." : "Simpan Perubahan"}
      </button>
    </div>
  );
};

export default EditExamPage;
