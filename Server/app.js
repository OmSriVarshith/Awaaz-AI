require("dotenv").config();
const express = require("express");
const cors = require("cors");
const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors());

// PostgreSQL Connection handled by Prisma
const prisma = require("./db");

prisma.$connect()
  .then(() => console.log("✅ Connected to PostgreSQL via Prisma"))
  .catch((err) => {
    console.error("❌ Couldn't connect to PostgreSQL:", err.message);
  });


// Import Routes
const complaintRoutes = require("./Routes/complaint");
const aiRoutes = require("./Routes/ai");
const classificationRoutes = require("./Routes/classification");
const authRoutes = require("./Routes/auth");

// Use Routes with a base path
app.use("/api/complaints", complaintRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/classify", classificationRoutes);
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => res.json({ status: "ok", message: "AwaazAI Backend is running" }));

const port = process.env.PORT || 8000;
app.listen(port, () => console.log(`🚀 Server running on port ${port}`));

// Triggering nodemon restart
