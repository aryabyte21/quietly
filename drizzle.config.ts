import { defineConfig } from 'drizzle-kit';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './src/lib/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    user: process.env.DB_USER || 'quizly_user',
    password: process.env.DB_PASSWORD || 'quizly_pass',
    database: process.env.DB_NAME || 'quizly_db',
    ssl: false,
  },
  verbose: true,
  strict: true,
});
