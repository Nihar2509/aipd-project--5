require('dotenv').config();

const url = new URL(process.env.DATABASE_URL);

console.log('Database host:', url.hostname);
console.log('Database port:', url.port || 'default');
console.log('SSL parameter:', url.searchParams.get('sslmode') || 'not specified');
console.log('Database name:', url.pathname);
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

module.exports = pool;
