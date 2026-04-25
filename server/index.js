import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Validate API key on startup
if (!process.env.GROQ_API_KEY) {
  console.error("❌ Error: Missing GROQ_API_KEY in environment variables");
  console.error("Please create a .env file with GROQ_API_KEY=your_key_here");
  process.exit(1);
}

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// Analyze speech endpoint
app.post("/analyze", async (req, res) => {
  try {
    const { text } = req.body;

    // Validate input
    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return res.status(400).json({
        error: "Invalid input. Please provide a non-empty text string.",
      });
    }

    const trimmedText = text.trim();

    // Call Groq API
    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: `You are an English communication coach. Analyze the user's spoken sentence and provide structured feedback. Return ONLY valid JSON in this exact format (no extra text):
{
  "original": "the exact sentence provided",
  "corrected": "corrected version of the sentence",
  "grammar_feedback": "brief feedback on grammar",
  "vocabulary_suggestions": "vocabulary improvement suggestions",
  "fluency_feedback": "feedback on how naturally it flows",
  "clarity_feedback": "feedback on clarity and articulation",
  "pronunciation_notes": "notes on pronunciation if applicable",
  "positives": "what the speaker did well",
  "score": 7
}

IMPORTANT RULES:
* "score" MUST be a number between 1-10 (not a string, not "7/10", just the number like 7)
* Score 8-10: Excellent English, minor issues only
* Score 6-7: Good English with some room for improvement  
* Score 4-5: Fair English with multiple areas to work on
* Score 1-3: Beginner level, needs significant improvement
* Keep all feedback simple and beginner-friendly
* Be constructive and encouraging
* Do not include any text outside the JSON object`,
          },
          {
            role: "user",
            content: `Please analyze this sentence: "${trimmedText}"`,
          },
        ],
        temperature: 0.7,
        max_tokens: 500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      const status = response.status;

      if (status === 401) {
        console.error("API authentication failed");
        return res.status(401).json({
          error: "API authentication failed. Check your Groq API key.",
        });
      }

      if (status === 429) {
        console.error("Rate limit exceeded");
        return res.status(429).json({
          error: "Rate limit exceeded. Please wait a moment and try again.",
        });
      }

      console.error("Groq API error:", errorData);
      throw new Error(errorData.error?.message || "Groq API request failed");
    }

    const apiResponse = await response.json();
    const content = apiResponse.choices[0].message.content;

    // Parse JSON response
    let feedback;
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error("No JSON found in response");
      }
      feedback = JSON.parse(jsonMatch[0]);
    } catch (parseError) {
      console.error("Failed to parse Groq response:", content);
      return res.status(500).json({
        error: "Failed to parse AI response. Please try again.",
        details: parseError.message,
      });
    }

    // Validate feedback structure
    const requiredFields = [
      "original",
      "corrected",
      "grammar_feedback",
      "vocabulary_suggestions",
      "fluency_feedback",
      "clarity_feedback",
      "pronunciation_notes",
      "positives",
      "score",
    ];

    const missingFields = requiredFields.filter((field) => !(field in feedback));
    if (missingFields.length > 0) {
      console.error("Missing fields in feedback:", missingFields);
      return res.status(500).json({
        error: "Incomplete feedback from AI. Please try again.",
      });
    }

    // Validate and convert score to number
    let scoreValue = feedback.score;
    if (typeof scoreValue === "string") {
      // Extract number from string like "7" or "7/10"
      const scoreMatch = scoreValue.match(/\d+/);
      if (scoreMatch) {
        scoreValue = parseInt(scoreMatch[0], 10);
      } else {
        scoreValue = 5; // Default score if parsing fails
      }
    }

    // Ensure score is a number between 1-10
    scoreValue = Math.max(1, Math.min(10, Math.round(Number(scoreValue))));
    feedback.score = scoreValue;

    console.log("✅ Analysis complete - Score:", feedback.score);

    res.json(feedback);
  } catch (error) {
    console.error("Error analyzing text:", error);

    if (error.status === 401) {
      return res.status(401).json({
        error: "API authentication failed. Check your Groq API key.",
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        error: "Rate limit exceeded. Please wait a moment and try again.",
      });
    }

    res.status(500).json({
      error: "An error occurred while analyzing your text. Please try again.",
      details: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
    details: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
