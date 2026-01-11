// backfill.js
// One-time script to add geometry (lng, lat) to old listings

if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const mongoose = require("mongoose");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const Listing = require("./models/listing.js");  // path from root

// 1. DB connection (same URL you use in app.js)
const dbUrl =
  process.env.ATLAS_DB_URL || "mongodb://127.0.0.1:27017/wanderlust";

mongoose
  .connect(dbUrl)
  .then(() => console.log("✅ Connected to DB"))
  .catch((err) => {
    console.error("❌ DB connection error", err);
    process.exit(1);
  });

// 2. Mapbox geocoder
const geocoder = mbxGeocoding({ accessToken: process.env.MAP_BOX_KEY });

async function backfillGeometry() {
  try {
    // 3. Find listings missing geometry or coordinates
    const listings = await Listing.find({
      $or: [
        { geometry: { $exists: false } },
        { "geometry.coordinates": { $exists: false } },
      ],
    });

    console.log(`Found ${listings.length} listings to update`);

    for (let listing of listings) {
      if (!listing.location) {
        console.log(`⏭️ Skipping ${listing._id} (no location)`);
        continue;
      }

      // 4. Geocode the listing location
      const geoData = await geocoder
        .forwardGeocode({
          query: listing.location,
          limit: 1,
        })
        .send();

      const feature = geoData.body.features[0];
      if (!feature) {
        console.log(
          `⚠️ No geocode result for ${listing._id} (${listing.location})`
        );
        continue;
      }

      // 5. Save geometry in GeoJSON format
      listing.geometry = {
        type: "Point",
        coordinates: feature.geometry.coordinates, // [lng, lat]
      };

      await listing.save();
      console.log(`✅ Updated geometry for ${listing._id}`);
    }

    console.log("🎉 Finished backfilling geometry");
  } catch (err) {
    console.error("❌ Error during backfill:", err);
  } finally {
    mongoose.connection.close();
  }
}

backfillGeometry();
