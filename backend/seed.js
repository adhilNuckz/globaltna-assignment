const mongoose = require("mongoose");
const JobRequest = require("./models/JobRequest");
const User = require("./models/User");

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/globaltna";

const sampleJobs = [
  {
    title: "Leaking kitchen tap in Glasgow",
    description: "The kitchen tap has been dripping for days. Need a plumber to fix or replace it.",
    category: "Plumbing",
    location: "Glasgow",
    contactName: "John Smith",
    contactEmail: "john@example.com",
    status: "Open",
  },
  {
    title: "Rewiring living room lights",
    description: "Living room lights keep flickering. Need an electrician to check and rewire.",
    category: "Electrical",
    location: "Edinburgh",
    contactName: "Sarah Connor",
    contactEmail: "sarah@example.com",
    status: "Open",
  },
  {
    title: "Bathroom tiles need replacing",
    description: "Water damage has ruined the bathroom tiles. Looking for a tiler.",
    category: "Joinery",
    location: "Glasgow",
    contactName: "Mike Brown",
    contactEmail: "mike@example.com",
    status: "In Progress",
  },
  {
    title: "Garden fence collapsed",
    description: "Storm knocked down the back garden fence. Need a joiner to rebuild.",
    category: "Joinery",
    location: "Aberdeen",
    contactName: "Emma Wilson",
    contactEmail: "emma@example.com",
    status: "Open",
  },
  {
    title: "New bathroom cabinet installation",
    description: "Need a carpenter to install a custom bathroom vanity cabinet.",
    category: "Joinery",
    location: "Dundee",
    contactName: "Chris Davis",
    contactEmail: "chris@example.com",
    status: "Closed",
  },
  {
    title: "Painting living room and hallway",
    description: "Two rooms need a fresh coat of paint. Walls are in good condition.",
    category: "Painting",
    location: "Glasgow",
    contactName: "Laura Adams",
    contactEmail: "laura@example.com",
    status: "Open",
  },
  {
    title: "Boiler not heating water",
    description: "The boiler is running but water stays cold. Emergency repair needed.",
    category: "Plumbing",
    location: "Edinburgh",
    contactName: "Tom Hanks",
    contactEmail: "tom@example.com",
    status: "In Progress",
  },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("Connected to MongoDB");

  await User.deleteMany({});
  await JobRequest.deleteMany({});
  console.log("Cleared existing data");

  const client = await User.create({ name: "Test Client", email: "client@test.com", password: "password123", role: "client" });
  const provider = await User.create({ name: "Test Provider", email: "provider@test.com", password: "password123", role: "provider" });
  const admin = await User.create({ name: "Admin User", email: "admin@test.com", password: "password123", role: "admin" });
  console.log(`Created users: ${client.name}, ${provider.name}, ${admin.name}`);

  const jobsWithCreator = sampleJobs.map((job, i) => ({
    ...job,
    createdBy: i < 4 ? client._id : provider._id,
    assignedTo: job.status === "In Progress" ? provider._id : null,
  }));

  const jobs = await JobRequest.insertMany(jobsWithCreator);
  console.log(`Inserted ${jobs.length} sample jobs`);

  await mongoose.disconnect();
  console.log("Done - test users: client@test.com, provider@test.com, admin@test.com (password: password123)");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
