import React from "react";

const About = () => {
  return (
    <div className="min-h-screen bg-cover bg-center flex flex-col items-center pt-32 pb-16 px-4">
      <div className="w-full max-w-5xl skeuo-leather p-8 md:p-10 text-[#f5f0e6] mb-10">
        <h1 className="text-4xl md:text-5xl font-bold text-[#f3c46b] mb-6">
          About Eduportal Academy
        </h1>

        <p className="text-xl leading-8 text-[#f5f0e6]">
          Eduportal Academy is a tactile, craftsmanship-driven online learning platform designed to provide
          students with high-quality educational resources, live classes,
          interactive courses, and AI-powered assistance.
        </p>

        <p className="mt-4 text-lg text-[#d6cfc2]">
          Our mission is to make learning accessible, engaging, and effective
          for everyone. Students can access study materials, participate in
          live sessions, chat with instructors, and enhance their learning
          experience through intelligent tools.
        </p>

        <div className="skeuo-divider my-8"></div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="skeuo-card p-6">
            <h3 className="text-2xl text-[#f3c46b] font-semibold">
              Live Classes
            </h3>
            <p className="mt-2 text-[#d6cfc2]">
              Attend interactive classes with experienced instructors.
            </p>
          </div>

          <div className="skeuo-card p-6">
            <h3 className="text-2xl text-[#f3c46b] font-semibold">
              AI Learning
            </h3>
            <p className="mt-2 text-[#d6cfc2]">
              Get instant answers and personalized study support.
            </p>
          </div>

          <div className="skeuo-card p-6">
            <h3 className="text-2xl text-[#f3c46b] font-semibold">
              Courses
            </h3>
            <p className="mt-2 text-[#d6cfc2]">
              Learn from structured courses designed by experts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
