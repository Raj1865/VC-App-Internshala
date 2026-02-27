import express from "express";
import cors from "cors";
import dotenv from "dotenv";

// Load env variables from .env.local (project root)
dotenv.config({ path: ".env.local" });

const app = express();
const PORT = process.env.ENRICH_SERVER_PORT || 4000;

app.use(cors());
app.use(express.json());

app.post("/api/enrich", async (req, res) => {
  const { company } = req.body || {};

  if (!company?.name) {
    return res.status(400).json({ error: "Company data is required" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GROQ_API_KEY not configured on server" });
  }

  const prompt = `You are an AI research analyst at a venture capital firm. Analyze this startup:

- Name: ${company.name}
- Website: ${company.website}
- Description: ${company.description}
- Sector: ${company.sector}
- Stage: ${company.stage}
- HQ: ${company.hq || "Unknown"}

Return ONLY raw JSON, no markdown fences, no explanation:

{
  "summary": "1-2 sentence summary of what they do",
  "what_they_do": ["point 1", "point 2", "point 3", "point 4", "point 5"],
  "keywords": ["kw1", "kw2", "kw3", "kw4", "kw5", "kw6", "kw7"],
  "signals": [
    {"label": "Signal Name", "detail": "one sentence why this matters to a VC", "type": "positive"},
    {"label": "Signal Name", "detail": "one sentence why this matters to a VC", "type": "neutral"},
    {"label": "Signal Name", "detail": "one sentence why this matters to a VC", "type": "negative"}
  ],
  "thesis_fit": "2-3 sentences on fit with early-stage AI/B2B SaaS thesis",
  "sources": ["${company.website}", "${company.website}/about", "${company.website}/blog"],
  "fetched_at": "${new Date().toISOString()}"
}`;

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1200,
        temperature: 0.2,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: "AI service error", detail: err });
    }

    const data = await response.json();
    const rawText = data?.choices?.[0]?.message?.content || "";

    const cleaned = rawText
      .replace(/```json\s*/gi, "")
      .replace(/```/g, "")
      .trim();

    const enrichment = JSON.parse(cleaned);
    return res.status(200).json(enrichment);
  } catch (err) {
    console.error("Enrich error:", err);
    return res.status(500).json({ error: "Enrichment failed. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`Enrich server listening on http://localhost:${PORT}`);
});

