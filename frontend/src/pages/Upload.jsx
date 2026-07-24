import { useState } from "react";
import { motion } from "framer-motion";
import { FaFileUpload } from "react-icons/fa";
import api from "../services/api";
import Navbar from "../components/Navbar";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!file) {
      alert("Please select a resume file.");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please paste the job description.");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("file", file);
      formData.append("job_description", jobDescription);

      const response = await api.post("/upload-resume", formData);
      setResult(response.data);
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please verify your login and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white">
      <Navbar />
      <main className="pt-28 max-w-6xl mx-auto px-4 pb-16">
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="rounded-[40px] border border-slate-800 bg-slate-950/90 p-10 shadow-2xl"
        >
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <span className="inline-flex items-center rounded-full border border-indigo-500/40 bg-indigo-500/10 px-4 py-2 text-sm text-indigo-300">
                Secure Resume Upload
              </span>
              <h1 className="mt-6 text-5xl font-black tracking-tight text-white">
                ATS Resume Analyzer
              </h1>
              <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-400">
                Upload your PDF resume, paste the job description, and receive a complete ATS score, skill breakdown, and personalized suggestions.
              </p>
            </div>
            <div className="rounded-[32px] bg-slate-900 border border-slate-800 p-8 shadow-xl">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-r from-indigo-600 to-purple-600 text-4xl text-white">
                <FaFileUpload />
              </div>
              <p className="mt-4 text-slate-400">
                This page is protected. If you see this, you are successfully authenticated.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
            <div className="space-y-6 rounded-[32px] border border-slate-800 bg-slate-900/80 p-8">
              <label className="block">
                <span className="text-slate-300">Resume PDF</span>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                  className="mt-3 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white file:rounded-xl file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white"
                />
              </label>

              {file && (
                <div className="rounded-3xl bg-slate-800 p-4 text-slate-200">
                  Selected: <span className="font-semibold text-white">{file.name}</span>
                </div>
              )}

              <label className="block">
                <span className="text-slate-300">Job Description</span>
                <textarea
                  value={jobDescription}
                  onChange={(event) => setJobDescription(event.target.value)}
                  rows={8}
                  className="mt-3 w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-4 text-white outline-none focus:border-indigo-500"
                  placeholder="Paste the job description here..."
                />
              </label>

              <button
                type="button"
                onClick={handleAnalyze}
                disabled={loading}
                className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-indigo-600 via-purple-600 to-cyan-600 px-8 py-4 text-lg font-bold text-white transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Analyzing..." : "Analyze Resume"}
              </button>
            </div>

            <div className="rounded-[32px] border border-slate-800 bg-slate-900/80 p-8">
              <h2 className="text-2xl font-bold text-white">Upload Tips</h2>
              <ul className="mt-6 space-y-4 text-slate-400">
                <li>• Upload only PDF resumes.</li>
                <li>• Make sure the job description is complete.</li>
                <li>• The analysis uses your resume text to generate scores and suggestions.</li>
                <li>• Resume files must be under 5 MB.</li>
              </ul>
            </div>
          </div>
        </motion.section>

        {result && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mt-10 rounded-[40px] border border-slate-800 bg-slate-950/90 p-10 shadow-2xl"
          >
            <div className="mb-8">
              <span className="inline-flex items-center rounded-full border border-green-500/30 bg-green-500/10 px-4 py-2 text-sm text-green-300">
                Analysis Complete
              </span>
              <h2 className="mt-6 text-4xl font-black text-white">Resume Analysis Summary</h2>
              <p className="mt-3 text-slate-400">
                Review the ATS score, job description match, missing skills and resume insights.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-[30px] bg-gradient-to-br from-indigo-600 to-purple-700 p-8 text-white shadow-xl">
                <p className="text-sm uppercase tracking-[0.2em] opacity-80">ATS Score</p>
                <p className="mt-6 text-5xl font-black">{result.ats_score}</p>
              </div>
              <div className="rounded-[30px] bg-gradient-to-br from-green-600 to-emerald-700 p-8 text-white shadow-xl">
                <p className="text-sm uppercase tracking-[0.2em] opacity-80">JD Match</p>
                <p className="mt-6 text-5xl font-black">{result.jd_match?.match_percentage || 0}%</p>
              </div>
              <div className="rounded-[30px] bg-gradient-to-br from-orange-500 to-red-600 p-8 text-white shadow-xl">
                <p className="text-sm uppercase tracking-[0.2em] opacity-80">Skills Found</p>
                <p className="mt-6 text-5xl font-black">{result.skills?.length || 0}</p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="rounded-[30px] border border-slate-800 bg-slate-900/80 p-8">
                <h3 className="text-2xl font-bold text-white">Detected Skills</h3>
                <div className="mt-6 flex flex-wrap gap-3">
                  {result.skills?.map((skill, index) => (
                    <span key={index} className="rounded-full bg-indigo-600/20 px-4 py-2 text-sm text-white">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rounded-[30px] border border-slate-800 bg-slate-900/80 p-8">
                <h3 className="text-2xl font-bold text-white">Missing Skills</h3>
                <div className="mt-6 flex flex-wrap gap-3">
                  {result.missing_skills?.map((skill, index) => (
                    <span key={index} className="rounded-full bg-red-600/20 px-4 py-2 text-sm text-white">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </main>
    </div>
  );
}
