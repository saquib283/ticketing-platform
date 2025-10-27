import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { db } from './index';
import * as dotenv from 'dotenv'; 


dotenv.config({ path: '../../apps/api/.env' });

async function runMigrations() {
    console.log('Running migrations...');
    await migrate(db, { migrationsFolder: './migrations' });
    console.log('Migrations complete! ');
    process.exit(0);
}

runMigrations().catch((error) => {
    console.error('Migration failed:', error);
    process.exit(1);
});