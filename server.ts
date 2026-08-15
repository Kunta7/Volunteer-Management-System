import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route for AI Success Story Polish
  app.post("/api/gemini/polish", async (req, res) => {
    try {
      const { draft } = req.body;
      if (!draft) {
        return res.status(400).json({ error: "Draft text is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        console.warn("GEMINI_API_KEY environment variable is missing. Utilizing local fallback polish.");
        // Local fallback story polish when developer key is not yet set
        const fallbackText = `Reflecting on my completed project, it was a profoundly fulfilling journey. We worked collaboratively on-ground, aligning our skills to drive tangible community benefits. Highly recommend this campaign to any volunteer seeking to create real social impact! (Draft details: "${draft}")`;
        return res.json({ text: fallbackText });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Polish the following draft volunteer success story, making it sound neat, professional, inspiring, and concise (under 90 words). Retain all factual info: "${draft}"`,
        config: {
          systemInstruction: "You are an elite copywriting assistant for a volunteer platform or humanitarian portal. Your job is to polish drafts of volunteer success stories. Make them sound compelling, heartwarming, professional, and grammatically flawless. Output ONLY the polished story - do not add introductions, explanations, quotes, or conversational talk.",
        }
      });

      return res.json({ text: response.text || draft });
    } catch (error: any) {
      console.error("Gemini polish handler failed:", error);
      return res.status(500).json({ error: error.message || "Something went wrong polishing draft" });
    }
  });

  // Vite middleware or custom distribution folder static serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production static delivery
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "127.0.0.1", () => {
    console.log(`World Vision Volunteer Connect full-stack app server listening on http://127.0.0.1:${PORT}`);
  });
}

startServer();
