import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// Create a connection pool
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  user: process.env.DB_USER || 'quizly_user',
  password: process.env.DB_PASSWORD || 'quizly_pass',
  database: process.env.DB_NAME || 'quizly_db',
  ssl: false,
  max: 20, // Maximum number of clients in the pool
  idleTimeoutMillis: 30000, 
  connectionTimeoutMillis: 2000,
});

export const db = drizzle(pool, { schema });

export { pool };

export async function testConnection() {
  try {
    const client = await pool.connect();
    const result = await client.query('SELECT NOW()');
    client.release();
    console.log('Database connected successfully:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('Database connection failed:', error);
    return false;
  }
}

export async function closeConnection() {
  await pool.end();
}
