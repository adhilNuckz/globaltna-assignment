const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const jobRoutes = require("./routes/jobs");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const errorHandler = require("./middleware/errorHandler");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = express();
const PORT = process.env.PORT || 4000;
const MONGO_URI = process.env.MONGO_URI;

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/api/jobs", jobRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);

app.use(errorHandler);

async function start() {
  let uri = MONGO_URI;
  if (!uri) {
    const mongod = await MongoMemoryServer.create();
    uri = mongod.getUri();
    console.log("Using in-memory MongoDB");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const JobRequest = require("./models/JobRequest");
  const User = require("./models/User");
  const count = await JobRequest.countDocuments();
  if (count === 0) {
    const sampleJobs = [
      { title: "Leaking kitchen tap in Glasgow", description: "The kitchen tap has been dripping for days. Need a plumber to fix or replace it.", category: "Plumbing", location: "Glasgow", contactName: "John Smith", contactEmail: "john@example.com", status: "Open" },
      { title: "Rewiring living room lights", description: "Living room lights keep flickering. Need an electrician to check and rewire.", category: "Electrical", location: "Edinburgh", contactName: "Sarah Connor", contactEmail: "sarah@example.com", status: "Open" },
      { title: "Bathroom tiles need replacing", description: "Water damage has ruined the bathroom tiles. Looking for a tiler.", category: "Joinery", location: "Glasgow", contactName: "Mike Brown", contactEmail: "mike@example.com", status: "In Progress" },
      { title: "Garden fence collapsed", description: "Storm knocked down the back garden fence. Need a joiner to rebuild.", category: "Joinery", location: "Aberdeen", contactName: "Emma Wilson", contactEmail: "emma@example.com", status: "Open" },
      { title: "New bathroom cabinet installation", description: "Need a carpenter to install a custom bathroom vanity cabinet.", category: "Joinery", location: "Dundee", contactName: "Chris Davis", contactEmail: "chris@example.com", status: "Closed" },
      { title: "Painting living room and hallway", description: "Two rooms need a fresh coat of paint. Walls are in good condition.", category: "Painting", location: "Glasgow", contactName: "Laura Adams", contactEmail: "laura@example.com", status: "Open" },
      { title: "Boiler not heating water", description: "The boiler is running but water stays cold. Emergency repair needed.", category: "Plumbing", location: "Edinburgh", contactName: "Tom Hanks", contactEmail: "tom@example.com", status: "In Progress" },
    ];
    const client = await User.create({ name: "Test Client", email: "client@test.com", password: "password123", role: "client" });
    const provider = await User.create({ name: "Test Provider", email: "provider@test.com", password: "password123", role: "provider" });
    await User.create({ name: "Admin User", email: "admin@test.com", password: "password123", role: "admin" });
    const jobsWithCreator = sampleJobs.map((job, i) => ({ ...job, createdBy: i < 4 ? client._id : provider._id, assignedTo: job.status === "In Progress" ? provider._id : null }));
    await JobRequest.insertMany(jobsWithCreator);
    console.log("Seeded sample data");
  }

  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error("Startup error:", err);
  process.exit(1);
});
