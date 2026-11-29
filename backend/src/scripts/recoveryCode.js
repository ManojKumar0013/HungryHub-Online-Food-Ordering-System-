import { pool } from '../db.js';
import { issueTemporaryCode } from '../passwordRecovery.js';

try {
  const email = process.argv[2]?.trim();
  if (!process.stdout.isTTY) throw new Error('Run this command in a private interactive terminal.');
  if (!email) throw new Error('Usage: npm run account:recovery -- account-email');
  const ticket = await issueTemporaryCode(email, false);
  if (!ticket) throw new Error('Account not found.');
  console.log('One-time recovery code (15 minutes):', ticket.code);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
