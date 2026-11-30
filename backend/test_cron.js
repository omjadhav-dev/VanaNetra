require("dotenv").config();
const mongoose = require("mongoose");
const { Region } = require("./models");
const { runPipeline } = require("./jobs/satelliteCron");

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("DB connected");
  await runPipeline();
  console.log("Pipeline done");
  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });