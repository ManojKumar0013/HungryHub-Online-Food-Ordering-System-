import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { query } from './db.js';
import { check } from './utils/errors.js';

export function validatePassword(password) {
  check(typeof password === 'string' && [...password].length >= 8 && Buffer.byteLength(password) <= 72,
    400, 'Use at least 8 characters and no more than 72 bytes.');
  check(password !== 'demo1234', 400, 'Choose a password different from the retired demo password.');
}

function newCode() {
  return randomBytes(16).toString('hex').toUpperCase().match(/.{4}/g).join('-');
}

function digest(code) {
  return createHash('sha256').update(code.replace(/[-\s]/g, '').toUpperCase()).digest('hex');
}

// Only a successful sign-in (or registration) can enroll an account.
export async function enrollBackup(user) {
  const code = newCode();
  const result = await query(
    'UPDATE app_user SET backup_code_hash=$2 WHERE user_id=$1 AND session_version=$3 AND backup_code_hash IS NULL',
    [user.user_id, digest(code), user.session_version],
  );
  return result.rowCount ? code : undefined;
}

export async function issueTemporaryCode(email, throttle = true) {
  const code = newCode();
  const { rows } = await query(
    `UPDATE app_user SET reset_code_hash=$2, reset_code_expires_at=now()+interval '15 minutes'
     WHERE lower(email)=lower($1) AND ($3::boolean=false OR reset_code_expires_at IS NULL
       OR reset_code_expires_at <= now()+interval '13 minutes') RETURNING email`,
    [email, digest(code), throttle],
  );
  return rows.length ? { email: rows[0].email, code } : null;
}

export async function sendResetEmail(ticket) {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: process.env.PASSWORD_RESET_FROM, to: [ticket.email],
        subject: 'Your HungryHub password reset code',
        text: 'Enter this code in HungryHub under Forgot password? within 15 minutes:\n\n' + ticket.code +
          '\n\nIf you did not request a new password, you can ignore this email.' }),
    });
    if (!response.ok) throw new Error();
  } catch {
    console.error('Password reset email delivery could not be confirmed.');
    // Keep the code usable until expiry in case the provider accepted the email.
  }
}

export async function resetPassword(email, code, password) {
  validatePassword(password);
  const invalid = 'The recovery code is invalid or has expired.';
  check(typeof code === 'string' && code.length <= 80 && /^[0-9a-f]{32}$/i.test(code.replace(/[-\s]/g, '')), 400, invalid);
  const matches = `lower(email)=lower($1) AND (backup_code_hash=$2 OR
    (reset_code_hash=$2 AND reset_code_expires_at > now()))`;
  const params = [email, digest(code)];
  const found = await query('SELECT 1 FROM app_user WHERE ' + matches, params);
  check(found.rowCount, 400, invalid);
  const hash = await bcrypt.hash(password, 12);
  const result = await query(`UPDATE app_user SET password_hash=$3, session_version=session_version+1,
    backup_code_hash=NULL, reset_code_hash=NULL, reset_code_expires_at=NULL WHERE ` + matches, [...params, hash]);
  check(result.rowCount, 400, invalid);
}
