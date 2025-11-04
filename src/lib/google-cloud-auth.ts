export const getVertexApiKey = (): string => {
  const key = process.env.GOOGLE_AI_API_KEY || process.env.VERTEX_AI_API_KEY;
  if (process.env.NODE_ENV === "production" && !key) {
    console.warn("⚠️ Missing Google/Vertex AI API key at build — using dummy key");
    return "DUMMY_KEY";
  }
  return key || "DUMMY_KEY";
};
