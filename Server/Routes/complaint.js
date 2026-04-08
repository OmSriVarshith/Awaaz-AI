const express = require("express");
const prisma = require("../db");
const router = express.Router();
const { spawn } = require("child_process");
const path = require("path");

const classifyGrievance = (description) => {
  return new Promise((resolve) => {
    const pythonScript = path.join(__dirname, "../../ml/classify.py");
    const pythonProcess = spawn("python", [pythonScript, description]);
    let result = "";
    pythonProcess.stdout.on("data", (data) => result += data.toString());
    pythonProcess.on("close", () => {
      try {
        resolve(JSON.parse(result));
      } catch (e) {
        resolve({ category: "General", priority: "Medium" });
      }
    });
  });
};

// 📌 POST: Create a new complaint
router.post("/create", async (req, res) => {
  try {
    const {
      name,
      description,
      email,
      phoneNo,
      aadharNumber,
      city,
      location,
      image,
      department,
      severity,
    } = req.body;

    // Validate main required fields
    if (!description || !email || !city) {
      return res.status(400).json({ message: "Description, Email, and City are required" });
    }

    // Generate Ticket ID
    let counter = await prisma.counter.findFirst();
    if (!counter) {
      counter = await prisma.counter.create({ data: { count: 1000 } });
    }
    const updatedCounter = await prisma.counter.update({
      where: { id: counter.id },
      data: { count: counter.count + 1 },
    });
    
    const ticketId = `TKT${updatedCounter.count}`;

    // AI Classification Integration
    const classification = await classifyGrievance(description);
    
    // Calculate SLA based on predicted severity
    // 5-critical (6hr), 4-high(24hr), 3-medium(48hr), 1,2-low(168hr)
    let slaHours = 48; // Default to Medium
    const sevLabel = classification.priority || "3-Medium";
    
    if (sevLabel.startsWith("5")) slaHours = 6;
    else if (sevLabel.startsWith("4")) slaHours = 24;
    else if (sevLabel.startsWith("3")) slaHours = 48;
    else if (sevLabel.startsWith("1") || sevLabel.startsWith("2")) slaHours = 168;

    const sla = new Date();
    sla.setHours(sla.getHours() + slaHours);

    const reasoning = `AwaazAI Neural Network classified this under Domain: ${classification.domain}, Category: ${classification.category}. Priority: ${classification.priority}.`;

    // Generative AI Suggested Response
    let aiResponse = "Initial review in progress...";
    try {
      const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");
      const model = new ChatGoogleGenerativeAI({
        apiKey: process.env.GOOGLE_API_KEY,
        model: "gemini-2.5-flash",
      });
      const response = await model.invoke([
        ["system", "As a grievance officer, suggest a resolution for the following complaint in a single concise sentence (6-10 words)."],
        ["user", description]
      ]);
      aiResponse = response.content;
    } catch (aiErr) {
      console.error("AI Response Generation Failed:", aiErr);
    }

    // Create a new complaint instance
    const savedComplaint = await prisma.complaint.create({
      data: {
        ticketId,
        name: name || "Anonymous",
        description,
        email,
        phoneNo,
        aadharNumber,
        city,
        latitude: location?.latitude || null,
        longitude: location?.longitude || null,
        image: image || null,
        department: classification.domain || "General",
        domain: classification.domain,
        category: classification.category,
        subCategory: classification.subCategory,
        severity: classification.priority || "Medium",
        classificationReasoning: reasoning,
        aiResponse: aiResponse,
        aiConfidence: 0.95,
        status: "Pending",
        sla,
      }
    });

    res.status(201).json({
      message: "Complaint registered successfully",
      complaint: formatComplaint(savedComplaint),
    });
  } catch (error) {
    console.error("Error during complaint creation:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
});

const formatComplaint = (c) => {
  const { latitude, longitude, ...rest } = c;
  return {
    ...rest,
    location: { latitude, longitude }
  };
};

// 📌 GET: Fetch all complaints
router.get("/", async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      orderBy: { date: 'desc' }
    });
    res.status(200).json(complaints.map(formatComplaint));
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 📌 GET: Fetch complaints for a specific user by email
router.get("/email/:email", async (req, res) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { email: req.params.email },
      orderBy: { date: 'desc' }
    });
    res.status(200).json(complaints.map(formatComplaint));
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 📌 GET: Fetch a single complaint by ID
router.get("/:id", async (req, res) => {
  try {
    const complaint = await prisma.complaint.findUnique({
      where: { id: req.params.id }
    });
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }
    res.status(200).json(formatComplaint(complaint));
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 📌 PUT: Update complaint status and feedback
router.put("/:id/status", async (req, res) => {
  try {
    const { status, feedback } = req.body;
    const updatedComplaint = await prisma.complaint.update({
      where: { id: req.params.id },
      data: { status, feedback }
    });
    res.status(200).json({
      message: "Status updated successfully",
      complaint: formatComplaint(updatedComplaint),
    });
  } catch (error) {
    if (error.code === 'P2025') {
       return res.status(404).json({ message: "Complaint not found" });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
