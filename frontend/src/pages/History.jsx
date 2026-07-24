import { useEffect, useState } from "react";
import api from "../services/api";
import Navbar from "../components/Navbar";

export default function History() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/history");
        setReports(response.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-[#020617] text-white pt-28 px-4 pb-12">
      <Navbar />
      <div className="max-w-6xl mx-auto">
        <h1 className="text-5xl font-black mb-6">History</h1>
        {loading ? (
          <p className="text-slate-400">Loading history...</p>
        ) : reports.length === 0 ? (
          <p className="text-slate-400">No resume uploads yet.</p>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <div
                key={report.report_id}
                className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">{report.filename}</h2>
                    <p className="text-slate-400 mt-2">Uploaded: {new Date(report.uploaded_at).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-slate-400">ATS Score: {report.ats_score ?? "N/A"}</p>
                    <p className="text-slate-400">JD Match: {report.jd_match ?? "N/A"}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
