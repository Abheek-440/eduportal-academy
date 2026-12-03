import { Link } from "react-router-dom";
import { useState } from "react";
import { getImageUrl, handleImageError } from "../utils/imageUtils";

const CourseCard = ({ course, onDelete }) => {
  const [activeImage, setActiveImage] = useState(0);
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const canDelete = (user.role === "admin" || user.role === "instructor" || user.role === "teacher") && user.role !== "student";

  return (
    <div className="skeuo-card overflow-hidden transition-all duration-300 group hover:-translate-y-1">
      {/* Recessed Framed Photo Display */}
      <div className="p-3 pb-0">
        <div className="relative skeuo-well w-full h-52 overflow-hidden flex items-center justify-center rounded-xl">
          <img
            src={getImageUrl(course.images?.[activeImage])}
            onError={handleImageError}
            alt={course.title || "Course image"}
            className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
          />

          <span className="absolute top-3 left-3 skeuo-badge text-xs px-3.5 py-1 shadow-md">
            ₹{course.price}
          </span>
        </div>
      </div>

      {/* Thumbnails */}
      {course.images?.length > 1 && (
        <div className="flex gap-2 px-4 py-2.5 overflow-x-auto border-b border-black/50 bg-[#14181f]">
          {course.images.map((img, i) => (
            <img
              key={i}
              src={getImageUrl(img)}
              onError={handleImageError}
              onMouseEnter={() => setActiveImage(i)}
              alt={`Thumbnail ${i + 1}`}
              className={`w-14 h-14 rounded-lg object-contain bg-[#0c0f14] p-0.5 cursor-pointer border-2 shadow-inner transition-all ${
                activeImage === i ? "border-[#e6b45c] scale-105" : "border-black/70 opacity-75 hover:opacity-100"
              }`}
            />
          ))}
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <h2 className="font-bold text-lg text-[#faf6ee] group-hover:text-[#f3c46b] transition-colors line-clamp-1">
          {course.title}
        </h2>

        <p className="text-sm text-[#d6cfc2] mt-1">👨‍🏫 {course.instructor}</p>
        <p className="text-sm text-[#a9a295] mb-3">⏱ {course.duration}</p>

        <span className="inline-block text-xs skeuo-badge px-3 py-1">
          {course.category}
        </span>

        <div className="skeuo-divider my-4"></div>

        <div className="flex gap-2">
          <Link
            to={`/course/${course._id}`}
            className="flex-1 text-center btn-primary py-2 text-xs rounded-xl"
          >
            View
          </Link>

          {canDelete && (
            <button
              onClick={() => onDelete(course._id)}
              className="flex-1 skeuo-btn-crimson py-2 text-xs rounded-xl"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
