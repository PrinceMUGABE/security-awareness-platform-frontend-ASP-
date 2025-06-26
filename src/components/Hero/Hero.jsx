/* eslint-disable no-unused-vars */
import React from "react";
import { Link } from "react-router-dom";
import NCSALogo from "../../assets/pictures/Logo.png";
import cyberSecurityHero from "../../assets/pictures/Logo.png";

const Hero = () => {
  return (
    <div className="bg-gradient-to-b from-blue-900 to-blue-950 text-white" id="home">
      {/* Header */}
      <header className="bg-blue-900 py-4 px-6 shadow-md">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center">
            <img 
              src={NCSALogo} 
              alt="NCSA Logo" 
              className="h-12 mr-4"
            />
            <h1 className="text-white text-2xl font-bold">National Cyber Security Authority</h1>
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <div className="container min-h-[620px] flex items-center py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 place-items-center">
          {/* Text section */}
          <div className="space-y-8 text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
              Welcome to the <span className="text-blue-300">Cyber Security Awareness Platform</span>
            </h1>
            <p className="text-lg text-blue-200 max-w-2xl">
              Enhance your cybersecurity knowledge with our comprehensive courses and earn recognized certificates to validate your skills in protecting digital assets.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                to="/signup"
                className="px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg text-lg"
              >
                New User? Register Now
              </Link>
              <Link
                to="/login"
                className="px-8 py-4 bg-white bg-opacity-10 hover:bg-opacity-20 text-white font-semibold rounded-xl transition duration-300 shadow hover:shadow-lg border border-white border-opacity-30 text-lg"
              >
                Existing User? Login
              </Link>
            </div>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-4">
              <div className="bg-blue-800 bg-opacity-50 px-4 py-2 rounded-lg">
                <p className="font-medium">50+ Courses</p>
              </div>
              <div className="bg-blue-800 bg-opacity-50 px-4 py-2 rounded-lg">
                <p className="font-medium">Expert Instructors</p>
              </div>
              <div className="bg-blue-800 bg-opacity-50 px-4 py-2 rounded-lg">
                <p className="font-medium">Recognized Certificates</p>
              </div>
            </div>
          </div>

          {/* Image section */}
          <div className="relative">
            <img
              src={cyberSecurityHero}
              alt="Cyber Security Professionals"
              className="w-full max-w-xl rounded-xl shadow-2xl border-4 border-blue-700"
            />
            <div className="absolute -bottom-6 -right-6 px-6 py-3 rounded-xl bg-blue-600 shadow-lg">
              <p className="font-semibold">Secure Your Digital Future</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;