import React from "react";
import {
  FaAward,
  FaTimes,
  FaPrint,
  FaCheckCircle,
  FaShieldAlt
} from "react-icons/fa";

const CertificateModal = ({ certificate, studentName, onClose }) => {
  if (!certificate) return null;

  const {
    course,
    certificateId,
    approvedAt,
    teacherSignature,
    completedAt
  } = certificate;

  const realStudentName = (studentName || "Student Name").toUpperCase();
  const rawCourseTitle = course?.title || "Course Title";
  const realCourseTitle = rawCourseTitle.toUpperCase();
  const realInstructorName = course?.instructor || "Course Instructor";
  const realCertificateId =
    certificateId ||
    `CERT-EDU-${(course?._id || "VERIFIED").slice(-6).toUpperCase()}`;

  const realDateOfCompletion = approvedAt
    ? new Date(approvedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : completedAt
    ? new Date(completedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });

  const realTeacherSignature =
    teacherSignature ||
    `Digitally Signed by Prof. ${realInstructorName}`;

  const escapeHtml = (str) =>
    String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const handlePrint = () => {
    let iframe = document.getElementById("certificate-print-frame");
    if (!iframe) {
      iframe = document.createElement("iframe");
      iframe.id = "certificate-print-frame";
      iframe.style.position = "fixed";
      iframe.style.right = "0";
      iframe.style.bottom = "0";
      iframe.style.width = "0px";
      iframe.style.height = "0px";
      iframe.style.border = "none";
      iframe.style.visibility = "hidden";
      document.body.appendChild(iframe);
    }

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Certificate - ${escapeHtml(realStudentName)}</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 8mm;
            }
            * {
              box-sizing: border-box;
            }
            html, body {
              width: 100%;
              height: 100%;
              margin: 0 !important;
              padding: 0 !important;
              overflow: hidden !important;
              background-color: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              font-family: Georgia, 'Times New Roman', Times, serif;
            }
            .print-page {
              width: 100%;
              height: calc(100vh - 2px);
              background-color: #ffffff;
              display: flex;
            }
            .certificate-outer {
              width: 100%;
              height: 100%;
              background-color: #fdfaf2;
              border: 4px solid #8a5a14;
              padding: 8px;
            }
            .certificate-card {
              position: relative;
              width: 100%;
              height: 100%;
              border: 1.5px solid #c6922c;
              padding: 36px 56px 34px 56px;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              text-align: center;
              color: #1e160d;
              background-color: #fdfaf2;
            }
            .corner {
              position: absolute;
              width: 20px;
              height: 20px;
              border-color: #8a5a14;
              border-style: solid;
              pointer-events: none;
            }
            .corner-tl { top: 8px; left: 8px; border-width: 2px 0 0 2px; }
            .corner-tr { top: 8px; right: 8px; border-width: 2px 2px 0 0; }
            .corner-bl { bottom: 8px; left: 8px; border-width: 0 0 2px 2px; }
            .corner-br { bottom: 8px; right: 8px; border-width: 0 2px 2px 0; }
            .header-block {
              display: flex;
              flex-direction: column;
              align-items: center;
              gap: 6px;
            }
            .cert-heading {
              font-size: 28px;
              font-weight: 900;
              letter-spacing: 5px;
              color: #5c3a0b;
              text-transform: uppercase;
              margin: 0;
            }
            .subtitle {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 12px;
              font-weight: bold;
              letter-spacing: 4px;
              color: #475569;
              text-transform: uppercase;
              margin-bottom: 10px;
            }
            .student-name-container {
              margin: 8px 0;
            }
            .student-name {
              font-size: 38px;
              font-weight: 900;
              text-transform: uppercase;
              color: #451a03;
              border-bottom: 2px solid rgba(180, 120, 24, 0.45);
              display: inline-block;
              padding: 0 18px 6px 18px;
              letter-spacing: 2px;
            }
            .completion-desc {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 12.5px;
              color: #475569;
              max-width: 560px;
              margin: 12px auto;
              line-height: 1.5;
            }
            .course-title-container {
              margin: 8px 0;
            }
            .course-title {
              font-size: 26px;
              font-weight: 800;
              color: #78350f;
              text-transform: uppercase;
              letter-spacing: 1px;
              line-height: 1.25;
            }
            .academy-tag {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 11px;
              font-weight: bold;
              letter-spacing: 2px;
              color: #92400e;
              text-transform: uppercase;
              margin-top: 8px;
            }
            .footer-grid {
              display: grid;
              grid-template-columns: 1fr auto 1fr;
              gap: 24px;
              align-items: end;
              border-top: 1px solid rgba(180, 120, 24, 0.35);
              padding-top: 16px;
            }
            .footer-col {
              display: flex;
              flex-direction: column;
            }
            .footer-label {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 9.5px;
              font-weight: bold;
              color: #475569;
              letter-spacing: 1.2px;
              margin-bottom: 5px;
              text-transform: uppercase;
            }
            .signature-box {
              max-width: 280px;
              margin-left: auto;
              text-align: right;
            }
            .signature-text {
              font-family: Georgia, 'Times New Roman', serif;
              font-style: italic;
              font-size: 13px;
              font-weight: 700;
              color: #1e160d;
              border-bottom: 1.5px solid #64748b;
              padding-bottom: 4px;
              margin-bottom: 4px;
              line-height: 1.35;
              word-break: break-word;
            }
            .instructor-name {
              font-family: Arial, Helvetica, sans-serif;
              font-size: 11px;
              font-weight: bold;
              color: #0f172a;
            }
            .cert-id {
              font-family: monospace;
              font-weight: bold;
              background-color: #fef3c7;
              padding: 4px 10px;
              border-radius: 4px;
              border: 1px solid #d97706;
              color: #0f172a;
              font-size: 11px;
              display: inline-block;
            }
          </style>
        </head>
        <body>
          <div class="print-page">
            <div class="certificate-outer">
              <div class="certificate-card">
                <span class="corner corner-tl"></span>
                <span class="corner corner-tr"></span>
                <span class="corner corner-bl"></span>
                <span class="corner corner-br"></span>

                <div class="header-block">
                  <svg width="42" height="42" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="#fef3c7" stroke="#9a6b16" stroke-width="2.5" />
                    <circle cx="24" cy="24" r="15" stroke="#c6922c" stroke-width="1.2" stroke-dasharray="2 2" />
                    <path d="M24 13L27.1 19.3L34 20.3L29 25.2L30.2 32.1L24 28.8L17.8 32.1L19 25.2L14 20.3L20.9 19.3L24 13Z" fill="#b45309" />
                  </svg>
                  <div class="cert-heading">CERTIFICATE OF COMPLETION</div>
                </div>

                <div>
                  <div class="subtitle">THIS IS PROUDLY PRESENTED TO</div>
                  <div class="student-name-container">
                    <div class="student-name">${escapeHtml(realStudentName)}</div>
                  </div>
                  <div class="completion-desc">for successfully completing all requirements, practical assessments, and modules for the course</div>
                  <div class="course-title-container">
                    <div class="course-title">${escapeHtml(realCourseTitle)}</div>
                  </div>
                  <div class="academy-tag">EduPortal Academy &bull; Verified Course Program</div>
                </div>

                <div class="footer-grid">
                  <div class="footer-col" style="text-align: left;">
                    <span class="footer-label">DATE OF COMPLETION</span>
                    <strong style="color: #0f172a; font-size: 13px;">${escapeHtml(realDateOfCompletion)}</strong>
                  </div>

                  <div class="footer-col" style="text-align: center;">
                    <span class="footer-label">CERTIFICATE ID</span>
                    <div><span class="cert-id">${escapeHtml(realCertificateId)}</span></div>
                  </div>

                  <div class="footer-col" style="text-align: right;">
                    <span class="footer-label">TEACHER'S SIGNATURE</span>
                    <div class="signature-box">
                      <div class="signature-text">${escapeHtml(realTeacherSignature)}</div>
                      <div class="instructor-name">${escapeHtml(realInstructorName)}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    }, 150);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 overflow-y-auto animate-fade-in">
      
      {/* Main Skeuomorphic Modal Frame */}
      <div className="relative w-full max-w-4xl skeuo-card rounded-3xl overflow-hidden text-[#1f1a14] my-4">
        
        {/* Modal Top Control Bar */}
        <div className="flex justify-between items-center px-6 py-4 skeuo-leather rounded-none border-x-0 border-t-0 text-[#faf6ee]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 skeuo-well text-[#f3c46b] rounded-2xl">
              <FaAward className="text-2xl" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-[#faf6ee]">
                  Official Course Certificate
                </h2>
                <span className="skeuo-badge text-[10px] uppercase px-2.5 py-0.5 flex items-center gap-1 text-emerald-300 border-emerald-500/40">
                  <FaShieldAlt /> Digitally Verified
                </span>
              </div>
              <p className="text-xs text-[#d6cfc2]">
                Issued by EduPortal Academy & Verified by Instructor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="btn-primary px-5 py-2.5 text-xs flex items-center gap-2"
            >
              <FaPrint /> Print / Save Certificate PDF
            </button>
            <button
              onClick={onClose}
              className="btn-secondary p-2.5 rounded-xl"
              title="Close Modal"
            >
              <FaTimes className="text-lg" />
            </button>
          </div>
        </div>

        {/* Modal Body Card View */}
        <div className="p-3 sm:p-6 skeuo-well rounded-none border-x-0 flex justify-center items-center">
          
          {/* THE CERTIFICATE CARD */}
          <div className="certificate-card relative w-full max-w-[900px] sm:aspect-[1.414/1] rounded-xl overflow-hidden shadow-[0_18px_40px_rgba(0,0,0,0.85)] p-2.5 sm:p-4 bg-[#fdfaf2] text-[#1e160d]">
            <div className="w-full h-full border-4 border-[#8a5a14] p-1.5 sm:p-2 bg-[#fdfaf2]">
              <div className="relative w-full h-full border-[1.5px] border-[#c6922c] px-5 py-6 sm:px-12 sm:py-8 flex flex-col justify-between">
                {/* Clean corner accents kept tightly along the inner frame edge */}
                <span className="pointer-events-none absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-[#8a5a14]" />
                <span className="pointer-events-none absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-[#8a5a14]" />
                <span className="pointer-events-none absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-[#8a5a14]" />
                <span className="pointer-events-none absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-[#8a5a14]" />

                {/* TOP AREA: Centered Seal & Title */}
                <div className="flex flex-col items-center gap-1.5 text-center">
                  <svg width="38" height="38" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <circle cx="24" cy="24" r="20" fill="#fef3c7" stroke="#9a6b16" strokeWidth="2.5" />
                    <circle cx="24" cy="24" r="15" stroke="#c6922c" strokeWidth="1.2" strokeDasharray="2 2" />
                    <path d="M24 13L27.1 19.3L34 20.3L29 25.2L30.2 32.1L24 28.8L17.8 32.1L19 25.2L14 20.3L20.9 19.3L24 13Z" fill="#b45309" />
                  </svg>
                  <h2 className="text-base sm:text-2xl md:text-3xl font-black uppercase tracking-[0.18em] text-[#5c3a0b] font-serif">
                    CERTIFICATE OF COMPLETION
                  </h2>
                </div>

                {/* MIDDLE AREA: Student Name & Course Details */}
                <div className="text-center px-2 sm:px-8 my-auto space-y-2 sm:space-y-2.5 py-4 sm:py-0">
                  <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-slate-600 font-sans">
                    THIS IS PROUDLY PRESENTED TO
                  </p>

                  {/* Real Student Name */}
                  <div className="py-1">
                    <h1 className="text-2xl sm:text-4xl md:text-[42px] font-black uppercase text-amber-950 font-serif tracking-wider border-b-2 border-amber-700/40 inline-block px-5 pb-1.5">
                      {realStudentName}
                    </h1>
                  </div>

                  <p className="text-[11px] sm:text-xs font-medium text-slate-600 max-w-lg mx-auto leading-relaxed">
                    for successfully completing all requirements, practical assessments, and modules for the course
                  </p>

                  {/* Real Course Title */}
                  <div className="py-1">
                    <h2 className="text-lg sm:text-2xl md:text-3xl font-extrabold text-amber-900 font-serif uppercase tracking-normal">
                      {realCourseTitle}
                    </h2>
                  </div>

                  <p className="text-[10px] sm:text-xs text-amber-800/85 font-bold uppercase tracking-widest">
                    EduPortal Academy • Verified Course Program
                  </p>
                </div>

                {/* BOTTOM AREA: Date, Certificate ID, and Real Teacher Signature */}
                <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-4 sm:gap-6 items-end pt-3 sm:pt-4 border-t border-amber-700/30 text-slate-800">
                  {/* Left: Real Date of Completion */}
                  <div className="text-center sm:text-left space-y-1">
                    <div className="text-[9px] sm:text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      DATE OF COMPLETION
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-900 font-serif">
                      {realDateOfCompletion}
                    </div>
                  </div>

                  {/* Center: Certificate ID */}
                  <div className="text-center space-y-1">
                    <div className="text-[9px] sm:text-[10px] font-bold text-amber-800 uppercase tracking-wider">
                      CERTIFICATE ID
                    </div>
                    <div className="text-[10px] sm:text-xs font-mono font-bold text-slate-900 bg-amber-100 px-2.5 py-1 rounded border border-amber-500/60 inline-block">
                      {realCertificateId}
                    </div>
                  </div>

                  {/* Right: Real Teacher's Signature */}
                  <div className="text-center sm:text-right space-y-1 sm:max-w-[270px] sm:ml-auto">
                    <div className="text-[9px] sm:text-[10px] font-bold text-slate-600 uppercase tracking-wider">
                      TEACHER'S SIGNATURE
                    </div>
                    <div className="text-xs sm:text-sm font-serif italic text-[#1e160d] font-bold border-b border-slate-500 pb-1 leading-snug break-words">
                      {realTeacherSignature}
                    </div>
                    <div className="text-[10px] sm:text-xs font-bold text-slate-900">
                      {realInstructorName}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-[#1a1e24] border-t border-black/80 text-[#faf6ee]">
          <div className="flex items-center gap-2 text-xs text-emerald-400 font-semibold">
            <FaCheckCircle /> Dynamically Generated & Authenticated Certificate
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="btn-primary px-6 py-2.5 text-xs flex items-center gap-2"
            >
              <FaPrint /> Print / Save Certificate PDF
            </button>
            <button
              onClick={onClose}
              className="btn-secondary px-5 py-2.5 text-xs"
            >
              Close Window
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default CertificateModal;
