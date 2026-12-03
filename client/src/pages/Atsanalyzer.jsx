import { useState } from "react";
import axios from "axios";
import { FaFileUpload, FaRobot } from "react-icons/fa";
import { API_BASE_URL } from "../config/apiConfig";

const Atsanalyzer = () => {
  const [resume, setResume] = useState(null);
  const [report, setReport] = useState("");
  const [loading, setLoading] = useState(false);

  const analyzeResume = async (e) => {
    e.preventDefault();

    if (!resume) {
      alert("Please select a resume file first.");
      return;
    }

    const formData = new FormData();
    formData.append("resume", resume);

    try {
      setLoading(true);
      setReport("");

      const res = await axios.post(
        `${API_BASE_URL}/api/ats/analyze`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setReport(res.data.report);
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Resume analysis failed. Please try again.";
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen skeuo-bg-ai flex justify-center pt-28 px-4 pb-16">
      <div className="w-full max-w-4xl skeuo-card p-8 text-[#f5f0e6]">
        <div className="text-center mb-8">
          <div className="w-16 h-16 skeuo-well rounded-2xl flex items-center justify-center mx-auto mb-3">
            <FaRobot className="text-4xl text-[#f3c46b]" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#faf6ee]">
            AI Document & Resume Analyzer
          </h1>
          <p className="text-[#d6cfc2] mt-2">
            Upload any PDF or DOCX document (resume, admit card, report, or study material) for detailed AI analysis.
          </p>
        </div>

        <form onSubmit={analyzeResume} className="space-y-6">
          <label className="skeuo-well border-2 border-dashed border-[#c8872a]/50 hover:border-[#f3c46b] transition-colors rounded-2xl p-10 flex flex-col items-center cursor-pointer">
            <FaFileUpload className="text-5xl text-[#f3c46b] mb-3 drop-shadow" />
            <p className="text-[#f5f0e6] font-semibold text-lg">
              {resume ? "Change Document File" : "Upload Document (PDF / DOCX)"}
            </p>
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              onChange={(e) => setResume(e.target.files[0])}
              className="hidden"
            />
            {resume && (
              <p className="mt-3 skeuo-badge px-4 py-1.5 text-sm">
                📄 {resume.name}
              </p>
            )}
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-primary py-4 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Analyzing document contents, please wait..." : "Analyze Document"}
          </button>
        </form>

        {report && (
          <div className="mt-8 skeuo-well rounded-2xl p-6 animate-slide-up">
            <h2 className="text-2xl font-bold text-[#f3c46b] mb-4 pb-2 border-b border-black/70">
              ATS Analysis Report
            </h2>
            <pre className="whitespace-pre-wrap text-[#e8e1d5] font-sans leading-7 text-base">
              {report}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default Atsanalyzer;
