import { enrollBackup, issueTemporaryCode, resetPassword, sendResetEmail, validatePassword } from '../passwordRecovery.js';
import { createPortalProfile, portalRoles, redeemInvitation } from '../portalAccounts.js';
import bcrypt from 'bcryptjs';
import { asyncRouter } from '../utils/asyncRouter.js';
import { query, transaction } from '../db.js';
import { authorize, signToken } from '../middleware/auth.js';
import { check } from '../utils/errors.js';
import { mapUserProfile } from '../utils/mappers.js';

const router = asyncRouter();
const attempts = new Map();
const windowMs = 10 * 60 * 1000;
setInterval(() => {
  for (const [ip, bucket] of attempts) if (bucket.until <= Date.now()) attempts.delete(ip);
}, windowMs).unref();

function limit(req, res, next) {
  let bucket = attempts.get(req.ip);
  if (!bucket || bucket.until <= Date.now()) {
    bucket = { count: 0, until: Date.now() + windowMs };
    attempts.set(req.ip, bucket);
  }
  if (++bucket.count > 60) return res.status(429).json({ error: 'Too many attempts. Try again later.' });
  next();
}

async function profile(id) {
  const {
    rows: [user],
  } = await query(
    `SELECT u.*, c.wallet_balance, s.restaurant_id, d.availability_status, d.service_city
     FROM app_user u LEFT JOIN customer c USING(user_id) LEFT JOIN staff s USING(user_id)
     LEFT JOIN delivery_partner d USING(user_id) WHERE u.user_id=$1`,
    [id],
  );
  const { rows: addresses } =
    user.role === 'Customer'
      ? await query('SELECT * FROM customer_address WHERE customer_id=$1 ORDER BY is_default DESC', [id])
      : { rows: [] };
  if (user.role === 'Customer' && addresses.length === 0) {
    const {
      rows: [last],
    } = await query(
      `SELECT o.delivery_address_line AS address_line, o.delivery_city AS city, o.delivery_zip AS zip_code,
      o.order_id AS address_id, 'Last delivery' AS title, true AS is_default
      FROM orders o JOIN payment p USING(order_id) WHERE customer_id=$1 AND (p.payment_status='Paid' OR p.payment_method='COD')
      ORDER BY o.order_id DESC LIMIT 1`,
      [id],
    );
    if (last) addresses.push(last);
  }
  return {
    ...mapUserProfile(user, addresses),
    restaurantId: user.restaurant_id?.toString(),
    driverStatus: user.availability_status,
    serviceCity: user.service_city,
  };
}

router.get('/me', authorize(), async (req, res) => res.json(await profile(req.user.user_id)));

router.post('/login', limit, async (req, res) => {
  const { email, password } = req.body;
  check(
    typeof email === 'string' && typeof password === 'string' && password.length <= 256,
    400,
    'Enter an email and password.',
  );
  const {
    rows: [user],
  } = await query('SELECT * FROM app_user WHERE lower(email)=lower($1)', [email.trim()]);
  check(
    user && password !== 'demo1234' && (await bcrypt.compare(password, user.password_hash)),
    401,
    'Invalid email or password.',
  );
  if (req.body.role !== undefined) {
    check(portalRoles.get(req.body.role) === user.role, 403, 'This account belongs to a different portal. Select the portal you registered for.');
  }
  res.set('Cache-Control', 'no-store').json(await session(user, req.body.includeRecoveryCode === true));
});

router.post('/register', limit, async (req, res) => {
  const { name, email, password, phone, role = 'customer' } = req.body;
  check(portalRoles.has(role), 400, 'Choose a valid portal.');
  if (role !== 'customer') {
    check(typeof req.body.invitation === 'string' && /^[A-Za-z0-9_-]{32}$/.test(req.body.invitation), 403, 'Enter the invitation issued for this account.');
  }
  check(typeof name === 'string' && name.trim() && name.length <= 80, 400, 'Enter your name.');
  check(
    typeof email === 'string' && email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()),
    400,
    'Enter a valid email.',
  );
  validatePassword(password);
  check(
    typeof phone === 'string' && /^\+?[\d ()-]{10,20}$/.test(phone),
    400,
    'Enter a contact phone number.',
  );
  const hash = await bcrypt.hash(password, 12);
  const user = await transaction(async (client) => {
    const normalizedEmail = email.trim().toLowerCase();
    const restaurantId = role === 'customer' ? null : await redeemInvitation(client, req.body.invitation, role, normalizedEmail);
    const {
      rows: [user],
    } = await client.query(
      "INSERT INTO app_user(name,email,phone,password_hash,role) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING user_id,session_version",
      [name.trim(), normalizedEmail, phone, hash, portalRoles.get(role)],
    );
    check(user, 409, 'An account already uses this email.');
    await createPortalProfile(client, role, user.user_id, restaurantId, req.body);
    return user;
  });
  res.status(201).set('Cache-Control', 'no-store').json(await session(user, req.body.includeRecoveryCode === true));
});
async function session(user, includeRecoveryCode) {
  return { token: signToken(user), user: await profile(user.user_id), recoveryCode: includeRecoveryCode ? await enrollBackup(user) : undefined };
}

function recoveryEmail(body) {
  const email = body?.email;
  check(typeof email === 'string' && email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), 400, 'Enter a valid email.');
  return email.trim();
}

const emailEnabled = () => Boolean(process.env.RESEND_API_KEY && process.env.PASSWORD_RESET_FROM);

router.get('/recovery-options', (_req, res) => {
  res.set('Cache-Control', 'no-store').json({ email: emailEnabled() });
});

router.post('/forgot-password', limit, async (req, res) => {
  const email = recoveryEmail(req.body);
  check(emailEnabled(), 503,
    'Email recovery is unavailable. Use your saved code or ask the HungryHub operator for a temporary code.');
  const ticket = await issueTemporaryCode(email);
  if (ticket) void sendResetEmail(ticket);
  res.status(202).json({ message: 'If your account can receive email, a code will arrive shortly.' });
});

router.post('/reset-password', limit, async (req, res) => {
  await resetPassword(recoveryEmail(req.body), req.body.code, req.body.password);
  res.status(204).end();
});

export default router;
