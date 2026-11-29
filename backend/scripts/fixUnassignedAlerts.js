
require("dotenv").config({ path: require("path").join(__dirname, "../.env") });
const connectDB = require("../config/db");
const { Alert, Region } = require("../models");

function distanceKm(coords1, coords2) {
  const [lon1, lat1] = coords1;
  const [lon2, lat2] = coords2;
  const R    = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

(async () => {
  await connectDB();

  // 1. Find all alerts without a region
  const unassigned = await Alert.find({
    $or: [{ region: null }, { region: { $exists: false } }],
  });

  console.log(`\nFound ${unassigned.length} unassigned alert(s).`);

  if (unassigned.length === 0) {
    console.log("Nothing to fix. All alerts have regions assigned.\n");
    process.exit(0);
  }

  // 2. Load all regions with coordinates
  const regions = await Region.find({ isActive: true }).select("name center");

  let fixed  = 0;
  let manual = 0;

  for (const alert of unassigned) {
    const alertCoords = alert.location?.coordinates; // [lon, lat]

    if (!alertCoords || alertCoords.length < 2) {
      console.log(`  ✗ Alert ${alert._id} — no coordinates, cannot auto-assign`);
      manual++;
      continue;
    }

    // Find nearest region
    let nearest     = null;
    let nearestDist = Infinity;

    for (const region of regions) {
      const regionCoords = region.center?.coordinates;
      if (!regionCoords || regionCoords.length < 2) continue;
      const dist = distanceKm(alertCoords, regionCoords);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearest     = region;
      }
    }

    const MAX_DIST_KM = 50;

    if (nearest && nearestDist <= MAX_DIST_KM) {
      await Alert.updateOne({ _id: alert._id }, { region: nearest._id });
      console.log(
        `  ✓ Alert ${alert._id} → assigned to "${nearest.name}" (${nearestDist.toFixed(1)} km away)`
      );
      fixed++;
    } else {
      console.log(
        `  ✗ Alert ${alert._id} — nearest region is "${nearest?.name}" ` +
        `(${nearestDist.toFixed(1)} km) — too far, needs manual review`
      );
      manual++;
    }
  }

  console.log(`\n========================================`);
  console.log(`Fixed:          ${fixed}`);
  console.log(`Needs manual:   ${manual}`);
  console.log(`========================================\n`);

  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});