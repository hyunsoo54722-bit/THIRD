import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Increase body limit to support base64 camera image uploads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini API client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint for image analysis
app.post("/api/analyze", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "No image data received" });
    }

    // Verify format and extract base64 data
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ error: "Invalid image data format. Must be a base64 Data URL." });
    }

    const mimeType = matches[1];
    const base64Data = matches[2];

    const imagePart = {
      inlineData: {
        mimeType,
        data: base64Data,
      },
    };

    const promptText = `
You are an expert children's emotion counselor and play specialist who is warm, friendly, and observant.
Analyze the provided photo of the user's face and hand gestures. Focus on:
1. Facial Expressions: Eyebrows, eyes (including winks, closed/opened, squinting, blinking), lips (smiling, laughing, pouting, puckered, neutral), cheeks (puffed, blushing, dimpled).
2. Poses & Hand gestures: V-sign (브이), flower-cup pose (꽃받침 - putting hands or fists under the chin like a blooming flower), hand-heart (손하트), thumbs up (엄지척), waving, high-five hand, etc.

Provide a loving, encouraging, and highly detailed Korean analysis.

The JSON response must contain exactly:
- "analysisText": This MUST start with the exact prefix "우리 친구, " (and the space after it) and explain what facial expression and gesture they are making. It must be written in a warm, caring, conversational tone in Korean (exactly 2 to 3 sentences in total). The final sentence must end with a sweet, checking question (like "...이 맞나요?", "...하고 있는 게 맞나요?").
  Example: "우리 친구, 두 손을 활짝 펴서 얼굴 옆에 꽃받침을 만들고 한쪽 눈을 윙크하며 세상에서 가장 눈부신 웃음을 짓고 있네요! 가슴속 가득 피어난 행복한 감정이 카메라 너머로 고스란히 전해지는데, 제 말이 맞나요?"
- "emotionEmoji": A single cute emoji that matches the general feeling or expression (e.g. "🥰", "😜", "😊", "🥺", "😎", "🥳").
- "detectedExpression": A short summary label in Korean for the UI dashboard (e.g. "깜찍한 윙크와 꽃받침 포즈", "활기찬 브이와 커다란 웃음").

Be extremely detailed in observing the small facial hints like eyelids, lip corners, finger alignments, and tilt of the head.
`;

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        imagePart,
        { text: promptText },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysisText: {
              type: Type.STRING,
              description: "Warm and encouraging child emotion analysis in Korean, 2-3 sentences, starting with '우리 친구, ' and ending with a friendly questioning check."
            },
            emotionEmoji: {
              type: Type.STRING,
              description: "A single representative emoji matching the emotion of the child."
            },
            detectedExpression: {
              type: Type.STRING,
              description: "A brief Korean summary title of the captured expression/pose."
            }
          },
          required: ["analysisText", "emotionEmoji", "detectedExpression"]
        }
      }
    });

    if (!response.text) {
      throw new Error("Received empty response from the AI model.");
    }

    const result = JSON.parse(response.text.trim());
    return res.json(result);

  } catch (error: any) {
    console.error("Analysis Error:", error);
    return res.status(500).json({
      error: error?.message || "마음 분석 중 알 수 없는 오류가 발생했습니다. 나중에 다시 시도해주세요."
    });
  }
});

// Configure Vite integration or static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // In development mode, use Vite's dev middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server middleware loaded.");
  } else {
    // In production mode, serve built static files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production build from dist directory.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] 마음 사진기 running on http://localhost:${PORT}`);
  });
}

startServer();
