import React, { useMemo, useRef, useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  Globe,
  BookOpen,
  Sparkles,
  CheckCircle,
  ChevronRight,
  LayoutList,
  RotateCcw,
  Settings2,
  Volume2,
  Mic,
  StopCircle,
  Map as MapIcon,
} from "lucide-react";

// OPTIONAL: import DOMPurify if you want to sanitize HTML
// import DOMPurify from "dompurify";

function GlobalLearning() {
  // -------- state (global + verbal) --------
  const [subjectInput, setSubjectInput] = useState("");
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState([]);
  const [overview, setOverview] = useState(""); // big-picture README summary
  const [messages, setMessages] = useState([]); // {topic, text}
  const [step, setStep] = useState(0);

  const [building, setBuilding] = useState(false);
  const [loading, setLoading] = useState(false);

  const [verbalMode, setVerbalMode] = useState(false);
  const [voiceRate, setVoiceRate] = useState(1);
  const [voicePitch, setVoicePitch] = useState(1);
  const [listening, setListening] = useState(false);
  const [studentAnswer, setStudentAnswer] = useState("");

  // model selector (fallback safe)
  const [modelName, setModelName] = useState("gemini-pro");
  const modelOptions = [
    { code: "gemini-pro", label: "Gemini Pro (stable)" },
    { code: "gemini-1.5-flash", label: "Gemini 1.5 Flash (if available)" },
    { code: "gemini-2.5-pro", label: "Gemini 2.5 Pro (if enabled)" },
  ];

  // -------- model init --------
  const genAI = useMemo(
    () => new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || ""),
    []
  );
  const model = useMemo(
    () => genAI.getGenerativeModel({ model: modelName }),
    [genAI, modelName]
  );

  // -------- presets (quick coverage) --------
  const PRESETS = {
    java: [
      "Java Overview & Ecosystem",
      "Syntax & Types",
      "Control Flow",
      "Loops",
      "Arrays & Collections",
      "Strings",
      "OOP (Classes, Objects, Encapsulation)",
      "Inheritance & Polymorphism",
      "Interfaces & Abstraction",
      "Generics",
      "Exceptions",
      "File I/O",
    ],
    "operating systems": [
      "Roles & Architecture",
      "Processes & Threads",
      "CPU Scheduling",
      "Synchronization",
      "Deadlocks",
      "Memory Management",
      "Virtual Memory",
      "File Systems",
      "I/O & Devices",
      "Security",
      "Case Studies",
    ],
    "data structures": [
      "Arrays & Linked Lists",
      "Stacks & Queues",
      "Hash Tables",
      "Trees & BST",
      "Heaps & Priority Queues",
      "Balanced Trees (overview)",
      "Graphs (repr & traversal)",
      "Sorting & Searching (overview)",
    ],
  };

  // -------- build syllabus + big-picture overview --------
  const buildSyllabus = async () => {
    const raw = subjectInput.trim();
    if (!raw) return;

    setBuilding(true);
    setMessages([]);
    setOverview("");
    setTopics([]);
    setSubject(raw);
    setStep(0);
    setStudentAnswer("");

    const preset = PRESETS[raw.toLowerCase()];

    try {
      let plannedTopics = preset || [];

      if (!preset) {
        const syllabusPrompt = `
Create a compact, **sequential** syllabus for learning "${raw}" from scratch.
Return JSON ONLY as: {"topics":["A","B","C","..."]} with 8–12 concise, concrete topics.`;
        const r = await model.generateContent(syllabusPrompt);
        const txt = (await r.response).text().trim();

        let parsed = null;
        try {
          parsed = JSON.parse(txt);
        } catch {
          const match = txt.match(/\{[\s\S]*\}/);
          if (match) parsed = JSON.parse(match[0]);
        }
        plannedTopics =
          (parsed && Array.isArray(parsed.topics) ? parsed.topics : []).filter(Boolean);
      }

      if (!plannedTopics || plannedTopics.length < 5) {
        plannedTopics = [
          `${raw}: Fundamentals`,
          `${raw}: Core Ideas`,
          `${raw}: Real-World Use`,
          `${raw}: Intermediate Concepts`,
          `${raw}: Capstone`,
        ];
      }

      setTopics(plannedTopics);

      // Big-picture README overview (FSLSM: Global + Verbal)
      const overviewPrompt = `
You are a friendly CS tutor. Give a global, **big-picture overview** of "${raw}" as a README-style note.

Use this structure:

# 🌎 ${raw} — The Big Picture
*A 1–2 sentence motivation of why ${raw} matters.*

## 🗺️ What You'll Learn (Concept Map Summary)
Explain in 4–6 bullets how the main ideas connect at a high level (avoid details).

## ⚙️ Core Ideas in Plain Language
- Bullet list of 5–7 core ideas with **bold** key terms.

## 🌍 Real-World Impact
Give 2–3 short, concrete examples of ${raw} in daily life or industry.

## 🔗 How Topics Connect
Write 3 bullets that explicitly state relationships (e.g., “A enables B because …”).

## 🧠 Study Strategy (for Global Learners)
One short paragraph on how to approach ${raw} holistically (see big picture first, then details).

## 🏁 TL;DR
2–3 sentence recap.

Keep it concise, clear, and visually appealing with Markdown and emojis.`;
      const o = await model.generateContent(overviewPrompt);
      const overviewText = (await o.response).text();
      setOverview(overviewText);

      // auto-speak overview if enabled
      if (verbalMode) speak(overviewText);
    } catch (e) {
      console.error("Build syllabus/overview failed:", e);
    } finally {
      setBuilding(false);
    }
  };

  // -------- teach next topic (README style) --------
  const handleNext = async () => {
    if (loading || step >= topics.length) return;
    setLoading(true);
    const currentTopic = topics[step];

    const prettyPrompt = `
You are a professional tutor. Teach "${currentTopic}" (subject: "${subject}") in a **README-style** format:

# 📘 ${currentTopic}
*A one-line “why it matters”.*

## 🧠 Concept Overview
(Short, clear, with **bold** key terms.)

## 🌍 Real-World Example
(Relatable analogy or scenario.)

## 💻 Code/Technical Example (if applicable)
(Place minimal, readable code in triple backticks.)

## 🔗 Connect to the Big Picture
(Explain how this topic relates to 2 other topics in the syllabus.)

## 📝 Mini Quiz
Ask ONE short reflective question the learner can answer aloud.

## 🏁 Summary
(2–3 sentence recap.)

Use Markdown + emojis. Be concise and encouraging.`;

    try {
      const r = await model.generateContent(prettyPrompt);
      const text = (await r.response).text();
      setMessages((prev) => [...prev, { topic: currentTopic, text }]);
      setStep((s) => s + 1);
      if (verbalMode) speak(text);
    } catch (e) {
      console.error("Lesson generation error:", e);
    } finally {
      setLoading(false);
    }
  };

  // -------- answer check (verbal feedback) --------
  const checkAnswer = async () => {
    if (!studentAnswer) return;
    const last = messages[messages.length - 1];
    const t = last?.topic || subject;

    const prompt = `You're an encouraging tutor.
Student's answer: "${studentAnswer}"
Topic: "${t}"
Give brief feedback in 2 sentences: correctness and one tiny improvement.`;
    try {
      const r = await model.generateContent(prompt);
      const feedback = (await r.response).text();
      setMessages((p) => [...p, { topic: t, text: `**Feedback**\n\n${feedback}` }]);
      if (verbalMode) speak(feedback);
    } catch (e) {
      console.error("Check answer failed:", e);
    }
  };

  // -------- TTS / STT --------
  const speak = (rawText) => {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(stripMarkdown(rawText).slice(0, 8000));
      utter.lang = "en-US";
      utter.rate = voiceRate;
      utter.pitch = voicePitch;
      window.speechSynthesis.speak(utter);
    } catch (e) {
      console.error("TTS error:", e);
    }
  };
  const stopSpeaking = () => {
    try {
      window.speechSynthesis && window.speechSynthesis.cancel();
    } catch {}
  };

  const recRef = useRef(null);
  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Speech Recognition not supported in this browser.");
      return;
    }
    const rec = new SR();
    recRef.current = rec;
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.continuous = false;

    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript;
      setStudentAnswer(transcript);
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);

    setListening(true);
    rec.start();
  };
  const stopListening = () => {
    try {
      recRef.current && recRef.current.stop();
      setListening(false);
    } catch {}
  };

  // -------- helpers --------
  const stripMarkdown = (s) =>
    s
      .replace(/```[\s\S]*?```/g, "")
      .replace(/[*_#>`~-]/g, "")
      .replace(/\[(.*?)\]\((.*?)\)/g, "$1");

  const formatMessage = (text) => {
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-blue-300">$1</strong>')
      .replace(/^\* (.+)$/gm, '<li class="ml-4 mb-1">• $1</li>')
      .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 mb-1">$1. $2</li>')
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, "<br/>");
    if (!formatted.includes("<p")) formatted = '<p class="mb-4">' + formatted + "</p>";
    formatted = formatted.replace(/(<li.*?<\/li>)/g, '<ul class="mb-4">$1</ul>');
    // formatted = DOMPurify.sanitize(formatted);
    return formatted;
  };

  const resetAll = () => {
    setSubjectInput("");
    setSubject("");
    setTopics([]);
    setOverview("");
    setMessages([]);
    setStep(0);
    setStudentAnswer("");
    setBuilding(false);
    setLoading(false);
    stopSpeaking();
    stopListening();
  };

  const progressPct = topics.length ? (step / topics.length) * 100 : 0;

  // -------- simple concept map (radial) --------
  const ConceptMap = ({ title, nodes }) => {
    const W = 720, H = 420, cx = W / 2, cy = H / 2;
    const R = Math.min(W, H) / 2 - 60;
    const angle = (i) => (2 * Math.PI * i) / Math.max(nodes.length, 1);

    return (
      <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4">
        <div className="flex items-center gap-2 mb-2 text-gray-300">
          <MapIcon className="w-4 h-4" />
          <span className="text-sm">Concept Map</span>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[420px]">
          {/* center node */}
          <circle cx={cx} cy={cy} r="40" fill="rgb(37,99,235)" opacity="0.85" />
          <text x={cx} y={cy} textAnchor="middle" dy="5" fontSize="12" fill="white">
            {title.length > 20 ? title.slice(0, 20) + "…" : title}
          </text>
          {/* spokes */}
          {nodes.map((n, i) => {
            const x = cx + R * Math.cos(angle(i) - Math.PI / 2);
            const y = cy + R * Math.sin(angle(i) - Math.PI / 2);
            return (
              <g key={i}>
                {/* line from center */}
                <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(148,163,184,0.6)" />
                {/* node */}
                <circle cx={x} cy={y} r="28" fill="rgb(17,24,39)" stroke="rgba(59,130,246,0.5)" />
                <text x={x} y={y} textAnchor="middle" dy="4" fontSize="10" fill="rgb(203,213,225)">
                  {String(n).length > 18 ? String(n).slice(0, 18) + "…" : String(n)}
                </text>
              </g>
            );
          })}
          {/* adjacent edges (show sequence relationships lightly) */}
          {nodes.map((_, i) => {
            if (i === nodes.length - 1) return null;
            const x1 = cx + R * Math.cos(angle(i) - Math.PI / 2);
            const y1 = cy + R * Math.sin(angle(i) - Math.PI / 2);
            const x2 = cx + R * Math.cos(angle(i + 1) - Math.PI / 2);
            const y2 = cy + R * Math.sin(angle(i + 1) - Math.PI / 2);
            return <line key={`edge-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(59,130,246,0.3)" />;
          })}
        </svg>
      </div>
    );
  };

  // -------- UI --------
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white">
      {/* header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <Globe className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Global Learning — Big Picture + Voice
            </h1>
          </div>

          {/* controls */}
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* progress */}
            <div>
              <div className="flex justify-between text-sm text-gray-400 mb-2">
                <span>Progress</span>
                <span>{step}/{topics.length || 0} topics</span>
              </div>
              <div className="w-full bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* model + verbal */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2">
                <Settings2 className="w-4 h-4 text-gray-300" />
                <select
                  className="bg-transparent outline-none text-sm"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  disabled={loading || building}
                >
                  {modelOptions.map((m) => (
                    <option key={m.code} value={m.code}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 bg-gray-800/60 border border-gray-700/50 rounded-lg px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  checked={verbalMode}
                  onChange={(e) => setVerbalMode(e.target.checked)}
                />
                Verbal Mode 🎧
              </label>
            </div>

            {/* voice settings */}
            <div className="flex items-center gap-3">
              <div className="text-xs text-gray-400">Rate</div>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.1"
                value={voiceRate}
                onChange={(e) => setVoiceRate(parseFloat(e.target.value))}
              />
              <div className="text-xs text-gray-400">Pitch</div>
              <input
                type="range"
                min="0.7"
                max="1.4"
                step="0.1"
                value={voicePitch}
                onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
              />
              <button
                onClick={stopSpeaking}
                className="ml-auto px-3 py-2 rounded bg-gray-800 border border-gray-700 hover:bg-gray-700 text-sm flex items-center gap-2"
                title="Stop speech"
              >
                <StopCircle className="w-4 h-4" /> Stop
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* main */}
      <div className="max-w-5xl mx-auto px-6 py-6">
        {/* subject + build */}
        <div className="mb-6 bg-gray-800/50 border border-gray-700/50 rounded-xl p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <label className="text-sm text-gray-400">Subject</label>
              <input
                className="w-full mt-1 px-3 py-2 rounded-lg bg-gray-900/60 border border-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder='e.g., "Java", "Operating Systems", "Data Structures"...'
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && buildSyllabus()}
                disabled={building || loading}
              />
            </div>
            <button
              onClick={buildSyllabus}
              disabled={building || loading || !subjectInput.trim()}
              className="px-5 py-3 rounded-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 disabled:opacity-50"
            >
              {building ? "Building..." : "Build Big Picture"}
            </button>
            <button
              onClick={resetAll}
              className="px-5 py-3 rounded-lg font-semibold bg-gray-700 hover:bg-gray-600 transition"
              title="Reset"
              disabled={building || loading}
            >
              <RotateCcw className="w-5 h-5 inline-block mr-1" />
              Reset
            </button>
          </div>

          {/* active subject & topic count */}
          {subject && (
            <div className="mt-3 text-sm text-gray-300 flex items-center gap-2">
              <LayoutList className="w-4 h-4" />
              <span>
                Plan for <span className="text-blue-300 font-semibold">{subject}</span> — {topics.length} topics
              </span>
            </div>
          )}
        </div>

        {/* big-picture overview */}
        {overview ? (
          <div className="mb-6 bg-gray-800/50 border border-gray-700/50 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-300" />
                <h2 className="text-lg font-semibold text-blue-300">Big Picture Overview</h2>
              </div>
              {verbalMode && (
                <button
                  onClick={() => speak(overview)}
                  className="px-3 py-2 rounded bg-blue-700 hover:bg-blue-600 text-sm flex items-center gap-2"
                >
                  <Volume2 className="w-4 h-4" /> Listen
                </button>
              )}
            </div>
            <div
              className="prose prose-invert max-w-none text-gray-200 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: formatMessage(overview) }}
            />
          </div>
        ) : (
          <div className="mb-6 text-gray-400 bg-gray-800/30 border border-gray-700/30 rounded-xl p-5">
            <Globe className="w-5 h-5 inline-block mr-2 text-blue-300" />
            Type a subject and click <b>Build Big Picture</b> to generate a global overview, concept map, and topics.
          </div>
        )}

        {/* concept map */}
        {topics.length > 0 && <ConceptMap title={subject || "Subject"} nodes={topics.slice(0, 12)} />}

        {/* topic tracker */}
        {topics.length > 0 && (
          <div className="my-6">
            <div className="flex flex-wrap gap-2">
              {topics.map((topic, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                    index < step
                      ? "bg-green-900/30 border border-green-700/50 text-green-300"
                      : index === step
                      ? "bg-blue-900/30 border border-blue-700/50 text-blue-300"
                      : "bg-gray-800/50 border border-gray-700/50 text-gray-400"
                  }`}
                >
                  {index < step && <CheckCircle className="w-4 h-4" />}
                  {index === step && <Sparkles className="w-4 h-4" />}
                  <span className="truncate max-w-[240px]">{topic}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* messages (lessons) */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6 h-[56vh] overflow-y-auto mb-6 custom-scrollbar">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <Globe className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>
                  Build the big picture, then click <b>Start Learning</b>. Lessons appear here in a README-style format.
                </p>
                <p className="mt-1">Toggle <b>Verbal Mode</b> 🎧 to listen and speak your answers.</p>
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div key={i} className="mb-6 last:mb-0">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 bg-blue-400 rounded-full" />
                  <h3 className="text-lg font-semibold text-blue-300">{m.topic}</h3>
                  {verbalMode && (
                    <button
                      onClick={() => speak(m.text)}
                      className="ml-2 px-2 py-1 rounded bg-blue-700 hover:bg-blue-600 text-xs flex items-center gap-1"
                      title="Listen to this explanation"
                    >
                      <Volume2 className="w-3 h-3" /> Listen
                    </button>
                  )}
                </div>
                <div className="bg-gradient-to-r from-slate-800/50 to-gray-800/50 border border-gray-700/30 rounded-lg p-5">
                  <div
                    className="prose prose-invert max-w-none text-gray-200 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: formatMessage(m.text) }}
                  />
                </div>
              </div>
            ))
          )}

          {(loading || building) && (
            <div className="mt-4 flex items-center gap-3 p-4 bg-blue-900/20 border border-blue-700/30 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></div>
              </div>
              <span className="text-blue-300">
                {building ? "Building big picture..." : "Generating lesson..."}
              </span>
            </div>
          )}
        </div>

        {/* verbal answer area */}
        <div className="mb-6 bg-gray-800/50 border border-gray-700/50 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-3 text-sm text-gray-300">
            <Mic className="w-4 h-4" />
            <span>Answer the mini-quiz verbally or by typing:</span>
          </div>
          <div className="flex flex-col md:flex-row gap-3">
            <input
              className="flex-1 px-3 py-2 rounded-lg bg-gray-900/60 border border-gray-700/60 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Type your short answer here..."
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              disabled={loading || building}
            />
            <div className="flex gap-2">
              <button
                onClick={checkAnswer}
                disabled={!studentAnswer.trim() || loading || building}
                className="px-4 py-2 rounded-lg bg-green-600 hover:bg-green-500 font-semibold"
              >
                Check Answer
              </button>
              <button
                onClick={listening ? stopListening : startListening}
                className={`px-4 py-2 rounded-lg font-semibold flex items-center gap-2 ${
                  listening ? "bg-red-600 hover:bg-red-500" : "bg-blue-700 hover:bg-blue-600"
                }`}
              >
                {listening ? (
                  <>
                    <StopCircle className="w-4 h-4" /> Stop Listening
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" /> Speak Answer
                  </>
                )}
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs text-gray-400">
            Voice input uses the browser’s Speech Recognition (best in Chrome/Edge). Text-to-speech uses the browser’s Speech Synthesis.
          </p>
        </div>

        {/* action button */}
        <div className="flex justify-center">
          <button
            onClick={handleNext}
            disabled={loading || building || topics.length === 0 || step >= topics.length}
            className={`flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all transform ${
              step >= topics.length && topics.length > 0
                ? "bg-green-600 hover:bg-green-500 text-white"
                : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white hover:scale-105"
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl`}
          >
            {topics.length === 0 ? (
              <>
                <Sparkles className="w-5 h-5" />
                Build Big Picture First
              </>
            ) : step >= topics.length ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Journey Complete! 🎉
              </>
            ) : step === 0 ? (
              <>
                <Sparkles className="w-5 h-5" />
                Start Learning
              </>
            ) : (
              <>
                Next Topic
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* custom scrollbar */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(55, 65, 81, 0.3); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(59, 130, 246, 0.5); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(59, 130, 246, 0.7); }
      `}</style>
    </div>
  );
}

export default GlobalLearning;
