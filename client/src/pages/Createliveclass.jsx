import React from 'react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from "axios";
import { API_BASE_URL } from '../config/apiConfig';

const Createliveclass = () => {
    const navigate = useNavigate();
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));
    const [form,setForm] = useState({
        title:"",
        subject:"",
        instructorName:user?.name || "",
        date:"",
        time:"",
   });

 const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

 const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      alert("please login first");
      return;
    }
    if(user?.role !== "admin" && user?.role !=="instructor"){
        alert("only admin or instructor can  create live class");
        return;
    }

    try {
      await axios.post(
        `${API_BASE_URL}/api/liveclasses`,
        form,
        {
          headers: {
            Authorization: `Bearer ${token}`, // 🔐 send token
          },
        }
      );

      alert("real live class added successfully!");

      setTimeout(() => navigate("/live-classes"), 1500);
    } catch (error) {
      console.error(error);
      
    } 
  };

  return (
    <div className="min-h-screen pt-32 pb-16 px-4 flex justify-center items-center">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-xl skeuo-leather p-8 text-[#f5f0e6] space-y-5"
      >
        <h1 className="text-3xl font-bold text-[#f3c46b] mb-6 text-center">
          Create Live Class (Live+)
        </h1>

        <div>
          <label className="block text-xs font-semibold text-[#f3c46b] uppercase tracking-wider mb-1.5">Class Title</label>
          <input
            type="text"
            name="title"
            placeholder="Enter class title..."
            onChange={handleChange}
            value={form.title}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#f3c46b] uppercase tracking-wider mb-1.5">Subject</label>
          <input
            type="text"
            name="subject"
            placeholder="Enter subject name..."
            onChange={handleChange}
            value={form.subject}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#f3c46b] uppercase tracking-wider mb-1.5">Instructor Name</label>
          <input
            type="text"
            name="instructorName"
            placeholder="Instructor Name"
            onChange={handleChange}
            value={form.instructorName}
            className="input-field"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-[#f3c46b] uppercase tracking-wider mb-1.5">Date</label>
            <input
              type="date"
              name="date"
              onChange={handleChange}
              value={form.date}
              style={{ colorScheme: "dark" }}
              className="input-field cursor-pointer font-medium"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#f3c46b] uppercase tracking-wider mb-1.5">Time</label>
            <input
              type="time"
              name="time"
              onChange={handleChange}
              value={form.time}
              style={{ colorScheme: "dark" }}
              className="input-field cursor-pointer font-medium"
              required
            />
          </div>
        </div>
        
        <button 
          type="submit"
          className="w-full btn-primary py-3.5 mt-4"
        >
          Create Real Meeting
        </button>
      </form>
    </div>
  );
}

export default Createliveclass