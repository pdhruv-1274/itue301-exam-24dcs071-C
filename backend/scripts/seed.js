require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Hub = require("../models/Hub");

const HUBS = [
  {
    name: "Anand Central Hub",
    city: "Anand",
    pincode: "388001",
    isOperational: true,
  },
  {
    name: "Vadodara Distribution Hub",
    city: "Vadodara",
    pincode: "390001",
    isOperational: true,
  },
  {
    name: "Ahmedabad Regional Hub",
    city: "Ahmedabad",
    pincode: "380001",
    isOperational: false,
  },
  {
    name: "Mumbai Western Hub",
    city: "Mumbai",
    pincode: "400001",
    isOperational: true,
  },
  {
    name: "Delhi NCR Hub",
    city: "Delhi",
    pincode: "110001",
    isOperational: true,
  },
  {
    name: "Chennai South Hub",
    city: "Chennai",
    pincode: "600001",
    isOperational: true,
  },
  {
    name: "Bengaluru Tech Hub",
    city: "Bengaluru",
    pincode: "560001",
    isOperational: true,
  },
  {
    name: "Kolkata East Hub",
    city: "Kolkata",
    pincode: "700001",
    isOperational: false,
  },
];

async function seedHubs() {
  try {
    await connectDB();
    for (const hub of HUBS) {
      await Hub.updateOne(
        { name: hub.name },
        { $setOnInsert: hub },
        { upsert: true }
      );
    }
    console.log("Hubs seeded successfully (idempotent).");
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedHubs();
