import { useEffect, useRef, useState } from "react";
import Vapi from "@vapi-ai/web";

export default function VerbalTutor() {
  const vapi = useRef(null);
  const [running, setRunning] = useState(false);
  const [transcript, setTranscript] = useState([]);

  useEffect(() => {
    // Initialize Vapi with your PUBLIC key
    vapi.current = new Vapi("cbf53523-6b85-4da0-a07a-e4169b9ad101");

    // Event listeners
    vapi.current.on("call-start", () => setRunning(true));
    vapi.current.on("call-end", () => setRunning(false));

    vapi.current.on("message", (msg) => {
      setTranscript((t) => [...t, msg]);
    });

    vapi.current.on("error", (e) => {
      console.error("Vapi error:", e);
    });

    return () => {
      vapi.current?.stop();
    };
  }, []);

  const start = async () => {
    try {
      // ✅ Start using Assistant ID (no transient assistant needed)
      await vapi.current.start("blHbv24MWmeRgasZH58o");
    } catch (e) {
      console.error("Detailed Vapi error:", JSON.stringify(e, null, 2));
    }
  };

  const stop = async () => {
    await vapi.current?.stop();
  };

  return (
    <div>
      <h1>Verbal Tutor</h1>
      <button onClick={start} disabled={running}>
        Start
      </button>
      <button onClick={stop} disabled={!running}>
        Stop
      </button>

      <div>
        {transcript.map((m, i) => (
          <div key={i}>
            <strong>{m.message?.role}:</strong> {m.message?.content}
          </div>
        ))}
      </div>
    </div>
  );
}
