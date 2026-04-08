const express = require("express");
const router = express.Router();
const { spawn } = require("child_process");
const path = require("path");

router.post("/classify", async (req, res) => {
  const { description } = req.body;

  if (!description) {
    return res.status(400).json({ error: "Description is required" });
  }

  const pythonScript = path.join(__dirname, "../../ml/classify.py");
  const pythonProcess = spawn("python", [pythonScript, description]);

  let result = "";
  let error = "";

  pythonProcess.stdout.on("data", (data) => {
    result += data.toString();
  });

  pythonProcess.stderr.on("data", (data) => {
    error += data.toString();
  });

  pythonProcess.on("close", (code) => {
    if (code !== 0) {
      console.error("Python Process Error Code:", code, "Error:", error);
      return res.status(500).json({ error: "Classification failed", details: error });
    }

    try {
      const parsedResult = JSON.parse(result);
      if (parsedResult.error) {
        return res.status(500).json({ error: parsedResult.error });
      }
      res.json(parsedResult);
    } catch (e) {
      console.error("JSON Parse Error:", e, "Result:", result);
      res.status(500).json({ error: "Failed to parse classification result" });
    }
  });
});

module.exports = router;
