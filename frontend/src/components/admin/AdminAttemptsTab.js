import React, { useEffect, useState } from "react";
import api from "../../api/axios";

const AdminAttemptsTab = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAttempts = async () => {
    try {
      setLoading(true);
      const res = await api.get("/exams/admin/attempts/all");
      setAttempts(res.data.data || []);
    } catch (err) {
      console.error("Error loading attempts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAttempts();
  }, []);

  if (loading) return (
    <div className="text-center py-10">
      <div className="animate-spin h-10 w-10 border-b-2 border-cyan-600 mx-auto"></div>
    </div>
  );

  return (
    <div className="bg-white p-6 rounded-lg shadow border">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">Review Attempts</h2>

      {attempts.length === 0 ? (
        <p className="text-center text-gray-500 py-6">Belum ada attempt.</p>
      ) : (
        <table className="w-full text-left">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-3">User</th>
              <th className="p-3">Exam</th>
              <th className="p-3">Score</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {attempts.map((a) => (
              <tr key={a._id} className="border-b hover:bg-gray-50">
                <td className="p-3">{a.user?.username}</td>
                <td className="p-3">{a.exam?.title}</td>
                <td className="p-3">{a.score?.toFixed(1)}%</td>
                <td className="p-3 capitalize">{a.status}</td>

                <td className="p-3 text-right space-x-2">
                  <button
                    onClick={() => (window.location.href = `/admin/attempts/${a._id}`)}
                    className="px-3 py-1 bg-blue-100 text-blue-700 rounded"
                  >
                    Review
                  </button>

                  <button
                    onClick={() => (window.location.href = `/admin/attempts/${a._id}/grade`)}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded"
                  >
                    Grade Essay
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminAttemptsTab;
