import { useState } from "react";
import ConceptFlow from "./ConceptFlow";

import VisualizeModal from "./VisualizeModel.jsx";
import ProcessVisualizer, { suggestMermaidFor } from "./ProcessVisualizer.jsx";
import { buildDiagramPrompt, extractMermaid } from "./visualPrompts";
// import { getLLM } from "../utils/LLMProvider"; // optional if you use Gemini

export default function VisualDemo() {
  const subject = "Operating Systems";
  const topics = [
    "CPU Scheduling",
    "Processes & Threads",
    "Virtual Memory",
    "File Systems",
    "Synchronization",
  ];

  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [title, setTitle] = useState("");

  const visualize = async (topic) => {
    const fallback = suggestMermaidFor(subject, topic);

    // OPTIONAL: connect to your LLM (Gemini, etc.)
    // const llm = await getLLM();
    // const prompt = buildDiagramPrompt(subject, topic, fallback);
    // const output = await llm.generate(prompt);
    // const m = extractMermaid(output) || fallback;

    const m = fallback; // fallback works offline
    setTitle(`Visualization — ${topic}`);
    setCode(m);
    setOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 space-y-8">
      <h1 className="text-3xl font-bold mb-2">
        🧩 Visual Learning — {subject}
      </h1>
      <p className="text-gray-400 mb-6">
        Explore interactive diagrams and concept maps for better understanding.
      </p>

      {/* Concept Map */}
      <ConceptFlow title={subject} topics={topics} onSelectTopic={visualize} />

      {/* Example lesson + instant visualization */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-gray-800/60 border border-gray-700 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-blue-300">
            CPU Scheduling
          </h2>
          <p className="text-gray-300 mt-2">
            CPU scheduling decides which process runs next. Click visualize to
            see how FCFS scheduling works.
          </p>
          <button
            onClick={() => visualize("CPU Scheduling")}
            className="mt-4 px-4 py-2 bg-blue-700 rounded hover:bg-blue-600 transition"
          >
            🗺️ Visualize
          </button>
        </div>

        {/* Auto-generated domain visual */}
        <ProcessVisualizer subject={subject} topic="CPU Scheduling" />
      </div>

      {/* Modal for diagram */}
      <VisualizeModal
        open={open}
        onClose={() => setOpen(false)}
        title={title}
        mermaidCode={code}
      />
    </div>
  );
}
