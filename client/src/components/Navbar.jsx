import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FaChevronDown,
  FaBrain,
  FaRobot,
  FaFileAlt,
  FaBars,
  FaTimes,
  FaComments,
  FaGraduationCap,
  FaChalkboardTeacher,
  FaShieldAlt,
  FaVideo,
  FaPlus
} from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";

const Navbar = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setMobileMenuOpen(false);
    navigate("/login");
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const linkClass =
    "text-[#e8e1d5] hover:text-[#f3c46b] font-medium transition-colors duration-200 relative group text-sm flex items-center gap-1.5 py-1 [text-shadow:0_-1px_0_rgba(0,0,0,0.85)]";
  const hoverUnderline = (
    <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-gradient-to-r from-[#f3c46b] to-[#c8872a] transition-all duration-300 group-hover:w-full rounded-full"></span>
  );

  return (
    <div className="sticky top-2 sm:top-4 z-50 px-2 sm:px-4 w-full">
      <nav className="skeuo-card max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex justify-between items-center animate-slide-up opacity-0 relative">

        {/* Embossed Brass & Steel Logo */}
        <div
          onClick={() => {
            navigate("/");
            closeMobileMenu();
          }}
          className="cursor-pointer flex items-center shrink-0 select-none group"
        >
          <span className="text-xl sm:text-2xl font-extrabold tracking-tight font-sans text-[#faf6ee] drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
            Eduportal
          </span>
          <span className="ml-1.5 text-base sm:text-lg font-serif font-semibold tracking-wider text-[#f3c46b] group-hover:text-[#ffe19c] transition-colors drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
            Academy
          </span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-6 items-center">
          <Link to="/" className={linkClass}>
            Home {hoverUnderline}
          </Link>

          {/* AI Features Dropdown Nav */}
          <div
            className="relative group"
            onMouseEnter={() => setAiMenuOpen(true)}
            onMouseLeave={() => setAiMenuOpen(false)}
          >
            <Link
              to="/ai-features"
              className="skeuo-badge px-3.5 py-1.5 text-sm flex items-center gap-1.5 hover:brightness-110 transition-all"
            >
              <HiSparkles className="text-[#f3c46b] text-sm" />
              <span>AI Features</span>
              <FaChevronDown
                className={`text-[10px] transition-transform duration-200 ${
                  aiMenuOpen ? "rotate-180" : ""
                }`}
              />
            </Link>

            {/* Skeuomorphic Dropdown Panel */}
            <div
              className={`absolute top-full left-0 pt-2 w-64 transition-all duration-200 z-50 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 ${
                aiMenuOpen
                  ? "opacity-100 visible translate-y-0"
                  : "opacity-0 invisible -translate-y-2 pointer-events-none"
              }`}
            >
              <div className="skeuo-card p-2 space-y-1">
                <Link
                  to="/ai-features?feature=notebooklm"
                  onClick={() => setAiMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#f5f0e6] hover:bg-black/40 hover:shadow-inner transition-all"
                >
                  <div className="w-8 h-8 rounded-lg skeuo-well flex items-center justify-center">
                    <FaBrain className="text-[#f3c46b] text-sm" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Quiz AI</div>
                    <div className="text-[10px] text-[#a9a295]">
                      AI-generated quizzes
                    </div>
                  </div>
                </Link>

                <Link
                  to="/ai-features?feature=aibot"
                  onClick={() => setAiMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#f5f0e6] hover:bg-black/40 hover:shadow-inner transition-all"
                >
                  <div className="w-8 h-8 rounded-lg skeuo-well flex items-center justify-center">
                    <FaRobot className="text-sky-400 text-sm" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">AI Course Bot</div>
                    <div className="text-[10px] text-[#a9a295]">
                      Learning Assistant
                    </div>
                  </div>
                </Link>

                <Link
                  to="/ai-features?feature=resume"
                  onClick={() => setAiMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[#f5f0e6] hover:bg-black/40 hover:shadow-inner transition-all"
                >
                  <div className="w-8 h-8 rounded-lg skeuo-well flex items-center justify-center">
                    <FaFileAlt className="text-emerald-400 text-sm" />
                  </div>
                  <div>
                    <div className="text-xs font-bold">Resume Analyzer</div>
                    <div className="text-[10px] text-[#a9a295]">
                      Document Evaluation
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          <Link to="/about" className={linkClass}>
            About {hoverUnderline}
          </Link>
          <Link to="/contact" className={linkClass}>
            Contact {hoverUnderline}
          </Link>
          <Link to="/live-classes" className={linkClass}>
            Live Classes {hoverUnderline}
          </Link>

          {token && (
            <div className="flex items-center gap-5 border-l border-black/70 shadow-[-1px_0_0_rgba(255,255,255,0.08)] pl-5 ml-1">
              <Link to="/chat" className={linkClass}>
                Chat {hoverUnderline}
              </Link>
            </div>
          )}
        </div>

        {/* Desktop Auth / Actions */}
        <div className="hidden md:flex items-center gap-4">
          {(user?.role === "admin" || user?.role === "instructor") && (
            <div className="hidden lg:flex items-center gap-4 mr-2 border-r border-black/70 pr-4">
              <Link
                to="/create-live-class"
                className="text-xs font-semibold text-[#f3c46b] hover:text-[#ffe19c] transition-colors uppercase tracking-wider"
              >
                Live+
              </Link>
              <Link
                to="/add-course"
                className="text-xs font-semibold text-[#f3c46b] hover:text-[#ffe19c] transition-colors uppercase tracking-wider"
              >
                Course+
              </Link>
            </div>
          )}

          {user?.role === "student" && (
            <Link to="/student-dashboard" className={linkClass}>
              Dashboard {hoverUnderline}
            </Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin-dashboard" className={linkClass}>
              Dashboard {hoverUnderline}
            </Link>
          )}
          {(user?.role === "instructor" ||
            user?.role === "teacher" ||
            user?.role === "Teacher") && (
            <Link to="/instructor-dashboard" className={linkClass}>
              Dashboard {hoverUnderline}
            </Link>
          )}

          {!token ? (
            <div className="flex gap-3">
              <Link to="/login" className="btn-secondary py-2 px-5 text-xs">
                Login
              </Link>
              <Link to="/register" className="btn-primary py-2 px-5 text-xs">
                Get Started
              </Link>
            </div>
          ) : (
            <button
              onClick={logout}
              className="btn-secondary py-2 px-5 text-xs hover:text-red-400 ml-2"
            >
              Logout
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex md:hidden items-center gap-3">
          {!token ? (
            <Link
              to="/login"
              className="btn-primary py-1.5 px-3.5 text-xs rounded-xl"
            >
              Login
            </Link>
          ) : (
            <Link
              to={
                user?.role === "admin"
                  ? "/admin-dashboard"
                  : user?.role === "instructor" || user?.role === "teacher"
                  ? "/instructor-dashboard"
                  : "/student-dashboard"
              }
              className="skeuo-badge text-xs px-3 py-1.5 line-clamp-1 max-w-[110px]"
            >
              Dashboard
            </Link>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="btn-secondary p-2 rounded-xl"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? (
              <FaTimes className="text-xl" />
            ) : (
              <FaBars className="text-xl" />
            )}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 mt-3 p-4 skeuo-card z-50 flex flex-col gap-3 animate-fade-in text-sm">
            <Link
              to="/"
              onClick={closeMobileMenu}
              className="px-4 py-2.5 rounded-xl text-[#f5f0e6] hover:bg-black/40 font-semibold transition-colors flex items-center justify-between"
            >
              <span>🏠 Home</span>
            </Link>

            <div className="skeuo-well p-3 space-y-2">
              <div className="text-xs font-bold text-[#f3c46b] flex items-center gap-1.5">
                <HiSparkles /> AI Smart Features
              </div>
              <div className="grid grid-cols-1 gap-1 pl-2">
                <Link
                  to="/ai-features?feature=notebooklm"
                  onClick={closeMobileMenu}
                  className="py-1.5 text-xs text-[#d6cfc2] hover:text-[#f3c46b] flex items-center gap-2"
                >
                  <FaBrain className="text-[#f3c46b]" /> Quiz AI
                </Link>
                <Link
                  to="/ai-features?feature=aibot"
                  onClick={closeMobileMenu}
                  className="py-1.5 text-xs text-[#d6cfc2] hover:text-sky-300 flex items-center gap-2"
                >
                  <FaRobot className="text-sky-400" /> AI Course Bot
                </Link>
                <Link
                  to="/ai-features?feature=resume"
                  onClick={closeMobileMenu}
                  className="py-1.5 text-xs text-[#d6cfc2] hover:text-emerald-300 flex items-center gap-2"
                >
                  <FaFileAlt className="text-emerald-400" /> Resume Analyzer
                </Link>
              </div>
            </div>

            <Link
              to="/about"
              onClick={closeMobileMenu}
              className="px-4 py-2 rounded-xl text-[#f5f0e6] hover:bg-black/40 font-medium"
            >
              ℹ️ About Us
            </Link>

            <Link
              to="/contact"
              onClick={closeMobileMenu}
              className="px-4 py-2 rounded-xl text-[#f5f0e6] hover:bg-black/40 font-medium"
            >
              📞 Contact Us
            </Link>

            <Link
              to="/live-classes"
              onClick={closeMobileMenu}
              className="px-4 py-2 rounded-xl text-[#f5f0e6] hover:bg-black/40 font-medium"
            >
              📹 Live Interactive Classes
            </Link>

            {token && (
              <Link
                to="/chat"
                onClick={closeMobileMenu}
                className="px-4 py-2 rounded-xl text-[#f3c46b] font-semibold skeuo-well flex items-center justify-between"
              >
                <span className="flex items-center gap-2">
                  <FaComments /> Direct Chat
                </span>
                <span className="text-[10px] skeuo-btn-emerald px-2 py-0.5 rounded-full font-bold">
                  Live
                </span>
              </Link>
            )}

            {user?.role === "student" && (
              <Link
                to="/student-dashboard"
                onClick={closeMobileMenu}
                className="btn-primary px-4 py-2.5 text-xs flex items-center gap-2"
              >
                <FaGraduationCap /> Student Dashboard
              </Link>
            )}

            {(user?.role === "instructor" ||
              user?.role === "teacher" ||
              user?.role === "Teacher") && (
              <div className="space-y-2">
                <Link
                  to="/instructor-dashboard"
                  onClick={closeMobileMenu}
                  className="btn-primary px-4 py-2.5 text-xs flex items-center gap-2 w-full"
                >
                  <FaChalkboardTeacher /> Teacher Dashboard
                </Link>
                <div className="flex gap-2 pt-1">
                  <Link
                    to="/add-course"
                    onClick={closeMobileMenu}
                    className="flex-1 btn-secondary py-2 text-xs flex items-center justify-center gap-1"
                  >
                    <FaPlus /> Add Course
                  </Link>
                  <Link
                    to="/create-live-class"
                    onClick={closeMobileMenu}
                    className="flex-1 btn-secondary py-2 text-xs flex items-center justify-center gap-1"
                  >
                    <FaVideo /> Live Class
                  </Link>
                </div>
              </div>
            )}

            {user?.role === "admin" && (
              <Link
                to="/admin-dashboard"
                onClick={closeMobileMenu}
                className="btn-primary px-4 py-2.5 text-xs flex items-center gap-2"
              >
                <FaShieldAlt /> Admin Dashboard
              </Link>
            )}

            <div className="pt-2 border-t border-black/70 flex gap-2">
              {!token ? (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="flex-1 btn-secondary py-2 text-center text-xs"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="flex-1 btn-primary py-2 text-center text-xs"
                  >
                    Get Started
                  </Link>
                </>
              ) : (
                <button
                  onClick={logout}
                  className="w-full skeuo-btn-crimson py-2.5 text-xs"
                >
                  Logout Account
                </button>
              )}
            </div>
          </div>
        )}
      </nav>
    </div>
  );
};

export default Navbar;
