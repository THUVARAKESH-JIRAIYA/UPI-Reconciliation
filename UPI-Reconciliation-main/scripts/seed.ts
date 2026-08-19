import fs from 'fs';
import path from 'path';

// Manually load .env variables into process.env before importing DB helpers
const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  const lines = envContent.split('\n');
  for (const line of lines) {
    const match = line.match(/^\s*([^#\s=]+)\s*=\s*(.*)$/);
    if (match) {
      const key = match[1];
      let val = match[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.substring(1, val.length - 1);
      }
      process.env[key] = val;
    }
  }
}

async function run() {
  console.log("Database URL configured:", !!process.env.DATABASE_URL);
  
  // Dynamically import DB helper functions after process.env is configured
  const { initializeDatabase, checkConnection } = await import('../lib/db');
  
  const connected = await checkConnection();
  if (!connected) {
    console.error("Could not connect to Neon database. Please check your DATABASE_URL in .env.");
    process.exit(1);
  }
  
  console.log("Connected to Neon DB successfully. Initializing tables & seeding data...");
  const success = await initializeDatabase();
  if (success) {
    console.log("Database initialization and seeding completed successfully!");
  } else {
    console.error("Database seeding failed.");
    process.exit(1);
  }
}

run().catch(err => {
  console.error("Unexpected error during seeding:", err);
  process.exit(1);
});
