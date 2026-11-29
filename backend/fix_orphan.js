require("dotenv").config();
const mongoose = require("mongoose");
const { Snapshot, Region } = require("./models");

async function main() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("DB connected");

  // List all before snapshots so you can see what's orphaned
  const snaps = await Snapshot.find({ type: "before" }).populate("region", "name");
  console.log("\nAll BEFORE snapshots in DB:");
  snaps.forEach((s) => {
    console.log(`  Region: ${s.region?.name} | imageUrl: ${s.imageUrl} | capturedAt: ${s.capturedAt}`);
  });

  // Delete all before snapshots (they have no file on disk anyway)
  const result = await Snapshot.deleteMany({ type: "before" });
  console.log(`\nDeleted ${result.deletedCount} before snapshot(s)`);

  // Also reset lastAnalyzedAt so the cron treats every region as fresh
  await Region.updateMany({}, { $unset: { lastAnalyzedAt: 1 } });
  console.log("Reset lastAnalyzedAt for all regions");

  process.exit(0);
}

main().catch((e) => { console.error(e); process.exit(1); });