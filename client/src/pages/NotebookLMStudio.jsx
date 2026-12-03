import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";
import { useLocation } from "react-router-dom";
import {
  FaQuestionCircle,
  FaUpload,
  FaBookOpen,
  FaFileAlt,
  FaRegLightbulb,
  FaSpinner,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowRight,
  FaRedo,
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";

const NotebookLMStudio = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialCourseId = queryParams.get("courseId") || "";

  // Source state
  const [sourceType, setSourceType] = useState("course"); // 'course', 'upload', 'text'
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [notesText, setNotesText] = useState("");

  // Quiz Options
  const [quizDifficulty, setQuizDifficulty] = useState("Medium");
  const [quizNumQuestions, setQuizNumQuestions] = useState(5);

  // Quiz Data State
  const [quizData, setQuizData] = useState(null);

  // Loading & Error States
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // --- QUIZ RUNNER STATE ---
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [showHint, setShowHint] = useState(false);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  // Fetch courses on mount
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get(`${API_BASE_URL}/api/courses`);
        if (Array.isArray(res.data)) {
          setCourses(res.data);
          if (!selectedCourseId && res.data.length > 0) {
            setSelectedCourseId(res.data[0]._id);
          }
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
      }
    };
    fetchCourses();
  }, []);

  // Build payload for request
  const createPayload = () => {
    setErrorMsg("");
    if (sourceType === "upload") {
      if (!uploadedFile) {
        setErrorMsg("Please choose a PDF, DOCX, or TXT file to upload.");
        return null;
      }
      const formData = new FormData();
      formData.append("document", uploadedFile);
      return { isFormData: true, body: formData };
    } else if (sourceType === "course") {
      if (!selectedCourseId) {
        setErrorMsg("Please select a course from the list (or choose Upload File / Paste Notes).");
        return null;
      }
      return { isFormData: false, body: { courseId: selectedCourseId } };
    } else {
      if (!notesText.trim()) {
        setErrorMsg("Please enter text notes or study material.");
        return null;
      }
      return { isFormData: false, body: { notesText: notesText.trim() } };
    }
  };

  // Generate Quiz API Call
  const handleGenerateQuiz = async () => {
    setErrorMsg("");
    setLoadingQuiz(true);
    setQuizSubmitted(false);
    setUserAnswers({});
    setCurrentQuestionIndex(0);
    setShowHint(false);

    try {
      let res;
      if (sourceType === "upload") {
        if (!uploadedFile) {
          setErrorMsg("Please select a file to upload.");
          setLoadingQuiz(false);
          return;
        }
        const formData = new FormData();
        formData.append("document", uploadedFile);
        formData.append("difficulty", quizDifficulty);
        formData.append("numQuestions", quizNumQuestions);
        res = await axios.post(`${API_BASE_URL}/api/notebook/quiz`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        const payload = createPayload();
        if (!payload) {
          setLoadingQuiz(false);
          return;
        }
        const quizBody = {
          ...payload.body,
          difficulty: quizDifficulty,
          numQuestions: quizNumQuestions,
        };
        res = await axios.post(`${API_BASE_URL}/api/notebook/quiz`, quizBody);
      }
      setQuizData(res.data.data);
    } catch (err) {
      console.error("Quiz API Error:", err);
      setErrorMsg(err.response?.data?.message || err.message || "Failed to generate Quiz.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  // Quiz Option Click
  const handleSelectOption = (qId, optionIdx) => {
    if (quizSubmitted) return;
    setUserAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  // Submit Quiz
  const handleSubmitQuiz = () => {
    if (!quizData?.questions) return;
    let correctCount = 0;
    quizData.questions.forEach((q) => {
      if (userAnswers[q.id] === q.correctAnswerIndex) {
        correctCount += 1;
      }
    });
    setScore(correctCount);
    setQuizSubmitted(true);
  };

  return (
    <div className="min-h-screen skeuo-bg-ai text-[#f5f0e6] px-4 py-8 max-w-7xl mx-auto pt-28 rounded-3xl">
      {/* Header Banner */}
      <div className="relative skeuo-leather p-6 md:p-8 mb-8 overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <FaQuestionCircle className="text-9xl text-[#f3c46b]" />
        </div>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 skeuo-badge text-xs uppercase tracking-wider mb-2">
              <HiSparkles className="text-[#f3c46b]" /> Quiz AI Generator
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-[#faf6ee]">
              Quiz AI
            </h1>
            <p className="text-[#d6cfc2] text-sm md:text-base mt-1 max-w-2xl">
              Transform course materials and documents into interactive AI-generated knowledge quizzes. Test your understanding instantly.
            </p>
          </div>
        </div>
      </div>

      {/* STEP 1: SOURCE SELECTION BOX */}
      <div className="skeuo-card p-6 mb-8">
        <h2 className="text-xl font-bold text-[#f3c46b] mb-4 flex items-center gap-2">
          <span className="w-7 h-7 rounded-full skeuo-badge flex items-center justify-center text-sm font-bold">1</span>
          Select Source Content
        </h2>

        {/* Source Mode Tabs */}
        <div className="skeuo-tab-rail grid grid-cols-3 gap-2 mb-6">
          <button
            onClick={() => setSourceType("course")}
            className={`skeuo-tab flex items-center justify-center gap-2 ${
              sourceType === "course" ? "skeuo-tab-active" : ""
            }`}
          >
            <FaBookOpen /> Choose Course
          </button>

          <button
            onClick={() => setSourceType("upload")}
            className={`skeuo-tab flex items-center justify-center gap-2 ${
              sourceType === "upload" ? "skeuo-tab-active" : ""
            }`}
          >
            <FaUpload /> Upload File
          </button>

          <button
            onClick={() => setSourceType("text")}
            className={`skeuo-tab flex items-center justify-center gap-2 ${
              sourceType === "text" ? "skeuo-tab-active" : ""
            }`}
          >
            <FaFileAlt /> Paste Notes
          </button>
        </div>

        {/* Dynamic Source Input */}
        <div>
          {sourceType === "course" && (
            <div>
              <label className="block text-sm text-[#d6cfc2] mb-2 font-medium">Select from platform courses:</label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="input-field"
              >
                {courses.length === 0 ? (
                  <option value="">No courses created yet (Switch to Upload File or Paste Notes)</option>
                ) : (
                  courses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title} ({c.category || "General"})
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {sourceType === "upload" && (
            <div>
              <label className="block text-sm text-[#d6cfc2] mb-2 font-medium">Upload study material (PDF, DOCX, TXT):</label>
              <div className="skeuo-well border-2 border-dashed border-[#c8872a]/50 hover:border-[#f3c46b] rounded-2xl p-6 text-center cursor-pointer relative transition-all">
                <input
                  type="file"
                  accept=".pdf,.docx,.txt"
                  onChange={(e) => setUploadedFile(e.target.files[0])}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <FaUpload className="text-3xl text-[#f3c46b] mx-auto mb-2" />
                {uploadedFile ? (
                  <p className="text-[#f3c46b] font-semibold">{uploadedFile.name}</p>
                ) : (
                  <p className="text-[#a9a295] text-sm">Drag and drop or click to browse document</p>
                )}
              </div>
            </div>
          )}

          {sourceType === "text" && (
            <div>
              <label className="block text-sm text-[#d6cfc2] mb-2 font-medium">Paste course summary, lecture notes, or study topic:</label>
              <textarea
                rows={4}
                value={notesText}
                onChange={(e) => setNotesText(e.target.value)}
                placeholder="Paste your study notes or concept outline here..."
                className="input-field"
              />
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-950/70 border border-red-500/60 rounded-xl text-red-200 text-sm flex items-center gap-2 shadow-inner">
            <FaTimesCircle /> {errorMsg}
          </div>
        )}
      </div>

      {/* QUIZ GENERATION SECTION */}
      <div className="space-y-6">
        {!quizData ? (
          <div className="skeuo-card p-8 md:p-12">
            <div className="max-w-xl mx-auto text-center space-y-6">
              <div className="w-20 h-20 skeuo-well rounded-full flex items-center justify-center mx-auto">
                <FaQuestionCircle className="text-5xl text-[#f3c46b]" />
              </div>
              <h3 className="text-2xl font-bold text-[#faf6ee]">Generate Interactive Quiz</h3>
              <p className="text-[#d6cfc2] text-sm">
                Test your understanding with automated AI quiz questions generated directly from your chosen study source.
              </p>

              <div className="grid grid-cols-2 gap-4 text-left">
                <div>
                  <label className="block text-xs text-[#d6cfc2] mb-1 font-semibold">Difficulty Level</label>
                  <select
                    value={quizDifficulty}
                    onChange={(e) => setQuizDifficulty(e.target.value)}
                    className="input-field"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#d6cfc2] mb-1 font-semibold">Number of Questions</label>
                  <select
                    value={quizNumQuestions}
                    onChange={(e) => setQuizNumQuestions(parseInt(e.target.value))}
                    className="input-field"
                  >
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                    <option value={10}>10 Questions</option>
                  </select>
                </div>
              </div>

              <button
                onClick={handleGenerateQuiz}
                disabled={loadingQuiz}
                className="btn-primary py-3 px-8 text-base flex items-center gap-3 mx-auto disabled:opacity-50"
              >
                {loadingQuiz ? (
                  <>
                    <FaSpinner className="animate-spin text-xl" /> Creating Quiz...
                  </>
                ) : (
                  <>
                    <HiSparkles /> Start Interactive Quiz
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Quiz Header Bar */}
            <div className="skeuo-card p-6 flex items-center justify-between">
              <div>
                <span className="text-xs skeuo-badge px-3 py-1 uppercase tracking-wider">
                  {quizData.difficulty || quizDifficulty} Quiz • {quizData.topic || "Knowledge Test"}
                </span>
                <h2 className="text-2xl font-bold mt-2 text-[#faf6ee]">{quizData.title}</h2>
              </div>
              <button
                onClick={handleGenerateQuiz}
                disabled={loadingQuiz}
                className="btn-secondary text-xs py-2 px-4 flex items-center gap-2"
              >
                <FaRedo /> New Quiz
              </button>
            </div>

            {!quizSubmitted ? (
              /* Question Runner Card */
              <div className="skeuo-card p-6 md:p-8 relative">
                {/* Stepper Progress */}
                <div className="flex items-center justify-between mb-6 border-b border-black/70 pb-4">
                  <span className="text-sm font-semibold text-[#f3c46b]">
                    Question {currentQuestionIndex + 1} of {quizData.questions?.length || 0}
                  </span>
                  <div className="flex gap-1.5 skeuo-well px-2.5 py-1.5 rounded-full">
                    {quizData.questions?.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-2 rounded-full transition-all ${
                          idx === currentQuestionIndex
                            ? "w-8 bg-gradient-to-r from-[#f3c46b] to-[#c8872a]"
                            : userAnswers[quizData.questions[idx].id] !== undefined
                            ? "w-4 bg-emerald-500"
                            : "w-2 bg-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Question Title */}
                <h3 className="text-xl md:text-2xl font-bold mb-6 text-[#faf6ee]">
                  {quizData.questions?.[currentQuestionIndex]?.question}
                </h3>

                {/* Answer Options */}
                <div className="space-y-3 mb-6">
                  {quizData.questions?.[currentQuestionIndex]?.options?.map((opt, optIdx) => {
                    const qId = quizData.questions[currentQuestionIndex].id;
                    const isSelected = userAnswers[qId] === optIdx;
                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectOption(qId, optIdx)}
                        className={`p-4 rounded-xl cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "skeuo-card border-[#e6b45c] font-semibold text-[#faf6ee]"
                            : "skeuo-well hover:border-[#c8872a]/40 text-[#d6cfc2]"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                              isSelected
                                ? "bg-gradient-to-b from-[#e0a444] to-[#996012] text-[#191106] border-[#edc06d]"
                                : "bg-[#1a1f28] text-[#a9a295] border-black"
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className="text-sm md:text-base">{opt}</span>
                        </div>
                        {isSelected && <FaCheckCircle className="text-[#f3c46b]" />}
                      </div>
                    );
                  })}
                </div>

                {/* Hint Toggle */}
                {quizData.questions?.[currentQuestionIndex]?.hint && (
                  <div className="mb-6">
                    <button
                      onClick={() => setShowHint((prev) => !prev)}
                      className="text-xs text-[#f3c46b] flex items-center gap-1.5 hover:underline"
                    >
                      <FaRegLightbulb /> {showHint ? "Hide Hint" : "Need a Hint?"}
                    </button>
                    {showHint && (
                      <div className="mt-2 p-3 skeuo-well text-xs text-[#f3c46b]">
                        💡 <strong>Hint:</strong> {quizData.questions[currentQuestionIndex].hint}
                      </div>
                    )}
                  </div>
                )}

                {/* Stepper Navigation */}
                <div className="flex items-center justify-between pt-4 border-t border-black/70">
                  <button
                    onClick={() => {
                      setShowHint(false);
                      setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
                    }}
                    disabled={currentQuestionIndex === 0}
                    className="btn-secondary text-xs py-2.5 px-5 disabled:opacity-40"
                  >
                    Previous
                  </button>

                  {currentQuestionIndex + 1 < (quizData.questions?.length || 0) ? (
                    <button
                      onClick={() => {
                        setShowHint(false);
                        setCurrentQuestionIndex((prev) => prev + 1);
                      }}
                      className="btn-primary text-xs py-2.5 px-6 flex items-center gap-2"
                    >
                      Next <FaArrowRight />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitQuiz}
                      className="btn-primary py-2.5 px-8 text-xs"
                    >
                      Submit Quiz
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Quiz Score & Results Breakdown */
              <div className="skeuo-card p-8 text-center space-y-8">
                <div className="max-w-md mx-auto">
                  <div className="w-28 h-28 rounded-full skeuo-well border-4 border-[#c8872a] mx-auto flex items-center justify-center text-3xl font-black text-[#f3c46b] mb-4">
                    {Math.round((score / (quizData.questions?.length || 1)) * 100)}%
                  </div>
                  <h3 className="text-3xl font-extrabold text-[#faf6ee]">Quiz Completed!</h3>
                  <p className="text-[#d6cfc2] text-sm mt-1">
                    You answered <strong className="text-[#f3c46b]">{score}</strong> out of{" "}
                    <strong>{quizData.questions?.length || 0}</strong> questions correctly.
                  </p>
                </div>

                {/* Detailed Answers Review */}
                <div className="text-left space-y-4 max-w-3xl mx-auto">
                  <h4 className="text-lg font-bold text-[#f3c46b] border-b border-black/70 pb-2">Answer Breakdown</h4>
                  {quizData.questions?.map((q, idx) => {
                    const userAns = userAnswers[q.id];
                    const isCorrect = userAns === q.correctAnswerIndex;
                    return (
                      <div
                        key={idx}
                        className={`p-4 rounded-xl border ${
                          isCorrect ? "skeuo-well border-emerald-500/50" : "skeuo-well border-red-500/50"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h5 className="font-semibold text-[#faf6ee] text-sm">
                            {idx + 1}. {q.question}
                          </h5>
                          {isCorrect ? (
                            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                              <FaCheckCircle /> Correct
                            </span>
                          ) : (
                            <span className="text-xs font-bold text-red-400 flex items-center gap-1">
                              <FaTimesCircle /> Incorrect
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-[#d6cfc2]">
                          <strong>Your Answer:</strong>{" "}
                          {userAns !== undefined ? q.options[userAns] : "Not Answered"}
                        </p>
                        {!isCorrect && (
                          <p className="text-xs text-emerald-400 mt-0.5">
                            <strong>Correct Answer:</strong> {q.options[q.correctAnswerIndex]}
                          </p>
                        )}
                        <p className="text-xs text-[#a9a295] mt-2 italic">💡 {q.explanation}</p>
                      </div>
                    );
                  })}
                </div>

                <button
                  onClick={() => {
                    setQuizSubmitted(false);
                    setUserAnswers({});
                    setCurrentQuestionIndex(0);
                  }}
                  className="btn-primary py-3 px-8 text-sm flex items-center gap-2 mx-auto"
                >
                  <FaRedo /> Retake Quiz
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotebookLMStudio;
