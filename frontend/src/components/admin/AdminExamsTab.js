import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const AdminExamsTab = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadExams = async () => {
    try {
      setLoading(true);
      const res = await api.get("/exams");
      const data = res.data.data || res.data;
      setExams(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading exams:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const deleteExam = async (id) => {
    if (!window.confirm("Hapus exam ini? Semua attempt akan ikut terhapus.")) return;

    try {
      await api.delete(`/exams/admin/${id}`);
      loadExams();
    } catch (err) {
      console.error("Error deleting exam:", err);
    }
  };

  if (loading) return (
    <div className="text-center py-10">
      <div className="animate-spin h-10 w-10 border-b-2 border-cyan-600 mx-auto"></div>
    </div>
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow border">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-800">Manage Exams</h2>
        <button
          onClick={() => (window.location.href = "/admin/exams/create")}
          className="bg-cyan-600 text-white px-4 py-2 rounded-lg"
        >
          + Create Exam
        </button>
      </div>

      {exams.length === 0 ? (
        <p className="text-center text-gray-500 py-6">Tidak ada exam.</p>
      ) : (
        <div className="space-y-4">
          {exams.map((exam) => (
            <div
              key={exam._id}
              className="border p-4 rounded-lg flex justify-between items-center hover:bg-gray-50"
            >
              <div>
                <h3 className="text-lg font-bold text-gray-800">{exam.title}</h3>
                <p className="text-gray-600 text-sm">
                  {exam.questions.length} Soal • Passing Grade: {exam.passingGrade}%
                </p>
              </div>

              <div className="space-x-2">
                <button
                  onClick={() => (window.location.href = `/admin/exams/${exam._id}/attempts`)}
                  className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                >
                  Attempts
                </button>

                <button
                  onClick={() => (window.location.href = `/admin/exams/edit/${exam._id}`)}
                  className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded"
                >
                  Edit
                </button>

                <button
                  onClick={() => deleteExam(exam._id)}
                  className="px-3 py-1 bg-red-100 text-red-700 rounded"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminExamsTab;
