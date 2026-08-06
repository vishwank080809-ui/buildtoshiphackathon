import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Client } = pg;

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dbUrl = process.env.DATABASE_URL;

const sqlFilePath = path.resolve("../supabase/migrations/001_initial_schema.sql");
const sqlContent = fs.readFileSync(sqlFilePath, "utf8");

console.log(`🚀 Starting database migration execution...`);
console.log(`📜 Migration file: ${sqlFilePath}`);

async function runMigration() {
  // Option 1: Direct PostgreSQL Connection via DATABASE_URL
  if (dbUrl) {
    console.log("Found DATABASE_URL in environment. Connecting via PostgreSQL client...");
    const client = new Client({
      connectionString: dbUrl,
      ssl: { rejectUnauthorized: false }
    });

    try {
      await client.connect();
      console.log("Connected to PostgreSQL database. Executing SQL migration script...");
      await client.query(sqlContent);
      console.log("✅ Database migration executed successfully via PostgreSQL connection!");
      await client.end();
      return;
    } catch (err) {
      console.error("❌ Failed to run migration via DATABASE_URL:", err.message);
      await client.end().catch(() => {});
    }
  }

  // Option 2: Attempt via Supabase SQL API with Service Role / Access Token
  console.log("Attempting SQL execution via Supabase API endpoints...");

  const endpoints = [
    `https://api.supabase.com/v1/projects/${extractProjectRef(supabaseUrl)}/database/query`,
    `${supabaseUrl}/rest/v1/rpc/exec_sql`
  ];

  for (const endpoint of endpoints) {
    try {
      console.log(`Connecting to ${endpoint}...`);
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": serviceRoleKey,
          "Authorization": `Bearer ${serviceRoleKey}`
        },
        body: JSON.stringify({ query: sqlContent, sql: sqlContent })
      });

      const text = await response.text();
      if (response.ok) {
        console.log("✅ Database migration executed successfully via Supabase API!");
        return;
      } else {
        console.warn(`Response (${response.status}):`, text);
      }
    } catch (err) {
      console.warn(`API endpoint attempt failed:`, err.message);
    }
  }

  console.log("\n-----------------------------------------------------------");
  console.log("📌 ACTION REQUIRED TO COMPLETE SUPABASE MIGRATION:");
  console.log("-----------------------------------------------------------");
  console.log("1. Open your Supabase Dashboard: https://supabase.com/dashboard");
  console.log("2. Select your project -> SQL Editor -> New Query");
  console.log("3. Paste the contents of: supabase/migrations/001_initial_schema.sql");
  console.log("4. Click 'Run' to apply tables, indexes, triggers & RLS policies.");
  console.log("OR:");
  console.log("Set DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres in server/.env and re-run npm run db:migrate.");
  console.log("-----------------------------------------------------------\n");
}

function extractProjectRef(url) {
  if (!url) return "";
  return url.replace("https://", "").split(".")[0];
}

runMigration();
