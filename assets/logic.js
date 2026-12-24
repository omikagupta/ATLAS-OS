export const notes = [
  {
    id: "privacy",
    title: "Privacy boundary",
    body: "Local-first design keeps sensitive data and device tools within a trusted environment. This public demo never accesses your device files.",
  },
  {
    id: "routing",
    title: "Model routing",
    body: "A gateway can route requests by task type, latency, capability and budget. This demo uses illustrative profiles rather than external AI inference.",
  },
  {
    id: "retrieval",
    title: "Retrieval and context",
    body: "Retrieval selects relevant knowledge before a model responds. This demo uses keyword matching against sample notes, not vector embeddings or RAG inference.",
  },
  {
    id: "agents",
    title: "Bounded agent workflow",
    body: "An agent workflow decomposes a goal into planning, review and verification. In this demo, steps are simulated and no external tools are invoked.",
  },
];
export function searchNotes(query) {
  const words = String(query).toLowerCase().trim().split(/\s+/).filter(Boolean);
  return notes
    .map((n) => ({
      ...n,
      score: words.filter((w) =>
        (n.title + " " + n.body).toLowerCase().includes(w),
      ).length,
    }))
    .filter((n) => !words.length || n.score > 0)
    .sort((a, b) => b.score - a.score);
}
export function answerPrompt(prompt) {
  const q = String(prompt).trim();
  if (!q) return "Enter a technical question to explore the simulation.";
  const found = searchNotes(q);
  if (found.length)
    return (
      "Sample response: " + found[0].body + " Source: " + found[0].title + "."
    );
  return "Sample response: No matching knowledge note. Try asking about privacy, routing, retrieval or agents.";
}
export function createPlan(goal) {
  const goals = {
    "Review a project": [
      "Identify its goals and scope",
      "List components and review boundaries",
      "Record observations against requirements",
      "Summarize findings and next steps",
    ],
    "Explore technical documentation": [
      "Identify the documentation topic",
      "Collect relevant sections",
      "Organize key concepts",
      "Summarize what remains unclear",
    ],
    "Plan a learning session": [
      "Define the learning goal",
      "Choose a short practice activity",
      "Review understanding with questions",
      "Record next steps",
    ],
  };
  return goals[goal] || [];
}
export const profiles = {
  quick:
    "Designed for straightforward queries where short response time matters.",
  reasoning:
    "Designed for complex questions where careful analysis is more important than speed.",
  local:
    "Designed for privacy-sensitive workflows using a trusted local model. No local model is connected in this demo.",
};
export function parseTasks(raw) {
  try {
    const a = JSON.parse(raw);
    return Array.isArray(a)
      ? a
          .filter(
            (x) =>
              x &&
              typeof x.id === "string" &&
              typeof x.name === "string" &&
              typeof x.done === "boolean",
          )
          .slice(0, 100)
      : [];
  } catch {
    return [];
  }
}
