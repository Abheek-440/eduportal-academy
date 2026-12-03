import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/courseApi";
import CourseList from "../components/Courselist";
import { FaSearch, FaTimes, FaBookOpen } from "react-icons/fa";

const Home = () => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const getCourses = async () => {
    try {
      setLoading(true);
      const res = await API.get("/");
      setCourses(res.data);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Courses fetch failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCourses();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      try {
        if (search.trim() === "") {
          getCourses();
        } else {
          setLoading(true);
          const res = await API.get(`/search/${search}`);
          setCourses(res.data);
        }
      } catch (error) {
        console.error(error);
        alert(error.response?.data?.message || "Search failed");
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleDelete = async (id) => {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      return;
    }

    if (user?.role === "student" || (user?.role !== "admin" && user?.role !== "instructor" && user?.role !== "teacher")) {
      alert("Students are not permitted to delete courses.");
      return;
    }

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this course?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/${id}`, {
        headers: {
          Authorization: token,
        },
      });

      alert("Course deleted successfully");
      getCourses();
    } catch (error) {
      console.error(error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        alert("Session expired. Please login again");
      } else {
        alert(error.response?.data?.message || "Delete failed");
      }
    }
  };

  const clearSearch = () => {
    setSearch("");
    getCourses();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      {/* Skeuomorphic Stitched Leather & Brass Hero Banner */}
      <div className="skeuo-leather skeuo-bg-hero text-[#faf6ee] rounded-[2rem] p-10 md:p-12 mb-12 relative overflow-hidden group">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
          <div className="w-20 h-20 skeuo-card rounded-2xl flex items-center justify-center group-hover:scale-105 transition-transform duration-300">
            <FaBookOpen className="text-4xl text-[#f3c46b] drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]" />
          </div>
          <div>
            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 tracking-tight text-[#faf6ee] drop-shadow-[0_3px_5px_rgba(0,0,0,0.9)]">
              Unlock Your Potential
            </h1>
            <p className="text-lg md:text-xl text-[#e2dacb] max-w-2xl font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
              Discover, manage, and explore high-quality online courses tailored for your success.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
        <div className="skeuo-card px-6 py-4 flex items-center gap-4 min-w-[220px] justify-center md:justify-start">
          <div className="skeuo-well w-12 h-12 rounded-xl flex items-center justify-center">
            <span className="text-2xl font-bold text-[#f3c46b]">
              {courses.length}
            </span>
          </div>
          <h2 className="text-lg font-bold text-[#faf6ee]">
            Active Courses
          </h2>
        </div>

        <div className="relative w-full md:w-[500px]">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <FaSearch className="text-[#a9a295]" />
          </div>
          <input
            type="text"
            placeholder="Search courses by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field pl-12 pr-12"
          />

          {search && (
            <button
              onClick={clearSearch}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#a9a295] hover:text-red-400 transition-colors"
            >
              <FaTimes />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-32">
          <div className="w-16 h-16 border-4 border-[#f3c46b] border-t-[#996012] rounded-full animate-spin shadow-lg"></div>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-28 skeuo-leather">
          <h3 className="text-2xl font-bold text-[#faf6ee] mb-2">
            No courses found
          </h3>
          <p className="text-[#d6cfc2]">
            Try searching with a different keyword or check back later.
          </p>
        </div>
      ) : (
        <CourseList courses={courses} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default Home;