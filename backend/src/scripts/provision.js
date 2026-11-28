import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { pool, transaction } from '../db.js';

const [role, email, name, phone, restaurant] = process.argv.slice(2);
try {
  if (
    !['Staff', 'DeliveryPartner', 'Admin'].includes(role) ||
    !email?.includes('@') ||
    !name ||
    !phone ||
    (role === 'Staff' && !/^\d+$/.test(restaurant))
  ) {
    throw new Error(
      'Usage: npm run account:create -- Staff|DeliveryPartner|Admin email "Full Name" phone [staffRestaurantId]',
    );
  }
  const password = randomBytes(18).toString('base64url');
  const hash = await bcrypt.hash(password, 12);
  await transaction(async (c) => {
    const {
      rows: [user],
    } = await c.query(
      'INSERT INTO app_user(role,email,name,phone,password_hash) VALUES ($1,$2,$3,$4,$5) RETURNING user_id',
      [role, email.trim().toLowerCase(), name, phone, hash],
    );
    if (role === 'Staff')
      await c.query('INSERT INTO staff(user_id,restaurant_id) VALUES ($1,$2)', [user.user_id, restaurant]);
    if (role === 'Admin') await c.query('INSERT INTO admin_user(user_id) VALUES ($1)', [user.user_id]);
    if (role === 'DeliveryPartner')
      await c.query("INSERT INTO delivery_partner(user_id,availability_status) VALUES ($1,'Unavailable')", [
        user.user_id,
      ]);
  });
  console.log('Account created. Store this password privately:', password);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
