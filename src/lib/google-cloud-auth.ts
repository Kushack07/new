export const getVertexApiKey = (): string => {
  if (process.env.NODE_ENV === "production" && !process.env.VERTEX_API_KEY) {
    console.warn("⚠️ Missing Vertex AI API key at build — skipping check");
    return "DUMMY_KEY";
  }
  return process.env.VERTEX_API_KEY || "DUMMY_KEY";
};
