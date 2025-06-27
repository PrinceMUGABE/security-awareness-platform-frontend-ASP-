/* eslint-disable no-unused-vars */
import React, { useRef, useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import html2canvas from "html2canvas";
import { Download, Shield, Award, CheckCircle, XCircle, ArrowLeft } from "lucide-react";
import qr from "../../../assets/pictures/qr.png";
import logo from "../../../assets/pictures/Logo.png";
import flag from "../../../assets/pictures/Flag_of_Rwanda.png";
import signature from "../../../assets/pictures/signature.png";
import ncsaSeal from "../../../assets/pictures/rwanda.png"; // Add an NCSA seal image

const CommunityHealthWork_CertificateView = () => {
  const certificateRef = useRef();
  const { id } = useParams();
  const navigate = useNavigate();
  const [resultData, setResultData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const storedUserData = localStorage.getItem("userData");
  const accessToken = storedUserData ? JSON.parse(storedUserData).access_token : null;

  useEffect(() => {
    if (!accessToken) {
      alert("Unauthorized! Please log in again.");
      navigate("/login");
      return;
    }

    const fetchResultData = async () => {
      try {
        const res = await axios.get(`http://127.0.0.1:8000/result/${id}/`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        });

        if (res.data) {
          setResultData(res.data);
        } else {
          alert("No result found.");
        }
      } catch (err) {
        if (err.response && err.response.status === 401) {
          alert("Session expired. Please log in again.");
          navigate("/login");
        } else {
          console.error(err);
          alert("An error occurred while fetching the result.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchResultData();
  }, [accessToken, id, navigate]);

  const downloadCertificate = () => {
    html2canvas(certificateRef.current, {
      scale: 2, // Higher quality
      logging: false,
      useCORS: true
    }).then((canvas) => {
      const link = document.createElement("a");
      link.download = `NCSA_Certificate_${resultData?.candidate_first_name || "certificate"}.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gradient-to-b from-blue-900 to-blue-950">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const isSucceeded = resultData?.status === "succeed";

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-950 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        {isSucceeded ? (
          <>
            {/* Certificate Container */}
            <div 
              ref={certificateRef}
              className="relative bg-white w-full h-auto min-h-[700px] p-8 rounded-xl shadow-2xl border-8 border-blue-800"
              style={{
                backgroundImage: "linear-gradient(to bottom, rgba(255,255,255,0.95), rgba(240,248,255,0.95))",
                backgroundSize: "cover",
                fontFamily: "'Times New Roman', serif"
              }}
            >
              {/* Watermark Background */}
              <div className="absolute inset-0 opacity-10 z-0">
                <div className="grid grid-cols-3 gap-8 h-full w-full">
                  {[...Array(9)].map((_, i) => (
                    <Shield key={i} className="h-full w-full text-blue-200" />
                  ))}
                </div>
              </div>

              {/* Certificate Header */}
              <div className="relative z-10 flex justify-between items-start mb-8">
                <div className="flex items-center">
                  <img src={logo} alt="NCSA Logo" className="h-20 mr-4" />
                  <div className="text-left">
                    <h1 className="text-2xl font-bold text-blue-900">Republic of Rwanda</h1>
                    <h2 className="text-xl text-blue-800">National Cyber Security Authority</h2>
                  </div>
                </div>
                <img src={flag} alt="Rwanda Flag" className="h-16" />
              </div>

              {/* Certificate Title */}
              <div className="relative z-10 text-center my-8">
                <div className="inline-block border-t-2 border-b-2 border-blue-800 py-2 px-12">
                  <h1 className="text-4xl font-bold text-blue-900 uppercase tracking-wider">
                    Certificate of Achievement
                  </h1>
                </div>
                <p className="text-lg text-blue-700 mt-2">
                  This certificate is proudly awarded to
                </p>
              </div>

              {/* Recipient Name */}
              <div className="relative z-10 text-center my-10">
                <h2 className="text-5xl font-bold text-blue-900 mb-4">
                  {resultData.candidate?.learner?.first_name} {resultData.candidate?.learner?.last_name}
                </h2>
                <div className="w-1/2 mx-auto border-t-2 border-blue-300 my-4"></div>
              </div>

              {/* Certificate Body */}
              <div className="relative z-10 text-center px-12">
                <p className="text-xl text-gray-800 mb-6">
                  For successfully completing the <span className="font-bold">{resultData.exam?.training?.name}</span> training program
                  with a score of <span className="font-bold">{resultData.total_marks}%</span> and demonstrating exceptional
                  competence in the field of Cyber Security Awareness Platform (CSAP).
                </p>

                <div className="flex justify-center my-8">
                  <div className="bg-blue-100 p-4 rounded-lg inline-flex items-center">
                    <Award className="h-8 w-8 text-blue-700 mr-2" />
                    <span className="text-blue-800 font-medium">
                      Certificate ID: {resultData.id}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer Section */}
              <div className="relative z-10 mt-12 flex justify-between items-end">
                <div className="text-left w-1/3">
                  <img src={signature} alt="Signature" className="h-16 mb-2" />
                  <div className="border-t-2 border-blue-800 w-32 pt-2">
                    <p className="font-bold text-blue-900">David Kanamugire</p>
                    <p className="text-sm text-gray-700">Chief Executive Officer (CEO)</p>
                  </div>
                </div>

                <div className="text-center">
                  <img src={ncsaSeal} alt="NCSA Seal" className="h-24 mx-auto" />
                  <p className="text-xs text-gray-600 mt-2">
                    Authenticated by National Cyber Security Authority
                  </p>
                </div>

                <div className="text-right w-1/3">
                  <img src={qr} alt="QR Code" className="h-20 ml-auto" />
                  <p className="text-xs text-gray-600 mt-2">
                    Scan to verify authenticity
                  </p>
                </div>
              </div>

              {/* Decorative Elements */}
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <p className="text-xs text-gray-500">
                  © {new Date().getFullYear()} National Cyber Security Authority. All rights reserved.
                </p>
              </div>
            </div>

            {/* Download Button */}
            <div className="text-center mt-8">
              <button
                onClick={downloadCertificate}
                className="inline-flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg shadow-lg transition duration-300"
              >
                <Download className="h-5 w-5 mr-2" />
                Download Certificate
              </button>
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <XCircle className="h-16 w-16 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold text-red-700 mb-4">Certificate Not Available</h2>
            <p className="text-gray-700 mb-6">
              The certificate cannot be issued because the required passing score was not achieved.
            </p>
            <p className="text-gray-600">
              You scored {resultData?.total_marks}% but needed 80% to pass. Please retake the training to qualify for certification.
            </p>
            <button
              onClick={() => navigate(-1)}
              className="mt-6 inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition duration-200"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Results
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CommunityHealthWork_CertificateView;