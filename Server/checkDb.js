const prisma = require("./db");
prisma.complaint.findMany({
  select: { ticketId: true, description: true, severity: true, sla: true }
}).then(complaints => {
  complaints.forEach(c => {
    console.log(`${c.ticketId} | ${c.severity} | SLA: ${c.sla} | ${c.description.substring(0, 50)}`);
  });
}).finally(() => prisma.$disconnect());
