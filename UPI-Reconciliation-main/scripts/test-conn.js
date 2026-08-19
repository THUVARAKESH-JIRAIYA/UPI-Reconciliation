const fs = require('fs');
const path = require('path');

// Load .env manually if it exists
const envPath = path.resolve(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.error("Error: .env file not found. Please create one with DATABASE_URL to test the database connection.");
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, 'utf-8');
const lines = envContent.split(/\r?\n/);
let dbUrl = '';
for (const line of lines) {
  if (line.trim().startsWith('DATABASE_URL=')) {
    dbUrl = line.split('DATABASE_URL=')[1].trim();
  }
}

if (!dbUrl || dbUrl === "your_database_url_here") {
  console.error("Error: DATABASE_URL is not set or is still the placeholder in your .env file.");
  process.exit(1);
}

// Robust manual parsing of connection string
try {
  let urlStr = dbUrl;
  if (urlStr.startsWith("postgresql://")) {
    urlStr = urlStr.slice("postgresql://".length);
  } else if (urlStr.startsWith("postgres://")) {
    urlStr = urlStr.slice("postgres://".length);
  }

  // Find the last '@' to split user info from host info
  const lastAtIdx = urlStr.lastIndexOf("@");
  if (lastAtIdx === -1) {
    throw new Error("Invalid connection string: missing '@' symbol.");
  }

  const userInfo = urlStr.slice(0, lastAtIdx);
  const hostInfoPart = urlStr.slice(lastAtIdx + 1);

  // Split user and password
  const firstColonIdx = userInfo.indexOf(":");
  const username = firstColonIdx !== -1 ? userInfo.slice(0, firstColonIdx) : userInfo;
  const password = firstColonIdx !== -1 ? userInfo.slice(firstColonIdx + 1) : "";

  // Split host/port and database/options
  const firstSlashIdx = hostInfoPart.indexOf("/");
  const hostPort = firstSlashIdx !== -1 ? hostInfoPart.slice(0, firstSlashIdx) : hostInfoPart;
  const dbNameWithQuery = firstSlashIdx !== -1 ? hostInfoPart.slice(firstSlashIdx + 1) : "postgres";

  // Split database name and query options
  const questionMarkIdx = dbNameWithQuery.indexOf("?");
  const database = questionMarkIdx !== -1 ? dbNameWithQuery.slice(0, questionMarkIdx) : dbNameWithQuery;

  // Split host and port
  const hostColonIdx = hostPort.indexOf(":");
  const host = hostColonIdx !== -1 ? hostPort.slice(0, hostColonIdx) : hostPort;
  const port = hostColonIdx !== -1 ? parseInt(hostPort.slice(hostColonIdx + 1), 10) : 5432;

  console.log("Parsed Connection Details:");
  console.log(`- Host: ${host}`);
  console.log(`- Port: ${port}`);
  console.log(`- Database: ${database}`);
  console.log(`- User: ${username}`);
  console.log(`- Password length: ${password.length}`);

  const postgres = require('postgres');
  const hasSsl = dbUrl.includes("sslmode=require") || dbUrl.includes("ssl=true") || dbUrl.includes("supabase");
  
  const sql = postgres({
    host,
    port,
    database,
    username,
    password,
    ssl: hasSsl ? { rejectUnauthorized: false } : undefined
  });

  sql`SELECT 1`
    .then(res => {
      console.log("Success! Connected to Database:", res);
      process.exit(0);
    })
    .catch(err => {
      console.error("Error connecting to database:", err);
      process.exit(1);
    });

} catch (parseError) {
  console.error("Failed to parse database URL:", parseError);
  process.exit(1);
}

