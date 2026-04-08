const { spawn } = require("child_process");
const path = require("path");
const prisma = require("./db");

const classifyGrievance = (description) => {
  return new Promise((resolve) => {
    const pythonScript = path.join(__dirname, "../ml/classify.py");
    const pythonProcess = spawn("python", [pythonScript, description]);
    let result = "";
    pythonProcess.stdout.on("data", (data) => result += data.toString());
    pythonProcess.on("close", () => {
      try {
        resolve(JSON.parse(result));
      } catch (e) {
        resolve({ priority: "3-Medium" });
      }
    });
  });
};

async function main() {
  console.log("Fetching all complaints from the database...");
  const complaints = await prisma.complaint.findMany();
  console.log(`Found ${complaints.length} complaints. Updating scores and SLAs...`);

  let updatedCount = 0;
  for (const complaint of complaints) {
    try {
      const classification = await classifyGrievance(complaint.description);
      const newSeverity = classification.priority || "3-Medium";
      
      // Calculate new SLA based on updated scoring
      let slaHours = 48;
      if (newSeverity.startsWith("5")) slaHours = 6;
      else if (newSeverity.startsWith("4")) slaHours = 24;
      else if (newSeverity.startsWith("3")) slaHours = 48;
      else if (newSeverity.startsWith("1") || newSeverity.startsWith("2")) slaHours = 168;

      const newSla = new Date(complaint.date); // Base SLA on original creation date
      newSla.setHours(newSla.getHours() + slaHours);

      await prisma.complaint.update({
        where: { id: complaint.id },
        data: { 
          severity: newSeverity,
          sla: newSla
        }
      });
      console.log(`✅ Ticket ${complaint.ticketId}: Updated to ${newSeverity} | SLA: ${newSla.toLocaleString()}`);
      updatedCount++;
    } catch (error) {
       console.error(`❌ Failed to process ${complaint.ticketId}:`, error.message);
    }
  }
  
  console.log(`\n🎉 Updating complete! Processed ${updatedCount} complaints.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
