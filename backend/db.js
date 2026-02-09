const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'billing_dashboard',
  password: 'your_password', // Replace with your PostgreSQL password
  port: 5432,
});

module.exports = pool;
