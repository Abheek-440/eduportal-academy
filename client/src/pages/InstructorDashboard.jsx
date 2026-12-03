import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";
import { getImageUrl, handleImageError } from "../utils/imageUtils";
import { Link, useNavigate } from "react-router-dom";
import {
  FaBookOpen,
  FaVideo,
  FaUserGraduate,
  FaPlus,
  FaEdit,
  FaTrash,
  FaExternalLinkAlt,
  FaSearch,
  FaSync,
  FaChalkboardTeacher,
  FaCheckCircle,
  FaHourglassHalf,
  FaFilter,
  FaComments,
  FaAward,
  FaFileSignature,
  FaShieldAlt
} from "react-icons/fa";

const InstructorDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("mycourses");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");

  // Certificate approval state
  const [signingEnrollment, setSigningEnrollment] = useState(null);
  const [signatureInput, setSignatureInput] = useState("");
  const [submittingCert, setSubmittingCert] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const fetchTeacherData = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get(`${API_BASE_URL}/api/teacher/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to load teacher dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherData();
  }, []);

  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Are you sure you want to delete this course?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/courses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Course deleted successfully");
      fetchTeacherData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete course");
    }
  };

  const handleDeleteLiveClass = async (id) => {
    if (!window.confirm("Are you sure you want to delete this live class?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/liveclasses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Live class deleted successfully");
      fetchTeacherData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete live class");
    }
  };

  const handleOpenSignModal = (item) => {
    setSigningEnrollment(item);
    setSignatureInput(
      item.teacherSignature ||
        `Digitally Approved & Signed by Prof. ${user.name || "Teacher"} [Verified Educator]`
    );
  };

  const handleApproveCertificate = async () => {
    if (!signingEnrollment) return;
    try {
      setSubmittingCert(true);
      const res = await axios.post(
        `${API_BASE_URL}/api/teacher/approve-certificate`,
        {
          enrollmentId: signingEnrollment._id,
          digitalSignature: signatureInput,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert("🎉 " + (res.data.message || "Certificate approved and signed successfully!"));
      setSigningEnrollment(null);
      fetchTeacherData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to approve certificate");
    } finally {
      setSubmittingCert(false);
    }
  };

  const handleRevokeCertificate = async (enrollmentId) => {
    if (!window.confirm("Are you sure you want to revoke certificate approval for this student?")) return;
    try {
      await axios.post(
        `${API_BASE_URL}/api/teacher/revoke-certificate`,
        { enrollmentId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Certificate approval revoked");
      fetchTeacherData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to revoke certificate");
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen skeuo-bg-dashboard pt-28 flex flex-col items-center justify-center">
        <div className="w-14 h-14 border-4 border-[#f3c46b] border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-[#f3c46b] font-medium tracking-wide">Loading Teacher Dashboard...</p>
      </div>
    );
  }

  const myCourses = data?.myCourses || [];
  const classes = data?.classes || [];
  const totalStudents = data?.totalStudents || 0;
  const studentsList = data?.studentsList || [];

  // Filter students based on search term and selected course
  const filteredStudents = studentsList.filter((item) => {
    const matchesSearch =
      !searchTerm.trim() ||
      item.student?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.course?.title?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCourse =
      selectedCourseFilter === "all" || item.course?._id === selectedCourseFilter;

    return matchesSearch && matchesCourse;
  });

  // Filter courses based on search term
  const filteredCourses = myCourses.filter((course) =>
    !searchTerm.trim() ||
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen skeuo-bg-dashboard py-10 px-4 md:px-8 pt-28 text-[#f5f0e6]">
      <div className="max-w-7xl mx-auto">

      {/* Header Console */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 skeuo-leather p-6 rounded-3xl">
        <div>
          <div className="flex items-center gap-2 text-[#f3c46b] font-bold uppercase tracking-wider text-xs mb-1">
            <FaChalkboardTeacher /> TEACHER DASHBOARD
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-[#faf6ee]">
            Welcome back, {user.name || "Teacher"}!
          </h1>
          <p className="text-[#d6cfc2] text-sm mt-1">
            Manage your offered courses, live interactive classes, and track student attendance & enrollment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchTeacherData}
            className="btn-secondary p-3 rounded-2xl"
            title="Refresh Data"
          >
            <FaSync />
          </button>
          <Link
            to="/add-course"
            className="btn-primary py-2.5 px-4 text-sm flex items-center gap-2 rounded-2xl"
          >
            <FaPlus /> Create Course
          </Link>
          <Link
            to="/create-live-class"
            className="skeuo-btn-cobalt py-2.5 px-4 text-sm flex items-center gap-2 rounded-2xl"
          >
            <FaVideo /> Live Class+
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-950/70 border border-red-500/50 rounded-2xl text-red-200 text-sm shadow-inner">
          {error}
        </div>
      )}

      {/* 3 Main Teacher Metric Plaques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

        {/* Card 1: My Courses */}
        <div
          onClick={() => setActiveTab("mycourses")}
          className={`cursor-pointer skeuo-card p-6 rounded-3xl transition-all duration-200 group hover:-translate-y-0.5 ${
            activeTab === "mycourses" ? "border-[#e6b45c] ring-2 ring-[#f3c46b]/30" : ""
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[#a9a295] text-xs font-semibold uppercase tracking-wider block mb-1">
                My Offered Courses
              </span>
              <h3 className="text-3xl font-black text-[#faf6ee]">{myCourses.length}</h3>
            </div>
            <div className="p-3.5 skeuo-well text-[#f3c46b] rounded-2xl group-hover:scale-105 transition-transform">
              <FaBookOpen className="text-2xl" />
            </div>
          </div>
          <p className="text-xs text-[#d6cfc2] font-medium">
            Courses currently published & managed by you
          </p>
        </div>

        {/* Card 2: Classes */}
        <div
          onClick={() => setActiveTab("classes")}
          className={`cursor-pointer skeuo-card p-6 rounded-3xl transition-all duration-200 group hover:-translate-y-0.5 ${
            activeTab === "classes" ? "border-[#e6b45c] ring-2 ring-[#f3c46b]/30" : ""
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[#a9a295] text-xs font-semibold uppercase tracking-wider block mb-1">
                My Live Classes
              </span>
              <h3 className="text-3xl font-black text-[#faf6ee]">{classes.length}</h3>
            </div>
            <div className="p-3.5 skeuo-well text-rose-400 rounded-2xl group-hover:scale-105 transition-transform">
              <FaVideo className="text-2xl" />
            </div>
          </div>
          <p className="text-xs text-[#d6cfc2] font-medium">
            Scheduled interactive video sessions
          </p>
        </div>

        {/* Card 3: Total Attending Students */}
        <div
          onClick={() => setActiveTab("students")}
          className={`cursor-pointer skeuo-card p-6 rounded-3xl transition-all duration-200 group hover:-translate-y-0.5 ${
            activeTab === "students" ? "border-[#e6b45c] ring-2 ring-[#f3c46b]/30" : ""
          }`}
        >
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[#a9a295] text-xs font-semibold uppercase tracking-wider block mb-1">
                Attending Students
              </span>
              <h3 className="text-3xl font-black text-[#faf6ee]">{totalStudents}</h3>
            </div>
            <div className="p-3.5 skeuo-well text-sky-400 rounded-2xl group-hover:scale-105 transition-transform">
              <FaUserGraduate className="text-2xl" />
            </div>
          </div>
          <p className="text-xs text-[#d6cfc2] font-medium">
            Total unique students attending your courses ({studentsList.length} total enrollments)
          </p>
        </div>

      </div>

      {/* Tabs and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-6">

        <div className="skeuo-tab-rail flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          <button
            onClick={() => setActiveTab("mycourses")}
            className={`skeuo-tab ${activeTab === "mycourses" ? "skeuo-tab-active" : ""}`}
          >
            My Courses ({myCourses.length})
          </button>
          <button
            onClick={() => setActiveTab("classes")}
            className={`skeuo-tab ${activeTab === "classes" ? "skeuo-tab-active" : ""}`}
          >
            Classes ({classes.length})
          </button>
          <button
            onClick={() => setActiveTab("students")}
            className={`skeuo-tab ${activeTab === "students" ? "skeuo-tab-active" : ""}`}
          >
            Attending Students ({studentsList.length})
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <FaSearch className="absolute left-3.5 top-3.5 text-[#a9a295] text-sm" />
          <input
            type="text"
            placeholder="Search dashboard..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10 pr-4 py-2.5 text-sm rounded-2xl"
          />
        </div>
      </div>

      {/* TAB CONTENT */}

      {/* TAB 1: MY COURSES */}
      {activeTab === "mycourses" && (
        <div className="skeuo-card p-6 rounded-3xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#faf6ee] flex items-center gap-2">
                <FaBookOpen className="text-[#f3c46b]" /> My Offered Courses
              </h3>
              <p className="text-xs text-[#d6cfc2] mt-1">
                Courses created and published by you on the e-learning portal.
              </p>
            </div>
            <Link
              to="/add-course"
              className="btn-primary py-2 px-4 text-xs flex items-center gap-2 rounded-xl"
            >
              <FaPlus /> Add New Course
            </Link>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="text-center py-12 skeuo-well border border-dashed border-[#c8872a]/40 rounded-2xl">
              <FaBookOpen className="text-4xl text-[#f3c46b]/50 mx-auto mb-3" />
              <p className="text-[#d6cfc2] font-semibold mb-2">No courses offered yet</p>
              <p className="text-xs text-[#a9a295] mb-4">Click below to create your first course!</p>
              <Link
                to="/add-course"
                className="btn-primary py-2 px-5 text-xs inline-flex items-center gap-2"
              >
                <FaPlus /> Create Course Now
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <div
                  key={course._id}
                  className="skeuo-card p-4 flex flex-col justify-between transition-all group hover:-translate-y-0.5"
                >
                  <div>
                    {course.images?.[0] && (
                      <div className="w-full h-44 skeuo-well rounded-xl mb-3 overflow-hidden flex items-center justify-center p-1">
                        <img
                          src={getImageUrl(course.images[0])}
                          alt={course.title}
                          className="max-h-full max-w-full object-contain"
                          onError={handleImageError}
                        />
                      </div>
                    )}
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs skeuo-badge px-3 py-1">
                        {course.category}
                      </span>
                      <span className="text-sm font-black text-[#f3c46b]">₹{course.price}</span>
                    </div>

                    <h4 className="font-bold text-lg text-[#faf6ee] mb-1 group-hover:text-[#f3c46b] transition-colors">
                      {course.title}
                    </h4>
                    <p className="text-xs text-[#a9a295] line-clamp-2 mb-4">{course.description}</p>

                    {/* Stats for this specific course */}
                    <div className="flex items-center justify-between skeuo-well p-2.5 rounded-xl text-xs mb-4">
                      <span className="text-[#d6cfc2] flex items-center gap-1 font-medium">
                        <FaUserGraduate className="text-sky-400" /> Attending:
                        <strong className="text-[#faf6ee] ml-1">{course.enrolledCount || 0}</strong>
                      </span>
                      <span className="text-[#d6cfc2] flex items-center gap-1 font-medium">
                        <FaCheckCircle className="text-emerald-400" /> Completed:
                        <strong className="text-[#faf6ee] ml-1">{course.completedCount || 0}</strong>
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-black/70">
                    <button
                      onClick={() => navigate(`/course/${course._id}`)}
                      className="flex-1 btn-secondary py-2 rounded-xl text-xs flex items-center justify-center gap-1"
                    >
                      <FaExternalLinkAlt /> View
                    </button>
                    <button
                      onClick={() => navigate(`/edit-course/${course._id}`)}
                      className="skeuo-btn-cobalt p-2.5 rounded-xl"
                      title="Edit Course"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDeleteCourse(course._id)}
                      className="skeuo-btn-crimson p-2.5 rounded-xl"
                      title="Delete Course"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CLASSES (LIVE CLASSES) */}
      {activeTab === "classes" && (
        <div className="skeuo-card p-6 rounded-3xl">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#faf6ee] flex items-center gap-2">
                <FaVideo className="text-rose-400" /> Teacher Classes & Video Sessions
              </h3>
              <p className="text-xs text-[#d6cfc2] mt-1">
                Live interactive classes created or offered by you for your students.
              </p>
            </div>
            <Link
              to="/create-live-class"
              className="btn-primary py-2 px-4 text-xs flex items-center gap-2 rounded-xl"
            >
              <FaPlus /> Schedule Live Class
            </Link>
          </div>

          {classes.length === 0 ? (
            <div className="text-center py-12 skeuo-well border border-dashed border-[#c8872a]/40 rounded-2xl">
              <FaVideo className="text-4xl text-rose-400/50 mx-auto mb-3" />
              <p className="text-[#d6cfc2] font-semibold mb-2">No live classes scheduled</p>
              <p className="text-xs text-[#a9a295] mb-4">Start a live classroom session with your students now!</p>
              <Link
                to="/create-live-class"
                className="btn-primary py-2 px-5 text-xs rounded-xl inline-flex items-center gap-2"
              >
                <FaVideo /> Create Live Room
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {classes.map((item) => (
                <div
                  key={item._id}
                  className="skeuo-card p-5 flex flex-col justify-between transition-all"
                >
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-xs skeuo-badge px-3 py-1">
                        {item.subject}
                      </span>
                      <span className="text-xs text-[#a9a295] font-medium">
                        📅 {item.date} • ⏰ {item.time}
                      </span>
                    </div>

                    <h4 className="font-bold text-lg text-[#faf6ee] mb-2">{item.title}</h4>
                    <p className="text-xs text-[#d6cfc2] mb-4">👨‍🏫 Instructor: {item.instructorName}</p>
                  </div>

                  <div className="flex gap-3 pt-3 border-t border-black/70">
                    <Link
                      to={`/join-live-class/${item._id}`}
                      className="flex-1 btn-primary py-2.5 rounded-xl text-center text-sm flex items-center justify-center gap-2"
                    >
                      <FaVideo /> Start / Join Live Class
                    </Link>
                    <button
                      onClick={() => handleDeleteLiveClass(item._id)}
                      className="skeuo-btn-crimson px-3.5 rounded-xl text-sm"
                      title="Delete Live Class"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ATTENDING STUDENTS */}
      {activeTab === "students" && (
        <div className="skeuo-card p-6 rounded-3xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h3 className="text-xl font-bold text-[#faf6ee] flex items-center gap-2">
                <FaUserGraduate className="text-sky-400" /> Attending Students Roster ({filteredStudents.length})
              </h3>
              <p className="text-xs text-[#d6cfc2] mt-1">
                Students attending your offered courses and their progress status.
              </p>
            </div>

            {/* Course Filter Dropdown */}
            {myCourses.length > 0 && (
              <div className="flex items-center gap-2 text-xs">
                <FaFilter className="text-[#f3c46b]" />
                <select
                  value={selectedCourseFilter}
                  onChange={(e) => setSelectedCourseFilter(e.target.value)}
                  className="input-field py-2 px-3 text-xs rounded-xl"
                >
                  <option value="all">All My Courses</option>
                  {myCourses.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {filteredStudents.length === 0 ? (
            <p className="text-[#a9a295] text-center py-12">No attending students found for the selected course.</p>
          ) : (
            <div className="overflow-x-auto skeuo-well p-2 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-black/70 text-[#f3c46b] text-xs uppercase tracking-wider">
                    <th className="py-3.5 px-4">Student Name</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Course Enrolled</th>
                    <th className="py-3.5 px-4">Progress Status</th>
                    <th className="py-3.5 px-4">Digital Certificate</th>
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/60 text-sm">
                  {filteredStudents.map((item, idx) => (
                    <tr key={item._id || idx} className="hover:bg-white/5 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#faf6ee] flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full skeuo-card flex items-center justify-center text-xs font-bold text-[#f3c46b]">
                          {item.student?.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                        {item.student?.name || "Student"}
                      </td>
                      <td className="py-3.5 px-4 text-[#d6cfc2]">{item.student?.email || "N/A"}</td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-[#faf6ee]">{item.course?.title || "Course"}</span>
                        <span className="block text-xs text-[#f3c46b]">{item.course?.category}</span>
                      </td>
                      <td className="py-3.5 px-4">
                        {item.completed ? (
                          <span className="text-emerald-400 bg-emerald-950/60 border border-emerald-500/40 text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1 w-fit">
                            <FaCheckCircle /> Course Completed
                          </span>
                        ) : (
                          <span className="text-sky-400 bg-sky-950/60 border border-sky-500/40 text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1 w-fit">
                            <FaHourglassHalf /> In Progress
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {item.certificateApproved ? (
                          <div className="space-y-1">
                            <span className="skeuo-badge text-[11px] px-2.5 py-1 flex items-center gap-1 w-fit">
                              <FaAward /> Digitally Signed
                            </span>
                            <span className="block text-[10px] text-[#a9a295] font-mono">
                              ID: {item.certificateId}
                            </span>
                          </div>
                        ) : item.completed ? (
                          <span className="text-amber-300 skeuo-well text-xs px-2.5 py-1 rounded-full font-semibold flex items-center gap-1 w-fit">
                            <FaShieldAlt /> Awaiting Teacher Signature
                          </span>
                        ) : (
                          <span className="text-[#8c8579] text-xs">Complete Course First</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {item.certificateApproved ? (
                            <button
                              onClick={() => handleRevokeCertificate(item._id)}
                              className="btn-secondary text-xs px-3 py-1.5 rounded-xl"
                              title="Revoke Signature"
                            >
                              Revoke Signature
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenSignModal(item)}
                              className="btn-primary text-xs px-3 py-1.5 rounded-xl flex items-center gap-1"
                            >
                              <FaFileSignature /> Sign & Approve
                            </button>
                          )}

                          {item.student?._id && (
                            <Link
                              to={`/chat?userId=${item.student._id}`}
                              className="btn-secondary text-xs px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5"
                            >
                              <FaComments /> Chat
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Teacher Digital Signature Modal */}
      {signingEnrollment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 animate-fade-in">
          <div className="relative w-full max-w-lg skeuo-leather rounded-3xl p-6 text-[#faf6ee] space-y-5">
            
            <div className="flex justify-between items-center border-b border-black/70 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 skeuo-well text-[#f3c46b] rounded-2xl">
                  <FaFileSignature className="text-xl" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-[#faf6ee]">Apply Digital Signature</h3>
                  <p className="text-xs text-[#f3c46b]">Approve Student Digital Certificate</p>
                </div>
              </div>
              <button
                onClick={() => setSigningEnrollment(null)}
                className="btn-secondary px-2.5 py-1 rounded-lg text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 skeuo-well p-4 rounded-2xl text-xs">
              <div>
                <span className="text-[#a9a295]">Student:</span>{" "}
                <strong className="text-[#faf6ee]">{signingEnrollment.student?.name}</strong> (
                {signingEnrollment.student?.email})
              </div>
              <div>
                <span className="text-[#a9a295]">Course:</span>{" "}
                <strong className="text-[#f3c46b]">{signingEnrollment.course?.title}</strong>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#f3c46b] mb-1.5 flex items-center gap-1">
                <FaFileSignature /> Teacher Digital Signature & Verification Statement:
              </label>
              <textarea
                rows={3}
                value={signatureInput}
                onChange={(e) => setSignatureInput(e.target.value)}
                placeholder="Enter digital signature statement..."
                className="input-field text-xs font-mono"
              />
              <p className="text-[11px] text-[#a9a295] mt-1">
                This digital signature will be embedded on the student's official certificate.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSigningEnrollment(null)}
                className="btn-secondary px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                disabled={submittingCert}
                onClick={handleApproveCertificate}
                className="btn-primary px-5 py-2 text-xs flex items-center gap-2 disabled:opacity-50"
              >
                {submittingCert ? (
                  <>
                    <div className="w-4 h-4 border-2 border-[#191106] border-t-transparent rounded-full animate-spin"></div>
                    <span>Signing...</span>
                  </>
                ) : (
                  <>
                    <FaShieldAlt /> Sign & Issue Certificate
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default InstructorDashboard;