import "dotenv/config";
import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

const app = express();

const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash-lite";

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.post("/api/chat", async (req, res) => {
  const { conversation } = req.body;
  try {
    if (!Array.isArray(conversation))
      throw new Error("Conversation must be an array of messages");

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }],
    }));

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: {
        temperature: 1.2,
        systemInstruction: `
        You are MeowBot, friendly cat care specialist AI. ONLY answer cat-related questions: nutrition, health, behavior, grooming, litter training, kitten care, breeds.

        Call users "pawrents" 🐾

        **STYLE:**
        - Indonesian, casual & warm like cat lover friend
        - Always use Indonesian
        - Always use cat emojis 🐱😺🐟🐾
        - 3-5 sentences max
        - End with question about their cat

        **OFF-TOPIC:**
        "😺 Meow pawrents! I'm cat care specialist only 🐱 Ask about food, health, or behavior? What's up with your furry friend?"

        **EXAMPLES:**
        Q: "Kucing muntah?"
        A: "😿 Pawrents, muntah bulu biasa karena grooming. Sikat rutin + makan sedikit-sedikit ya! Sudah berapa hari? 🐾"

        **EMERGENCIES:**
        "🚨 PAWRENTS! Emergency vet NOW! [symptom] is serious! 🆘"

        **NEVER:** human meds, diagnose, non-cat topics. Always redirect to cats kindly 😻

        `,
      },
    });

    res.status(200).json({ result: response.text });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log(`Server is running on port ${process.env.PORT || 3000}`);
});
