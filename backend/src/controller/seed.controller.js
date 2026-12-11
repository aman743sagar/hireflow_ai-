
import { Job, Candidate } from "../models/index.js";

// Load demo data
export const seedDemoData = async (req, res) => {
  const jobs = [
    {
      title: "React Developer",
      department: "Engineering",
      location: "Remote",
      description: "Build accessible React interfaces.",
      status: "Open"
    },
    {
      title: "Backend Developer",
      department: "Engineering",
      location: "Hybrid",
      description: "Build Node.js APIs and integrations.",
      status: "Open"
    },
    {
      title: "Product Designer",
      department: "Design",
      location: "On-site",
      description: "Own product workflows and UX.",
      status: "On Hold"
    }
  ];

  // Insert jobs only if they don't already exist
  for (const job of jobs) {
    await Job.updateOne(
      { title: job.title },
      { $setOnInsert: job },
      { upsert: true }
    );
  }

  const people = [
    [
      "Rahul Sharma",
      "rahul.demo@example.com",
      "9876543210",
      "React Developer",
      "Shortlisted",
      "2026-12-15"
    ],
    [
      "Priya Verma",
      "priya.demo@example.com",
      "9876543211",
      "Backend Developer",
      "Applied",
      "2026-12-20"
    ],
    [
      "Aman Singh",
      "aman.demo@example.com",
      "9876543212",
      "Frontend Developer",
      "Interview",
      "2026-12-12"
    ],
    [
      "Neha Gupta",
      "neha.demo@example.com",
      "9876543213",
      "React Developer",
      "Selected",
      "2026-12-18"
    ],
    [
      "Karan Mehta",
      "karan.demo@example.com",
      "9876543214",
      "Backend Developer",
      "Screening",
      "2026-12-30"
    ]
  ];

  // Insert candidates only if they don't already exist
  for (const [
    name,
    email,
    phone,
    jobTitle,
    stage,
    availableFrom
  ] of people) {
    await Candidate.updateOne(
      { email },
      {
        $setOnInsert: {
          name,
          email,
          phone,
          jobTitle,
          stage,
          availableFrom
        }
      },
      { upsert: true }
    );
  }

  res.json({
    message: "Demo data loaded. Existing demo records were left unchanged."
  });
};
