// packages/database/src/index.ts
import { drizzle } from 'drizzle-orm/node-postgres'; // <-- Change this import
import { Pool } from 'pg';                          // <-- Import Pool from 'pg'
import * as schema from './schema';

import * as dotenv from 'dotenv';
dotenv.config({ path: '../../apps/api/.env' }); // Make sure path is correct

// Ensure DATABASE_URL is loaded
if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set");
}

// Create a node-postgres connection pool
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    // Add SSL configuration if required by Neon (usually needed)
    // ssl: {
    //   rejectUnauthorized: false // Adjust as needed for local vs. production
    // }
});

// Use the pool with the node-postgres drizzle adapter
export const db = drizzle(pool, { schema });

// Export everything from schema (tables and relations)
export * from './schema';

// Explicitly export the schema object itself
export { schema };