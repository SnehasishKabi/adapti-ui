import React, { useEffect, useState } from "react";
import mermaid from "mermaid";

export default function MermaidBlock({ code = "", theme = "dark", className = "" }) {
  const [svg, setSvg] = useState("");

  useEffect(() => {
    mermaid.initialize({ startOnLoad: false, theme });
  }, [theme]);

  useEffect(() => {
    let cancelled = false;
    async function render() {
      if (!code) { setSvg(""); return; }
      try {
        const { svg } = await mermaid.render("mmd-" + Math.random().toString(36).slice(2), code);
        if (!cancelled) setSvg(svg);
      } catch (e) {
        console.error("Mermaid render error:", e);
        if (!cancelled) {
          setSvg(`<pre style="color:#f88;white-space:pre-wrap;">Mermaid error:\n${String(e)}</pre>`);
        }
      }
    }
    render();
    return () => { cancelled = true; };
  }, [code]);

  return (
    <div
      className={`overflow-auto ${className}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
