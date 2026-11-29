import { createHash, randomBytes } from 'node:crypto';
import { check } from './utils/errors.js';

export const portalRoles = new Map([
  ['customer', 'Customer'], ['staff', 'Staff'], ['driver', 'DeliveryPartner'], ['admin', 'Admin'],
]);
const digest = (code) => createHash('sha256').update(code).digest('hex');

export async function issueInvitation(client, role, email, restaurantId) {
  check(['staff', 'driver', 'admin'].includes(role), 400, 'Choose staff, driver or admin.');
  check(typeof email === 'string' && email.length <= 100 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()), 400, 'Enter the account email.');
  check(role === 'staff' ? /^\d+$/.test(restaurantId) : restaurantId == null, 400, 'Supply a restaurant ID only for staff.');
  const code = randomBytes(24).toString('base64url');
  await client.query(
    'INSERT INTO portal_invitation(code_hash,email,role,restaurant_id) VALUES ($1,$2,$3,$4)',
    [digest(code), email.trim().toLowerCase(), role, restaurantId ?? null],
  );
  return code;
}

export async function redeemInvitation(client, code, role, email) {
  const { rows: [invitation] } = await client.query(
    'DELETE FROM portal_invitation WHERE code_hash=$1 AND role=$2 AND email=$3 AND expires_at > now() RETURNING restaurant_id',
    [digest(code), role, email],
  );
  check(invitation, 403, 'A valid invitation for this email and portal is required.');
  return invitation.restaurant_id;
}

export async function createPortalProfile(client, role, userId, restaurantId, fields) {
  function detail(key, max, label) {
    const value = fields[key];
    check(typeof value === 'string' && value.trim() && value.trim().length <= max, 400, 'Enter ' + label + '.');
    return value.trim();
  }
  switch (role) {
    case 'customer':
      await client.query('INSERT INTO customer(user_id) VALUES ($1)', [userId]);
      if (fields.addressLine || fields.city || fields.zipCode) {
        const address = detail('addressLine', 150, 'the delivery address');
        const city = detail('city', 50, 'the delivery city');
        const pin = detail('zipCode', 6, 'the delivery PIN code');
        check(/^\d{6}$/.test(pin), 400, 'Enter a six-digit PIN code.');
        await client.query("INSERT INTO customer_address(customer_id,title,address_line,city,zip_code,is_default) VALUES ($1,'Home',$2,$3,$4,true)", [userId,address,city,pin]);
      }
      break;
    case 'staff':
      await client.query('INSERT INTO staff(user_id,restaurant_id,designation) VALUES ($1,$2,$3)',
        [userId, restaurantId, detail('designation', 40, 'your kitchen position')]);
      break;
    case 'driver':
      check(['Motorcycle', 'Scooter', 'Bicycle', 'Car'].includes(fields.vehicleType), 400, 'Choose a vehicle type.');
      await client.query("INSERT INTO delivery_partner(user_id,service_city,vehicle_type,vehicle_number,availability_status) VALUES ($1,$2,$3,$4,'Unavailable')",
        [userId, detail('serviceCity', 50, 'your delivery city'), detail('vehicleType', 20, 'your vehicle type'),
          fields.vehicleType === 'Bicycle' ? null : detail('vehicleNumber', 20, 'your vehicle registration')]);
      break;
    case 'admin':
      await client.query('INSERT INTO admin_user(user_id,team) VALUES ($1,$2)', [userId, detail('team', 60, 'your operations team')]);
  }
}
