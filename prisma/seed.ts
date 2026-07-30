import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.project.createMany({
    data: [
      { icon: "[▤]", title: "Monthly Ledger", description: "React todo app with task tracking, completion analytics, a daily heatmap, and monthly archive-and-reset flow.", stack: ["React", "CSS"], order: 0 },
      { icon: "[♥]", title: "Saptapadi", description: "Online Indian wedding ceremony app with room-based multiplayer, Sanskrit mantra recitation via speech synthesis, and downloadable marriage certificate.", stack: ["React", "Web Speech API"], order: 1 },
      { icon: "[!]", title: "Phishing Awareness Poster", description: "Security-bulletin styled poster with an annotated phishing email specimen.", stack: ["HTML", "CSS"], order: 2 },
      { icon: "[>_]", title: "Claude Terminal UI", description: "Custom chat interface styled around Claude, self-contained single-file build.", stack: ["HTML", "CSS", "JS"], order: 3 },
    ],
  });

  await prisma.skill.createMany({
    data: [
      { name: "HTML", percent: 100, order: 0 },
      { name: "CSS", percent: 90, order: 1 },
      { name: "JavaScript", percent: 85, order: 2 },
      { name: "React", percent: 80, order: 3 },
      { name: "Next.js", percent: 75, order: 4 },
      { name: "Node", percent: 70, order: 5 },
      { name: "Express", percent: 65, order: 6 },
      { name: "Python", percent: 60, order: 7 },
      { name: "Git", percent: 80, order: 8 },
      { name: "Tailwind", percent: 85, order: 9 },
      { name: "Prisma", percent: 55, order: 10 },
    ],
  });

  await prisma.experience.createMany({
    data: [
      { role: "Diploma Engineering Student", org: "GTU — Computer Engineering", period: "Ongoing", description: "Building full-stack projects alongside coursework; preparing for DDCET.", order: 0 },
    ],
  });

  await prisma.certificate.createMany({
    data: [
      { name: "Applied Science — Physics (4300005)", issuer: "GTU Semester 2", year: "2026", order: 0 },
    ],
  });

  console.log("Seed complete.");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
