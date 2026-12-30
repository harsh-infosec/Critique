
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { buildPrompt } from "./promptBuilder.js";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from your .env file");
}

const ai = new GoogleGenAI({ apiKey });

const STYLE_INSTRUCTIONS = {
  savage: "Be savage, sharp, and hilarious. Roast real weaknesses, but do not use hate speech.",
  friendly: "Be playful, warm, and funny. Tease gently without being cruel.",
  professional: "Act like a strict technical reviewer. Give candid, specific feedback with witty remarks.",
  recruiter: "Use hiring-manager energy. Comment on portfolio quality, project presentation, and signals a recruiter might notice.",
  honest: "Be direct, balanced, and honest. Include both genuine strengths and areas needing improvement."
};

async function roast(githubData, style = "savage") {
  try {
    const selectedStyle = STYLE_INSTRUCTIONS[style] 
      ? style 
      : "savage";

    const prompt = `
${buildPrompt(githubData)}

ROAST STYLE:
${STYLE_INSTRUCTIONS[selectedStyle]}

IMPORTANT:
Return ONLY valid JSON. Do not use markdown fences or add text outside JSON.

Use exactly this structure:
{
  "headline": "A crisp, funny, mocking headline for the profile page",
  "roast": [
    "Roast line one",
    "Roast line two",
    "Roast line three",
    "Roast line four"
  ],
  "verdict": "A short final verdict",
  "scores": {
    "profile": 0,
    "portfolio": 0,
    "popularity": 0,
    "consistency": 0
  },
  "strengths": [
    "A genuine strength based on the supplied data"
  ],
  "improvements": [
    "A practical improvement based on the supplied data"
  ]
}

Rules:
- Scores must be integers from 0 to 100.
- Include 3 to 5 roast lines.
- Include 2 to 4 strengths and 2 to 4 improvements.
- Base all observations on the supplied GitHub data.
- Never invent projects, statistics, or achievements.
- Keep the selected roast style consistent.
`;

    const response = await ai.interactions.create({
      model: "gemini-3.6-flash",
      input: prompt,
    });

    const output = response.output_text;

    if (!output) {
      throw new Error("Gemini returned an empty response");
    }

    const cleanedOutput = output
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();

    const result = JSON.parse(cleanedOutput);

    if (
      !result.headline ||
      !Array.isArray(result.roast) ||
      !result.scores
    ) {
      throw new Error("Gemini returned an incomplete roast");
    }

    return result;

  } catch (error) {
    console.error("Gemini Error:", error);
    throw error;
  }
}

export { roast };
