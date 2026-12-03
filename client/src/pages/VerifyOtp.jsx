import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { API_BASE_URL } from '../config/apiConfig';

const VerifyOtp = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  const [otp, setOtp] = useState("");

  const hv = async (e) => {
    e.preventDefault();
    if (!email) {
      alert("email missing please register fast...");
      navigate("/register");
      return;
    }
    try {
      const res = await axios.post(`${API_BASE_URL}/api/auth/verify-otp`, { email, otp });
      alert(res.data.message);
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center py-12 px-4">
      <form
        onSubmit={hv}
        className="max-w-md w-full skeuo-leather p-8 space-y-5 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#996012] via-[#f3c46b] to-[#996012]"></div>
        <h2 className="text-2xl font-bold text-[#faf6ee] text-center">Verify OTP</h2>
        <p className="text-sm text-[#d6cfc2] text-center">OTP sent to: <span className="text-[#f3c46b]">{email}</span></p>
        <input
          type="text"
          placeholder="Enter OTP"
          onChange={(e) => setOtp(e.target.value)}
          value={otp}
          className="input-field"
          required
        />

        <button className="w-full btn-primary">
          Verify OTP
        </button>
      </form>
    </div>
  );
};

export default VerifyOtp;
