const express = require("express");
const router = express.Router();
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

router.post("/resolve", async (req, res) => {
  const { description } = req.body;
  console.log("Resolving grievance:", description);

  if (!description) {
    return res.status(400).json({ error: "Description is required" });
  }

  try {
    const model = new ChatGoogleGenerativeAI({
      apiKey: process.env.GOOGLE_API_KEY,
      model: "gemini-2.5-flash", // Using flash for speed/testing
    });

    const response = await model.invoke([
      ["system", "As a grievance officer, suggest a resolution for the following consumer complaint in a single concise sentence (6-10 words)."],
      ["user", description]
    ]);

    console.log("Resolution generated:", response.content);
    res.json({ resolution: response.content });
  } catch (error) {
    console.error("AI Resolution Error:", error);
    res.status(500).json({ error: "Failed to generate resolution", details: error.message, stack: error.stack });
  }
});

module.exports = router;
