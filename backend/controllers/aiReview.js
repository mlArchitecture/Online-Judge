import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';

dotenv.config();

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const aiReviewController = async (req, res) => {
  const { code, language, description } = req.body;
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
You are an expert competitive programmer and code reviewer.

Description: ${description}
Language: ${language}

Code:
\`\`\`${language}
${code}
\`\`\`

Provide a detailed review with the following sections:

1. **Time Complexity** - Big O analysis with explanation
2. **Space Complexity** - Big O analysis with explanation
3. **Code Quality** - Readability, naming, structure
4. **Bugs & Issues** - Any logical or runtime errors
5. **Optimizations** - Better algorithms or data structures if applicable
6. **Edge Cases** - Cases the code might miss
7. **Overall Score** - X/10 with one line summary

Be concise, technical, and helpful. Format using markdown.
      `,
    });

    const review = response.text;
    res.json({ review });

  } catch (error) {
    console.error("AI Review error:", error.message);
    res.status(500).json({ error: error.message });
  }
};

export default aiReviewController;