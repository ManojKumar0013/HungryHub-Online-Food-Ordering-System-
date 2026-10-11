
import { pool } from "./db.js";

try {
  const result = await pool.query(`
    SELECT
      NOW() AS server_time,
      current_database() AS database_name
  `);

  console.log("✅ Database connected successfully!");
  console.log("Database:", result.rows[0].database_name);
  console.log("Server time:", result.rows[0].server_time);
} catch (error) {
  console.error("❌ Database connection failed!");
  console.error(error.message);
} finally {
  await pool.end();
}
