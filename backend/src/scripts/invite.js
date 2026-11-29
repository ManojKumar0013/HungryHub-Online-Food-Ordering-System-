import { pool } from '../db.js';
import { issueInvitation } from '../portalAccounts.js';

try {
  const [role, email, restaurantId] = process.argv.slice(2);
  const code = await issueInvitation(pool, role, email, restaurantId);
  console.log('Share this one-time signup invitation privately. It expires in 48 hours.', code);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
