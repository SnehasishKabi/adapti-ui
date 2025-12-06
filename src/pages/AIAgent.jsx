import React, { useState, useEffect, useRef } from "react";
import Vapi from "./Vapi";

function AIAgent() {
  const [messages, setMessages] = useState([]);
  const conversationRef = useRef(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (conversationRef.current) {
      conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-gray-100 p-6">
      {/* Top Navigation */}
      <div className="mb-6 flex justify-between items-center">
        <a
          href="/dashboard"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors shadow-md"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Return to Dashboard
        </a>

        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
          AdaptiLearn AI Tutor
        </h1>
      </div>

      {/* AI Assistant Hero Section */}
      <div className="mb-10 text-center">
        <div className="mb-4">
          <div className="w-24 h-24 mx-auto bg-indigo-600 rounded-full flex items-center justify-center shadow-xl">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-14 w-14 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6l4 2m6 4a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>
        <h2 className="text-2xl font-bold mb-3">
          Your Personalized Learning Companion
        </h2>
        <p className="max-w-2xl mx-auto text-gray-300">
          The AdaptiLearn AI Tutor is here to guide you through subjects, answer
          your questions, and provide personalized learning support. Click the
          chat button in the bottom-right corner to begin your study journey.
        </p>
      </div>

      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-gray-800 bg-opacity-60 p-5 rounded-xl shadow-lg border border-gray-700">
          <h3 className="font-bold text-lg mb-2 text-indigo-400">
            Secure Admin Access
          </h3>
          <p className="text-gray-300">
            Admins can manage courses, assignments, and reports with strict
            verification for sensitive actions.
          </p>
        </div>
        <div className="bg-gray-800 bg-opacity-60 p-5 rounded-xl shadow-lg border border-gray-700">
          <h3 className="font-bold text-lg mb-2 text-indigo-400">
            Built for Learning
          </h3>
          <p className="text-gray-300">
            Designed specifically for AdaptiLearn to help students study, track
            progress, and complete assignments efficiently.
          </p>
        </div>
        <div className="bg-gray-800 bg-opacity-60 p-5 rounded-xl shadow-lg border border-gray-700">
          <h3 className="font-bold text-lg mb-2 text-indigo-400">
            24/7 AI Tutoring
          </h3>
          <p className="text-gray-300">
            Get round-the-clock assistance for subjects, quizzes, and
            assignments — whenever you need help.
          </p>
        </div>
      </div>

      {/* Chat Integration */}
      <Vapi
        onNewMessage={(msg) => {
          setMessages((prevMessages) => [...prevMessages, msg]);
        }}
      />
    </div>
  );
}

export default AIAgent;
