/* eslint-disable no-unused-vars */
/* eslint-disable react/no-unknown-property */
/* eslint-disable react/no-unescaped-entities */
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from "react-router-dom";
import { Shield, Users, Award, BookOpen, ChevronRight, Star, Play, Lock, Globe, Zap, Menu, X } from 'lucide-react';
import NCSALogo from "../../assets/pictures/Logo.png";
import cyberSecurityHero from "../../assets/pictures/Logo.png";
import img2 from "../../assets/pictures/cyber security111.jpg";
import img3 from "../../assets/pictures/cyber security333.jpeg";
import img4 from "../../assets/pictures/cybersecurity4444.png";
import img5 from "../../assets/pictures/student1.png";
import img6 from "../../assets/pictures/student2.jpg";
import img7 from "../../assets/pictures/student2.jpg";
import img8 from "../../assets/pictures/student3.png";

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [popularCourses, setPopularCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const navigate = useNavigate();

  // Simulated image paths
  const heroImages = [img2, img3, img4];
  const studentImages = [img5, img6, img8];

  const features = [
    {
      icon: <Shield className="w-8 h-8 text-blue-600" />,
      title: "Advanced Security Training",
      description: "Learn cutting-edge cybersecurity techniques from industry experts"
    },
    {
      icon: <Award className="w-8 h-8 text-blue-600" />,
      title: "Recognized Certificates",
      description: "Earn industry-recognized certifications that boost your career"
    },
    {
      icon: <Users className="w-8 h-8 text-blue-600" />,
      title: "Expert Community",
      description: "Connect with cybersecurity professionals and peers worldwide"
    },
    {
      icon: <BookOpen className="w-8 h-8 text-blue-600" />,
      title: "Comprehensive Courses",
      description: "50+ courses covering all aspects of cybersecurity"
    }
  ];

  const stats = [
    { number: "10K+", label: "Students Enrolled", icon: <Users className="w-6 h-6" /> },
    { number: "50+", label: "Expert Courses", icon: <BookOpen className="w-6 h-6" /> },
    { number: "95%", label: "Success Rate", icon: <Star className="w-6 h-6" /> },
    { number: "24/7", label: "Support", icon: <Shield className="w-6 h-6" /> }
  ];

  useEffect(() => {
    setIsVisible(true);
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroImages.length);
    }, 4000);

    // Fetch popular courses from backend
    const fetchPopularCourses = async () => {
      try {
        const response = await fetch('http://127.0.0.1:8000/trainingCandidate/popular-courses/');
        const data = await response.json();
        if (data.success) {
          setPopularCourses(data.data);
        }
      } catch (error) {
        console.error('Error fetching popular courses:', error);
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchPopularCourses();

    return () => clearInterval(interval);
  }, []);

  const handleNavigation = (path) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Modern Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50 backdrop-blur-md bg-opacity-95">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">NCSA</h1>
                <p className="text-sm text-gray-600">Cyber Security Authority</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8 items-center">
              <button onClick={() => handleNavigation("#courses")} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Courses</button>
              <button onClick={() => handleNavigation("#about")} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">About</button>
              <button onClick={() => handleNavigation("#contact")} className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact</button>
              <button 
                onClick={() => handleNavigation("/login")} 
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors shadow-md hover:shadow-lg"
              >
                Login
              </button>
            </nav>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden p-2 rounded-md text-gray-700 hover:text-blue-600 focus:outline-none"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden mt-4 pb-4 space-y-3">
              <button 
                onClick={() => handleNavigation("#courses")} 
                className="block w-full text-left px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600"
              >
                Courses
              </button>
              <button 
                onClick={() => handleNavigation("#about")} 
                className="block w-full text-left px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600"
              >
                About
              </button>
              <button 
                onClick={() => handleNavigation("#contact")} 
                className="block w-full text-left px-3 py-2 rounded-md text-gray-700 hover:bg-blue-50 hover:text-blue-600"
              >
                Contact
              </button>
              <button 
                onClick={() => handleNavigation("/login")} 
                className="block w-full text-left px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
              >
                Login
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50 py-20">
        <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Text Content */}
            <div className={`space-y-8 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
              <div className="inline-flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium">
                <Zap className="w-4 h-4" />
                <span>New: Advanced Threat Detection Course</span>
              </div>
              
              <h1 className="text-5xl lg:text-6xl font-bold text-gray-800 leading-tight">
                Master
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600"> Cyber Security</span>
                <br />
                Protect the Future
              </h1>
              
              <p className="text-xl text-gray-600 max-w-2xl leading-relaxed">
                Join thousands of professionals who've advanced their careers with our comprehensive cybersecurity training platform. Learn from industry experts and earn recognized certifications.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button 
                  onClick={() => handleNavigation("/login")}
                  className="group bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300 flex items-center justify-center space-x-2"
                >
                  <span>Start Learning Today</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              {/* Student Avatars */}
              <div className="flex items-center space-x-4 pt-8">
                <div className="flex -space-x-3">
                  {studentImages.map((img, index) => (
                    <img
                      key={index}
                      src={img}
                      alt={`Student ${index + 1}`}
                      className="w-12 h-12 rounded-full border-3 border-white shadow-lg"
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">Trusted by 10,000+ students</p>
                </div>
              </div>
            </div>

            {/* Image Carousel */}
            <div className="relative">
              <div className="relative w-full h-96 rounded-2xl overflow-hidden shadow-2xl">
                {heroImages.map((img, index) => (
                  <img
                    key={index}
                    src={img}
                    alt={`Cyber Security ${index + 1}`}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                      index === currentSlide ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                ))}
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              </div>
              
              {/* Floating Card */}
              <div className="absolute -bottom-6 -left-6 bg-white rounded-xl shadow-xl p-6 max-w-xs">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Lock className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">Secure Learning</p>
                    <p className="text-sm text-gray-600">End-to-end encrypted</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Courses Section */}
      <section id="courses" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Most Popular Courses
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join thousands of learners in our top-rated cybersecurity courses
            </p>
          </div>

          {loadingCourses ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {popularCourses.length > 0 ? (
                popularCourses.map((course, index) => (
                  <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
                    <div className="h-48 bg-gray-200 overflow-hidden">
                      {course.picture_data ? (
                        <img 
                          src={`data:image/jpeg;base64,${course.picture_data}`} 
                          alt={course.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-white" />
                        </div>
                      )}
                    </div>
                    <div className="p-6">
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{course.name}</h3>
                      <div className="flex items-center mb-4">
                        <div className="flex items-center mr-4">
                          <Users className="w-5 h-5 text-gray-500 mr-1" />
                          <span className="text-gray-600">{course.popularity_stats?.total_candidates || 0} students</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="w-5 h-5 text-yellow-400 fill-current mr-1" />
                          <span className="text-gray-600">
                            {course.popularity_stats?.completion_rate 
                              ? `${course.popularity_stats.completion_rate}% completion` 
                              : 'New course'}
                          </span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleNavigation(`/login?redirect=/course/${course.id}`)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors"
                      >
                        Enroll Now
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-3 text-center py-12">
                  <p className="text-gray-600 text-lg">No popular courses available at the moment</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                    {stat.icon}
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-gray-800 mb-2">{stat.number}</h3>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="about" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              We provide comprehensive cybersecurity education with industry-leading curriculum and expert instructors
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group bg-white p-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-200">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-100 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section id="contact" className="py-20 bg-gradient-to-r from-blue-600 to-indigo-600">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Start Your Cybersecurity Journey?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of professionals who have advanced their careers with our comprehensive training programs
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => handleNavigation("/signup")} 
              className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300"
            >
              Get Started Free
            </button>
            <button 
              onClick={() => handleNavigation("/login?redirect=/all_courses")} 
              className="bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white hover:text-blue-600 transition-all duration-300"
            >
              View All Courses
            </button>
          </div>
        </div>
      </section>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out;
        }
        
        .bg-grid-pattern {
          background-image: radial-gradient(circle, #e5e7eb 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </div>
  );
};

export default Hero;