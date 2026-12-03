import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaVideo,
  FaCalendarAlt,
  FaClock,
  FaTrash,
  FaPlus,
} from "react-icons/fa";

import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

const LiveClasses = () => {
  const [classes, setClasses] = useState([]);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  const getClasses = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/liveclasses`);
      setClasses(res.data);
    } catch (error) {
      alert(error.response?.data?.message || "Fetch failed");
    }
  };


  useEffect(() => {
    getClasses();
  }, []);

  const handleDeleteClass = async (id) => {
    if (!window.confirm("Are you sure you want to delete this live class link?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/api/liveclasses/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Live class deleted successfully");
      getClasses();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete live class");
    }
  };

  const isTeacherOrAdmin =
    user?.role === "admin" ||
    user?.role === "instructor" ||
    user?.role === "teacher" ||
    user?.role === "Teacher";

  return (
    <div className="min-h-screen pt-28 pb-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="skeuo-leather p-6 md:p-8 mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-4xl font-bold text-[#faf6ee]">
              Live Classes
            </h1>

            <p className="text-[#d6cfc2] mt-2">
              Join real-time video classroom
            </p>
          </div>

          {isTeacherOrAdmin && (
            <Link
              to="/create-live-class"
              className="btn-primary text-sm flex items-center gap-2"
            >
              <FaPlus />
              Create Class
            </Link>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classes.map((item) => (
            <div
              key={item._id}
              className="skeuo-card p-6 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1"
            >
              <div>
                <div className="w-16 h-16 rounded-2xl skeuo-well text-[#f3c46b] flex items-center justify-center text-3xl mb-5">
                  <FaVideo />
                </div>

                <h2 className="text-xl font-bold mb-3 text-[#faf6ee]">
                  {item.title}
                </h2>

                <p className="mb-2 text-[#e8e1d5]">
                  <b className="text-[#f3c46b]">Subject:</b> {item.subject}
                </p>

                <p className="mb-2 text-[#e8e1d5]">
                  <b className="text-[#f3c46b]">Teacher:</b> {item.instructorName}
                </p>

                <div className="flex items-center gap-2 text-[#d6cfc2] mb-2">
                  <FaCalendarAlt className="text-[#f3c46b]" />
                  {item.date}
                </div>

                <div className="flex items-center gap-2 text-[#d6cfc2] mb-5">
                  <FaClock className="text-[#f3c46b]" />
                  {item.time}
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-black/70">
                <Link
                  to={`/join-live-class/${item._id}`}
                  className="flex-1 text-center btn-primary py-2.5 text-sm"
                >
                  Join Class
                </Link>

                {isTeacherOrAdmin && (
                  <button
                    onClick={() => handleDeleteClass(item._id)}
                    className="px-4 skeuo-btn-crimson flex items-center justify-center gap-1.5"
                    title="Delete Live Class"
                  >
                    <FaTrash />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LiveClasses;