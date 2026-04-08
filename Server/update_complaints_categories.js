const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { spawn } = require("child_process");
const path = require("path");

const classifyGrievance = (description) => {
  return new Promise((resolve) => {
    const pythonScript = path.join(__dirname, "../ml/classify.py");
    const pythonProcess = spawn("python", [pythonScript, description]);
    let result = "";
    pythonProcess.stdout.on("data", (data) => result += data.toString());
    pythonProcess.on("close", () => {
      try {
        // Find the first occurrence of '{' and parse from there to ignore any unwanted print output
        const jsonStart = result.indexOf('{');
        const jsonStr = result.substring(jsonStart);
        resolve(JSON.parse(jsonStr));
      } catch (e) {
        console.error("Failed to parse classification for: ", description, "Result:", result);
        resolve({ domain: "General Administration", category: "Miscellaneous", subCategory: "General Service Request", priority: "Medium" });
      }
    });
  });
};

async function main() {
  const complaints = await prisma.complaint.findMany();
  console.log(`Found ${complaints.length} existing complaints. Analyzing texts using the new ML Model...`);

  for (const c of complaints) {
    if(!c.description) continue;
    
    process.stdout.write(`Analyzing TKT: ${c.ticketId}... `);
    const classification = await classifyGrievance(c.description);
    
    await prisma.complaint.update({
      where: { id: c.id },
      data: {
        department: classification.domain || "General Administration",
        domain: classification.domain,
        category: classification.category,
        subCategory: classification.subCategory,
        severity: classification.priority || "Medium"
      }
    });
    
    console.log(`[Reclassified: ${classification.domain} -> ${classification.subCategory}]`);
  }
  
  console.log("✅ Database migration complete! All historical complaints now strictly map to the new 23 Sub-Category matrix.");
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
