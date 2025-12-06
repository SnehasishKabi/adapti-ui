import React, { useMemo, useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { BookOpen, ChevronRight, Sparkles, CheckCircle, RotateCcw, LayoutList, Code, Lightbulb, Brain } from "lucide-react";

function SequentialLearning() {
  const [subjectInput, setSubjectInput] = useState("");
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState([]);
  const [step, setStep] = useState(0);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [building, setBuilding] = useState(false);

  const genAI = useMemo(
    () =>
      new GoogleGenerativeAI(
        import.meta.env.VITE_GEMINI_API_KEY || "AIzaSyCV0e32wD13rEuln96mwMTfK344fYvKOEM"
      ),
    []
  );
  const model = useMemo(
    () => genAI.getGenerativeModel({ model: "gemini-2.5-flash" }),
    [genAI]
  );

  const PRESETS = {
    java: [
      "Java Basics & Syntax",
      "Variables and Data Types",
      "Control Flow (if/else, switch)",
      "Loops (for, while, do-while)",
      "Arrays",
      "Strings & StringBuilder",
      "Methods & Parameter Passing",
      "Object-Oriented Programming (Classes, Objects)",
      "Encapsulation & Access Modifiers",
      "Inheritance & Polymorphism",
      "Interfaces & Abstract Classes",
      "Collections Framework",
      "Generics",
      "Exception Handling",
      "File I/O & Serialization",
    ],
    "operating systems": [
      "What is an Operating System? Roles & Structure",
      "Processes & Threads",
      "CPU Scheduling Algorithms",
      "Inter-Process Communication",
      "Synchronization & Concurrency (Mutexes, Semaphores, Monitors)",
      "Deadlocks (Prevention, Avoidance, Detection)",
      "Memory Management (Paging, Segmentation)",
      "Virtual Memory & Page Replacement",
      "File Systems (Inodes, Allocation, Journaling)",
      "I/O & Device Management",
      "Security & Protection",
      "Case Studies (Linux/UNIX, Windows)",
    ],
    "cse basics": [
      "Introduction to Computing & CSE",
      "Data Representation & Number Systems",
      "Data Structures Basics",
      "Algorithms & Complexity",
      "Operating Systems",
      "Databases",
      "Computer Networks",
      "Software Engineering Basics",
    ],
    "data structures": [
      "Arrays & Linked Lists",
      "Stacks & Queues",
      "Hashing & Hash Tables",
      "Trees (BST)",
      "Heaps & Priority Queues",
      "Balanced Trees (AVL/Red-Black, overview)",
      "Graphs (repr & traversal)",
      "Sorting & Searching (Overview)",
    ],
    algorithms: [
      "Complexity (Big-O)",
      "Sorting Fundamentals",
      "Divide & Conquer",
      "Greedy Algorithms",
      "Dynamic Programming",
      "Graph Algorithms (BFS/DFS)",
      "Shortest Paths (Dijkstra, Bellman-Ford)",
      "MST (Kruskal, Prim)",
    ],
  };

  const buildSyllabus = async () => {
    const raw = subjectInput.trim();
    if (!raw) return;

    setBuilding(true);
    setMessages([]);
    setStep(0);

    const key = raw.toLowerCase();
    const preset = PRESETS[key];

    if (preset) {
      setSubject(raw);
      setTopics(preset);
      setBuilding(false);
      return;
    }

    try {
      const syllabusPrompt = `
Create a compact, **sequential** syllabus for learning "${raw}" from scratch.
Return JSON with an array "topics" of 8–12 short, concrete lesson titles, ordered from beginner to advanced.
ONLY return JSON. Example:
{"topics":["Topic A","Topic B","Topic C"]}
`;
      const res = await model.generateContent(syllabusPrompt);
      const txt = (await res.response).text().trim();

      let parsed = null;
      try {
        parsed = JSON.parse(txt);
      } catch {
        const match = txt.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
      }

      const out = (parsed && Array.isArray(parsed.topics) ? parsed.topics : []).filter(Boolean);
      if (out.length >= 5) {
        setSubject(raw);
        setTopics(out);
      } else {
        setSubject(raw);
        setTopics([
          `${raw}: Fundamentals`,
          `${raw}: Core Concepts`,
          `${raw}: Practical Examples`,
          `${raw}: Intermediate Concepts`,
          `${raw}: Capstone/Project`,
        ]);
      }
    } catch (e) {
      console.error("Syllabus generation failed:", e);
      setSubject(raw);
      setTopics([
        `${raw}: Fundamentals`,
        `${raw}: Core Concepts`,
        `${raw}: Practical Examples`,
        `${raw}: Intermediate Concepts`,
        `${raw}: Capstone/Project`,
      ]);
    } finally {
      setBuilding(false);
    }
  };

  const handleNext = async () => {
    if (loading || step >= topics.length) return;
    setLoading(true);

    const currentTopic = topics[step];
    try {
      const prompt = `You are a friendly and professional Computer Science tutor helping students learn step by step.
When you explain the topic "${currentTopic}" (step ${step + 1} of ${topics.length} in "${subject}"), format your response like a beautifully written README or technical tutorial.

Your response should follow this structure:

# 📘 ${currentTopic}
*A one-line summary of what this concept means and why it matters.*

---

## 🧠 Concept Overview
Explain the core idea in a clear and engaging way, using bullet points or short paragraphs.
Highlight key terms with **bold text** or *italics* for emphasis.

---

## 🌍 Real-World Example
Give a simple but vivid real-world analogy, example, or scenario that helps students visualize the concept.

---

## 💻 Code or Technical Example (if applicable)
If the topic involves programming (like Java, OS, or algorithms), include a short, readable **code block** with inline comments.
Use proper markdown code fences with language specification.

---

## ❓ Quick Check
Ask 1-2 simple questions for the learner to think about or answer to check their understanding.

Keep it concise, engaging, and well-formatted with proper markdown.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      setMessages((prev) => [...prev, { role: "ai", text, topic: currentTopic }]);
      setStep((prev) => prev + 1);
    } catch (err) {
      console.error("Error generating content:", err);
    } finally {
      setLoading(false);
    }
  };

  const resetAll = () => {
    setSubjectInput("");
    setSubject("");
    setTopics([]);
    setMessages([]);
    setStep(0);
    setLoading(false);
    setBuilding(false);
  };

  const formatMessage = (text) => {
    let formatted = text
      // Code blocks with syntax highlighting background
      .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-gray-950 border border-gray-700 rounded-lg p-4 my-4 overflow-x-auto"><code class="text-sm text-green-300 font-mono">$2</code></pre>')
      // Headers
      .replace(/^# (.*?)$/gm, '<h1 class="text-3xl font-bold mb-3 mt-6 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">$1</h1>')
      .replace(/^## (.*?)$/gm, '<h2 class="text-2xl font-semibold mb-3 mt-5 text-blue-300 flex items-center gap-2"><span class="w-1.5 h-6 bg-gradient-to-b from-blue-400 to-purple-500 rounded-full"></span>$1</h2>')
      .replace(/^### (.*?)$/gm, '<h3 class="text-xl font-semibold mb-2 mt-4 text-purple-300">$1</h3>')
      // Horizontal rule
      .replace(/^---$/gm, '<hr class="border-gray-700 my-4">')
      // Bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-blue-300">$1</strong>')
      // Italic text
      .replace(/\*(.*?)\*/g, '<em class="italic text-purple-300">$1</em>')
      // Unordered lists
      .replace(/^\* (.+)$/gm, '<li class="ml-6 mb-2 flex items-start gap-2"><span class="text-blue-400 mt-1">•</span><span>$1</span></li>')
      // Ordered lists
      .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-6 mb-2 flex items-start gap-2"><span class="text-purple-400 font-semibold">$1.</span><span>$2</span></li>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code class="bg-gray-800 text-green-300 px-2 py-1 rounded text-sm font-mono">$1</code>')
      // Paragraphs
      .replace(/\n\n/g, '</p><p class="mb-4 leading-relaxed">')
      .replace(/\n/g, "<br/>");

    if (!formatted.includes("<p")) {
      formatted = '<p class="mb-4 leading-relaxed">' + formatted + "</p>";
    }

    formatted = formatted.replace(/(<li.*?<\/li>)/g, '<ul class="mb-4 space-y-1">$1</ul>');

    return formatted;
  };

  const progressPct = topics.length ? (step / topics.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 text-white">
      {/* Animated background particles */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header */}
      <div className="border-b border-gray-800/50 bg-gray-900/30 backdrop-blur-xl sticky top-0 z-10 shadow-2xl">
        <div className="max-w-5xl mx-auto px-6 py-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl shadow-lg">
              <BookOpen className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Sequential Learning
              </h1>
              <p className="text-sm text-gray-400">Master any subject, one topic at a time</p>
            </div>
          </div>

          {/* Progress */}
          {topics.length > 0 && (
            <div className="mt-4">
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Learning Progress
                </span>
                <span className="font-semibold text-blue-300">
                  {step}/{topics.length} topics
                </span>
              </div>
              <div className="w-full bg-gray-800/50 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all duration-700 ease-out shadow-lg"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main */}
      <div className="max-w-5xl mx-auto px-6 py-8 relative z-10">
        {/* Subject input & build */}
        <div className="mb-8 bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-sm text-gray-400 font-medium flex items-center gap-2 mb-2">
                <Brain className="w-4 h-4" />
                Choose Your Subject
              </label>
              <input
                className="w-full px-4 py-3 rounded-xl bg-gray-900/60 border border-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-white placeholder-gray-500"
                placeholder='Try "Java", "Operating Systems", "Data Structures"...'
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") buildSyllabus();
                }}
                disabled={building || loading}
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={buildSyllabus}
                disabled={building || loading || !subjectInput.trim()}
                className="px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center gap-2"
              >
                <Sparkles className="w-5 h-5" />
                {building ? "Building..." : "Build Syllabus"}
              </button>
              <button
                onClick={resetAll}
                className="px-5 py-3 rounded-xl font-semibold bg-gray-700/50 hover:bg-gray-600/50 transition-all transform hover:scale-105 active:scale-95 border border-gray-600/30"
                title="Reset"
                disabled={building || loading}
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active subject & topic count */}
          {subject && (
            <div className="mt-4 pt-4 border-t border-gray-700/30 text-sm text-gray-300 flex items-center gap-2">
              <LayoutList className="w-4 h-4 text-blue-400" />
              <span>
                Learning path for{" "}
                <span className="text-blue-300 font-bold">{subject}</span> with {topics.length} sequential topics
              </span>
            </div>
          )}
        </div>

        {/* Topic tracker */}
        {topics.length > 0 && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-300 mb-4 flex items-center gap-2">
              <Code className="w-5 h-5 text-purple-400" />
              Learning Path
            </h3>
            <div className="flex flex-wrap gap-3">
              {topics.map((topic, index) => (
                <div
                  key={index}
                  className={`relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 transform ${
                    index < step
                      ? "bg-gradient-to-r from-green-900/40 to-emerald-900/40 border border-green-600/40 text-green-300 shadow-lg scale-95"
                      : index === step
                      ? "bg-gradient-to-r from-blue-900/40 to-purple-900/40 border-2 border-blue-500/60 text-blue-200 shadow-xl scale-105 animate-pulse"
                      : "bg-gray-800/40 border border-gray-700/40 text-gray-400 hover:border-gray-600/60 hover:scale-105"
                  }`}
                >
                  {index < step && <CheckCircle className="w-4 h-4 flex-shrink-0" />}
                  {index === step && <Sparkles className="w-4 h-4 flex-shrink-0 animate-spin" style={{animationDuration: '3s'}} />}
                  <span className="truncate max-w-[220px]">{topic}</span>
                  {index < step && (
                    <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 to-emerald-400/10 rounded-xl animate-pulse"></div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-8 min-h-[65vh] max-h-[65vh] overflow-y-auto mb-8 custom-scrollbar shadow-2xl">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center max-w-md">
                <div className="mb-6 relative">
                  <BookOpen className="w-20 h-20 mx-auto opacity-20" />
                  <Sparkles className="w-8 h-8 absolute top-0 right-1/3 text-blue-400 animate-pulse" />
                  <Lightbulb className="w-8 h-8 absolute bottom-0 left-1/3 text-purple-400 animate-pulse" style={{animationDelay: '0.5s'}} />
                </div>
                <h3 className="text-xl font-semibold text-gray-300 mb-2">Ready to Start Learning?</h3>
                <p className="text-gray-400">
                  Enter a subject above and click <strong className="text-blue-400">Build Syllabus</strong> to begin your learning journey.
                </p>
              </div>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className="mb-8 last:mb-0 animate-fadeIn">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 rounded-full">
                    <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                    <h3 className="text-lg font-bold text-blue-300">{msg.topic}</h3>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-slate-800/40 to-gray-800/40 border border-gray-700/20 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
                  <div
                    className="prose prose-invert max-w-none text-gray-200 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                  />
                </div>
              </div>
            ))
          )}

          {(loading || building) && (
            <div className="mt-6 flex items-center gap-4 p-5 bg-gradient-to-r from-blue-900/30 to-purple-900/30 border border-blue-600/40 rounded-2xl shadow-lg animate-fadeIn">
              <div className="flex space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full animate-bounce shadow-lg"></div>
                <div className="w-3 h-3 bg-purple-400 rounded-full animate-bounce shadow-lg" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-3 h-3 bg-pink-400 rounded-full animate-bounce shadow-lg" style={{ animationDelay: "0.2s" }}></div>
              </div>
              <span className="text-blue-200 font-medium">{building ? "🔨 Building your syllabus..." : "🧠 Learning next topic..."}</span>
            </div>
          )}
        </div>

        {/* Action button */}
        <div className="flex justify-center">
          <button
            onClick={handleNext}
            disabled={loading || building || step >= topics.length || topics.length === 0}
            className={`group flex items-center gap-3 px-10 py-5 rounded-2xl font-bold text-lg transition-all transform shadow-2xl ${
              step >= topics.length && topics.length > 0
                ? "bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white hover:scale-105"
                : "bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 hover:from-blue-500 hover:via-purple-500 hover:to-pink-500 text-white hover:scale-105"
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 hover:shadow-blue-500/50 active:scale-95`}
          >
            {topics.length === 0 ? (
              <>
                <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                Build a syllabus first
              </>
            ) : step >= topics.length ? (
              <>
                <CheckCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Journey Complete! 🎉
              </>
            ) : step === 0 ? (
              <>
                <Sparkles className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                Start Learning
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </>
            ) : (
              <>
                Next Topic
                <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Custom styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { 
          background: rgba(30, 41, 59, 0.4); 
          border-radius: 10px; 
        }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: linear-gradient(to bottom, rgba(59, 130, 246, 0.6), rgba(147, 51, 234, 0.6)); 
          border-radius: 10px;
          border: 2px solid rgba(30, 41, 59, 0.4);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { 
          background: linear-gradient(to bottom, rgba(59, 130, 246, 0.8), rgba(147, 51, 234, 0.8)); 
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
        
        pre code {
          display: block;
          white-space: pre-wrap;
          word-wrap: break-word;
        }
      `}</style>
    </div>
  );
}

export default SequentialLearning;