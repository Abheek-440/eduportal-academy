import React, { useEffect, useState } from "react";
import API from "../api/courseApi";
import { useParams, Link, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCreditCard, FaLock, FaCheckCircle } from "react-icons/fa";
import { loadRazorpayScript } from "../utils/loadRazorpay";
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";
import { getImageUrl, handleImageError } from "../utils/imageUtils";

const SingleCourse = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [paying, setPaying] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");

  const getSingleCourse = async () => {
    try {
      const res = await API.get(`/${id}`);
      setCourse(res.data);

      const token = localStorage.getItem("token");
      if (token) {
        try {
          const dashRes = await axios.get(`${API_BASE_URL}/api/student/dashboard`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          const enrolledList = dashRes.data?.enrolledCourses || [];
          const enrolled = enrolledList.some((item) => item.course?._id === id);
          setIsEnrolled(enrolled);
        } catch (e) {
          console.log("Could not fetch student enrollment status:", e);
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    getSingleCourse();
  }, [id]);

  const handlePayment = async () => {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "{}");

    if (!token) {
      alert("Please login first to pay & apply for courses!");
      return;
    }

    try {
      setPaying(true);

      // 1. Create Razorpay order on backend
      const orderRes = await axios.post(
        `${API_BASE_URL}/api/payment/create-order`,
        { courseId: course._id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Free course bypass
      if (orderRes.data.isFree) {
        alert("🎉 Free Course Enrolled Successfully!");
        setIsEnrolled(true);
        navigate("/student-dashboard");
        return;
      }

      const { keyId, orderId, amount, currency, courseTitle } = orderRes.data;

      // 2. Load Razorpay SDK
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Failed to load Razorpay SDK. Please check your internet connection.");
        setPaying(false);
        return;
      }

      // 3. Configure Razorpay options
      const options = {
        key: keyId,
        amount: amount,
        currency: currency,
        name: "EduPortal Academy",
        description: `Course Fee: ${courseTitle}`,
        image: "https://cdn-icons-png.flaticon.com/512/2991/2991148.png",
        order_id: orderId,
        handler: async function (response) {
          try {
            // 4. Verify payment on backend
            const verifyRes = await axios.post(
              `${API_BASE_URL}/api/payment/verify-payment`,
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                courseId: course._id,
              },
              { headers: { Authorization: `Bearer ${token}` } }
            );

            if (verifyRes.data.success) {
              alert("💳 Payment successful! You are now enrolled in the course.");
              setIsEnrolled(true);
              navigate("/student-dashboard");
            } else {
              alert("Payment verification failed.");
            }
          } catch (verifyErr) {
            console.error(verifyErr);
            if (verifyErr.response?.status === 401) {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              alert("Your session has expired. Please login again.");
              navigate("/login");
            } else {
              alert(verifyErr.response?.data?.message || "Payment verification failed!");
            }
          } finally {
            setPaying(false);
          }
        },
        prefill: {
          name: user.name || "",
          email: user.email || "",
        },
        notes: {
          courseId: course._id,
        },
        theme: {
          color: "#0ea5e9",
        },
        modal: {
          ondismiss: function () {
            setPaying(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on("payment.failed", function (response) {
        alert(`Payment Failed: ${response.error.description || "Transaction cancelled"}`);
        setPaying(false);
      });

      razorpay.open();
    } catch (err) {
      console.error(err);
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        alert("Your session has expired. Please login again.");
        navigate("/login");
      } else {
        alert(err.response?.data?.message || "Failed to initiate Razorpay checkout!");
      }
      setPaying(false);
    }
  };

  if (!course) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 pt-28">
      <div className="max-w-6xl mx-auto">

        {/* Back Button */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-[#f3c46b] mb-6 hover:text-[#ffe19c] transition-colors font-medium"
        >
          <FaArrowLeft /> Back to Courses
        </Link>

        <div className="skeuo-card rounded-3xl p-6 md:p-10 grid md:grid-cols-2 gap-8">

          {/* LEFT: IMAGE SECTION */}
          <div>
            {/* Main Image */}
            <div className="w-full h-80 skeuo-well rounded-2xl mb-4 overflow-hidden flex items-center justify-center p-2">
              <img
                src={getImageUrl(course.images?.[activeImage])}
                onError={handleImageError}
                alt={course.title || "course"}
                className="max-w-full max-h-full object-contain"
              />
            </div>

            {/* Thumbnails */}
            {course.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto">
                {course.images.map((img, index) => (
                  <img
                    key={index}
                    src={getImageUrl(img)}
                    onError={handleImageError}
                    onClick={() => setActiveImage(index)}
                    className={`w-20 h-20 object-contain skeuo-well p-1 rounded-lg cursor-pointer border-2 transition 
                      ${
                        activeImage === index
                          ? "border-[#e6b45c]"
                          : "border-black/70 opacity-75 hover:opacity-100"
                      }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: DETAILS */}
          <div className="flex flex-col justify-between">
            <div>
              <h2 className="text-3xl font-bold text-[#faf6ee] mb-4">
                {course.title}
              </h2>

              <p className="mb-2 text-[#e8e1d5]">
                <span className="font-semibold text-[#f3c46b]">Instructor:</span>{" "}
                {course.instructor}
              </p>

              <p className="mb-2 text-[#e8e1d5]">
                <span className="font-semibold text-[#f3c46b]">Duration:</span>{" "}
                {course.duration}
              </p>

              <p className="mb-2 text-[#e8e1d5]">
                <span className="font-semibold text-[#f3c46b]">Category:</span>{" "}
                {course.category}
              </p>

              <p className="mb-4 text-[#d6cfc2] leading-relaxed">
                <span className="font-semibold text-[#f3c46b] block mb-1">Description:</span>{" "}
                {course.description}
              </p>

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <div className="text-3xl font-extrabold text-[#f3c46b]">
                  ₹{course.price}
                </div>
                <span className="text-xs skeuo-badge px-3 py-1 flex items-center gap-1">
                  <FaLock className="text-xs text-emerald-400" /> Secure Payment via Razorpay
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-4 flex-wrap">
              {isEnrolled ? (
                <button
                  disabled
                  className="skeuo-well border border-emerald-500/40 text-emerald-400 font-bold px-6 py-3 rounded-xl flex items-center gap-2 cursor-default"
                >
                  <FaCheckCircle className="text-lg" /> Enrolled & Active
                </button>
              ) : (
                <button
                  disabled={paying}
                  onClick={handlePayment}
                  className="skeuo-btn-emerald px-6 py-3 flex items-center gap-2 disabled:opacity-50"
                >
                  {paying ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing Payment...</span>
                    </>
                  ) : (
                    <>
                      <FaCreditCard />
                      <span>Pay ₹{course.price} & Apply Now</span>
                    </>
                  )}
                </button>
              )}

              <Link
                to={course.createdBy ? `/chat?userId=${course.createdBy}` : "/chat"}
                className="skeuo-btn-cobalt px-6 py-3 flex items-center gap-2"
              >
                <span>💬 Chat with Teacher</span>
              </Link>

              <Link
                to={`/notebook-lm?courseId=${course._id}`}
                className="btn-primary px-6 py-3 flex items-center gap-2"
              >
                <span>✨ Open in Quiz AI</span>
              </Link>

              {/* Only show Edit Course if user is instructor, teacher, or admin */}
              {(currentUser.role === "admin" || currentUser.role === "instructor" || currentUser.role === "teacher" || currentUser.id === course.createdBy) && currentUser.role !== "student" && (
                <Link
                  to={`/edit-course/${course._id}`}
                  className="btn-secondary px-6 py-3"
                >
                  Edit Course
                </Link>
              )}

              <Link
                to="/"
                className="btn-secondary px-6 py-3"
              >
                Back to Home
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SingleCourse;