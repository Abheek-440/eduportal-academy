import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../config/apiConfig";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      setStatus({ type: "error", message: "Please fill in all fields." });
      return;
    }

    try {
      setLoading(true);
      setStatus({ type: "", message: "" });

      const res = await axios.post(`${API_BASE_URL}/api/contact/send`, formData);
      setStatus({ type: "success", message: res.data.message || "Message sent successfully!" });
      setFormData({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus({
        type: "error",
        message: error.response?.data?.message || "Failed to send message. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex justify-center pt-32 pb-16 px-4">
      <div className="w-full max-w-4xl skeuo-leather p-8 md:p-10 text-[#f5f0e6]">
        <h1 className="text-4xl md:text-5xl font-bold text-[#f3c46b] mb-6">Contact Us</h1>
        <div className="skeuo-divider mb-8"></div>

        <div className="grid md:grid-cols-2 gap-10">
          <div className="skeuo-card p-6 h-fit">
            <h2 className="text-2xl text-[#f3c46b] mb-4 font-semibold">Get In Touch</h2>

            <p className="mb-3 flex items-center gap-2 text-[#f5f0e6]">
              <span>📧</span> Email: sahilshaw2004002@gmail.com
            </p>

            <p className="mb-3 flex items-center gap-2 text-[#f5f0e6]">
              <span>📞</span> Phone: +91 9330123364
            </p>

            <p className="mb-3 flex items-center gap-2 text-[#f5f0e6]">
              <span>📍</span> Address: Kolkata, West Bengal, India
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {status.message && (
              <div
                className={`p-3 rounded-xl text-sm font-medium shadow-inner ${
                  status.type === "success"
                    ? "bg-emerald-950/70 text-emerald-300 border border-emerald-500/60"
                    : "bg-red-950/70 text-red-300 border border-red-500/60"
                }`}
              >
                {status.message}
              </div>
            )}

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Your Name"
              className="input-field"
            />

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Your Email"
              className="input-field"
            />

            <textarea
              rows="5"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Your Message"
              className="input-field"
            ></textarea>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full md:w-auto disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Contact;