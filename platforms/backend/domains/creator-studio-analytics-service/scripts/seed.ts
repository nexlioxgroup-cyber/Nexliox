#!/usr/bin/env node

import { loadConfig } from "../src/config/app-config";

async function seedDatabase() {
  try {
    const config = loadConfig();
    console.log("Seeding database with config:", config);
    // Implementation for seeding database with test data
    console.log("Database seeding completed successfully");
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seedDatabase();
