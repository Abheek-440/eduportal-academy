import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaBrain, FaRobot, FaFileAlt } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";
import NotebookLMStudio from "./NotebookLMStudio";
import CourseChatbot from "./CourseChatbot";
import Atsanalyzer from "./Atsanalyzer";

const AI_FEATURES = [
  {
    id: "notebooklm",
    name: "Quiz AI",
    tagline: "AI-Generated Interactive Knowledge Quizzes",
    icon: FaBrain,
    color: "from-[#e0a444] to-[#996012]",
    badge: "Quiz Generator"
  },
  {
    id: "aibot",
    name: "AI Course Bot",
    tagline: "Interactive Course & Learning Assistant",
    icon: FaRobot,
    color: "from-[#3b82f6] to-[#1e3a8a]",
    badge: "Conversational"
  },
  {
    id: "resume",
    name: "Resume & Document Analyzer",
    tagline: "Instant Document & Resume Evaluation",
    icon: FaFileAlt,
    color: "from-[#10b981] to-[#065f46]",
    badge: "ATS Smart"
  }
];

const normalizeFeature = (param) => {
  if (!param) return "notebooklm";
  const lower = param.toLowerCase();
  if (lower === "quiz" || lower === "ai-quiz" || lower === "quizzes" || lower === "quiz-ai") {
    return "notebooklm";
  }
  return AI_FEATURES.some((f) => f.id === lower) ? lower : "notebooklm";
};

const AIFeatures = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialFeature = normalizeFeature(searchParams.get("feature"));
  const [selectedFeature, setSelectedFeature] = useState(initialFeature);

  useEffect(() => {
    const featureParam = searchParams.get("feature");
    setSelectedFeature(normalizeFeature(featureParam));
  }, [searchParams]);

  const handleSelectFeature = (featureId) => {
    setSelectedFeature(featureId);
    setSearchParams({ feature: featureId });
  };

  return (
    <div className="min-h-screen skeuo-bg-ai text-[#f5f0e6] pb-20 pt-24 px-4 sm:px-6">
      {/* Top Console Control Center */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="relative skeuo-card p-6 md:p-8 rounded-3xl overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 skeuo-badge text-xs uppercase tracking-wider mb-3">
                <HiSparkles className="text-[#f3c46b] text-sm" />
                EduPortal AI Workbench
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#faf6ee] tracking-tight">
                AI Features Suite
              </h1>
              <p className="text-[#d6cfc2] text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
                Explore our suite of intelligent AI tools: Quiz AI for generating interactive knowledge quizzes from your study material, AI Course Bot for instant course recommendations, and Resume Analyzer for document evaluation.
              </p>
            </div>
          </div>

          <div className="skeuo-divider my-6"></div>

          {/* Skeuomorphic Recessed Switcher Tray */}
          <div className="skeuo-tab-rail grid grid-cols-1 md:grid-cols-3 gap-3 p-2.5">
            {AI_FEATURES.map((feature) => {
              const Icon = feature.icon;
              const isSelected = feature.id === selectedFeature;

              return (
                <button
                  key={feature.id}
                  onClick={() => handleSelectFeature(feature.id)}
                  className={`flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-150 ${
                    isSelected
                      ? "skeuo-card border-[#e6b45c] shadow-[inset_0_1px_0_rgba(255,244,214,0.35),0_6px_14px_rgba(0,0,0,0.75)] translate-y-[-1px]"
                      : "hover:bg-white/5 text-[#a9a295]"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-b ${feature.color} text-white border border-white/25 border-b-black/60 shadow-md flex-shrink-0`}
                  >
                    <Icon className="text-2xl drop-shadow" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-bold text-base truncate ${isSelected ? "text-[#f3c46b]" : "text-[#e5dfd3]"}`}>
                        {feature.name}
                      </span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          isSelected
                            ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                            : "bg-[#090b0e] border border-white/15 shadow-inner"
                        }`}
                      ></span>
                    </div>
                    <p className="text-[#a9a295] text-xs truncate mt-1">{feature.tagline}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Feature Content */}
      <div className="max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedFeature}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25 }}
          >
            {selectedFeature === "notebooklm" && <NotebookLMStudio />}
            {selectedFeature === "aibot" && <CourseChatbot />}
            {selectedFeature === "resume" && <Atsanalyzer />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AIFeatures;
