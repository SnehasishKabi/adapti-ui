import React, { useMemo } from "react";
import ReactFlow, { Background, Controls } from "reactflow";
import "reactflow/dist/style.css";

/**
 * ConceptFlow — interactive map for a list of topics.
 * props:
 *  - title (string)
 *  - topics (string[])
 *  - onSelectTopic(topic: string): void
 */
export default function ConceptFlow({ title = "Subject", topics = [], onSelectTopic }) {
  const { nodes, edges } = useMemo(() => {
    const radius = 260;
    const center = { x: 0, y: 0 };
    const n = [
      {
        id: "center",
        position: center,
        data: { label: title },
        style: {
          background: "#2563eb",
          color: "#fff",
          padding: 10,
          borderRadius: 12,
          fontWeight: 700,
        },
      },
    ];
    const e = [];

    topics.slice(0, 14).forEach((t, i, arr) => {
      const a = (2 * Math.PI * i) / Math.max(arr.length, 1);
      const pos = { x: radius * Math.cos(a), y: radius * Math.sin(a) };
      const id = "n" + i;
      n.push({
        id,
        position: pos,
        data: { label: t },
        style: {
          background: "#0f172a",
          color: "#cbd5e1",
          border: "1px solid rgba(59,130,246,.5)",
          padding: 8,
          borderRadius: 12,
          maxWidth: 200,
        },
      });
      e.push({ id: "c" + i, source: "center", target: id, animated: true });
      if (i < arr.length - 1) e.push({ id: "s" + i, source: id, target: "n" + (i + 1) });
    });

    return { nodes: n, edges: e };
  }, [title, topics]);

  const onNodeClick = (_, node) => {
    if (node.id.startsWith("n") && onSelectTopic) {
      const idx = Number(node.id.replace("n", ""));
      onSelectTopic(topics[idx]);
    }
  };

  return (
    <div style={{ width: "100%", height: 440 }} className="rounded-xl border border-gray-700 overflow-hidden">
      <ReactFlow nodes={nodes} edges={edges} fitView onNodeClick={onNodeClick}>
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
}
