import React from "react";
import MermaidBlock from "./MermaidBlock";

/** Heuristics to suggest a relevant Mermaid diagram from subject/topic. */
export function suggestMermaidFor(subject = "", topic = "") {
  const s = subject.toLowerCase();
  const t = topic.toLowerCase();

  // Operating Systems
  if (s.includes("operating") || s.includes("os")) {
    if (t.includes("scheduling")) {
      return `gantt
title CPU Scheduling (FCFS)
dateFormat  X
axisFormat  %L
section Processes
P1 :0, 5
P2 :5, 3
P3 :8, 2`;
    }
    if (t.includes("producer") || t.includes("consumer") || t.includes("synchron")) {
      return `sequenceDiagram
actor Producer
participant Buffer
actor Consumer
Producer->>Buffer: produce(item)
Note right of Buffer: if full -> wait
Buffer-->>Consumer: consume(item)
Note right of Buffer: if empty -> wait`;
    }
    if (t.includes("paging") || t.includes("virtual memory") || t.includes("memory")) {
      return `flowchart TD
A[Process] --> B{Page in RAM?}
B -- Yes --> C[Access]
B -- No --> D[Page Fault]
D --> E[Find Victim Page]
E --> F[Load from Disk]
F --> C`;
    }
  }

  // Networks
  if (s.includes("network")) {
    if (t.includes("http") || t.includes("request")) {
      return `sequenceDiagram
participant Client
participant DNS
participant Server
Client->>DNS: Query example.com
DNS-->>Client: IP
Client->>Server: TCP SYN
Server-->>Client: SYN-ACK
Client->>Server: ACK
Client->>Server: HTTP GET /`;
    }
    if (t.includes("osi") || t.includes("tcp") || t.includes("layers")) {
      return `flowchart TB
App[Application] --> Trans[Transport]
Trans --> Net[Network]
Net --> Data[Data Link]
Data --> Phys[Physical]`;
    }
  }

  // Data Structures / Algorithms / Java
  if (s.includes("data structure") || s.includes("algorithm") || s.includes("java")) {
    if (t.includes("bfs") || t.includes("graph")) {
      return `flowchart TD
A[Start] --> B[Enqueue source]
B --> C{Queue empty?}
C -- No --> D[Dequeue v]
D --> E[Visit v]
E --> F[Enqueue unvisited neighbors]
F --> C
C -- Yes --> G[Done]`;
    }
    if (t.includes("sorting") || t.includes("sort")) {
      return `flowchart TD
A[Unsorted Array] --> B[Choose pivot]
B --> C[Partition]
C --> D{Left size > 1?}
D -- Yes --> B
D -- No --> E{Right size > 1?}
E -- Yes --> B
E -- No --> F[Sorted]`;
    }
    if (t.includes("oop") || t.includes("inherit") || t.includes("class")) {
      return `classDiagram
class Animal {
  +name: String
  +speak(): void
}
class Dog {
  +speak(): void
}
class Cat {
  +speak(): void
}
Animal <|-- Dog
Animal <|-- Cat`;
    }
  }

  // generic fallback
  return `flowchart TD
A[${subject}] --> B[${topic}]
B --> C[Key Idea 1]
B --> D[Key Idea 2]
B --> E[Key Idea 3]`;
}

export default function ProcessVisualizer({ subject, topic, title = "Suggested Visualization" }) {
  const code = suggestMermaidFor(subject, topic);
  return (
    <div className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-4">
      <div className="text-sm text-gray-300 mb-2">{title}</div>
      <MermaidBlock code={code} />
    </div>
  );
}
