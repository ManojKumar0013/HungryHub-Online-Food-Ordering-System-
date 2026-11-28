import { authorize } from '../middleware/auth.js';
import { check } from '../utils/errors.js';
import { asyncRouter } from '../utils/asyncRouter.js';
import { query } from '../db.js';
import { mapUserProfile } from '../utils/mappers.js';

const router = asyncRouter();

// GET /api/users  — Comprehensive user directory across all roles for Admin
router.get('/', authorize('Admin'), async (req, res) => {
  const { role } = req.query;
  let sql = `
    SELECT 
      u.user_id, u.name, u.email, u.phone, u.role, u.avatar_url, u.created_at,
      c.wallet_balance,
      s.designation AS staff_designation, s.restaurant_id AS staff_restaurant_id, r.name AS restaurant_name,
      dp.vehicle_type, dp.vehicle_number, dp.availability_status AS driver_status,
      adm.access_level
    FROM app_user u
    LEFT JOIN customer c ON c.user_id = u.user_id
    LEFT JOIN staff s ON s.user_id = u.user_id
    LEFT JOIN restaurant r ON r.restaurant_id = s.restaurant_id
    LEFT JOIN delivery_partner dp ON dp.user_id = u.user_id
    LEFT JOIN admin_user adm ON adm.user_id = u.user_id
  `;
  const params = [];
  if (role) {
    sql += ` WHERE LOWER(u.role) = LOWER($1)`;
    params.push(role);
  }
  sql += ` ORDER BY u.user_id ASC`;

  const { rows } = await query(sql, params);
  res.json(
    rows.map((row) => ({
      id: String(row.user_id),
      name: row.name,
      email: row.email,
      phone: row.phone,
      role: { Customer: 'customer', Staff: 'staff', DeliveryPartner: 'driver', Admin: 'admin' }[row.role] || 'customer',
      avatar: row.avatar_url,
      createdAt: row.created_at,
      walletBalance: row.wallet_balance != null ? Number(row.wallet_balance) : undefined,
      staffDesignation: row.staff_designation || undefined,
      staffRestaurantId: row.staff_restaurant_id ? String(row.staff_restaurant_id) : undefined,
      restaurantName: row.restaurant_name || undefined,
      vehicleType: row.vehicle_type || undefined,
      vehicleNumber: row.vehicle_number || undefined,
      driverStatus: row.driver_status || undefined,
      accessLevel: row.access_level || undefined,
    }))
  );
});

// GET /api/users/customers   — Admin dashboard customer table
router.get('/customers', authorize('Admin'), async (_req, res) => {
  const { rows: users } = await query(
    `SELECT u.*, c.wallet_balance FROM app_user u JOIN customer c ON c.user_id = u.user_id ORDER BY u.user_id`
  );
  const { rows: addresses } = await query('SELECT * FROM customer_address');
  const profiles = users.map((u) => mapUserProfile(u, addresses.filter((a) => a.customer_id === u.user_id)));
  res.json(profiles);
});

// DELETE /api/users/customers/:id   — Backward compatibility: deactivate/remove customer
router.delete('/customers/:id', authorize('Admin'), async (req, res) => {
  check(String(req.user.user_id) !== req.params.id,409,'You cannot remove your active account.');
  const { rowCount } = await query('DELETE FROM app_user WHERE user_id = $1 AND role = $2', [req.params.id, 'Customer']);
  if (!rowCount) return res.status(404).json({ error: 'Customer not found' });
  res.status(204).end();
});

// DELETE /api/users/:id   — Admin: deactivate/remove any user
router.delete('/:id', authorize('Admin'), async (req, res) => {
  check(String(req.user.user_id) !== req.params.id,409,'You cannot remove your active account.');
  const { rowCount } = await query('DELETE FROM app_user WHERE user_id = $1', [req.params.id]);
  if (!rowCount) return res.status(404).json({ error: 'User not found' });
  res.status(204).end();
});

// PATCH /api/users/drivers/:id/status — Update delivery partner availability
router.patch('/drivers/:id/status', authorize('DeliveryPartner','Admin'), async (req, res) => {
  check(req.user.role === 'Admin' || String(req.user.user_id) === req.params.id,403,'Access denied.');
  const { status } = req.body;
  if (!status) return res.status(400).json({ error: 'Status is required' });
  const valid = ['Available', 'Unavailable'];
  if (!valid.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${valid.join(', ')}` });
  }

  const city = req.body.city?.trim?.() || null;
  if (status === 'Available') {
    check(city && city.length <= 50,400,'Choose a service city before going online.');
    const area=await query('SELECT 1 FROM restaurant WHERE lower(city)=lower($1) AND is_active LIMIT 1',[city]);
    check(area.rowCount,400,'Choose a city served by HungryHub.');
  }
  const { rows } = await query(
    `UPDATE delivery_partner SET availability_status = $1, service_city=COALESCE($3,service_city) WHERE user_id = $2 AND availability_status != 'OnDelivery' RETURNING *`,
    [status, req.params.id,city]
  );
  if (!rows.length) return res.status(409).json({ error: 'Finish your active delivery before changing availability.' });
  res.json({ success: true, driver: rows[0] });
});

// GET /api/users/:id/addresses
router.get('/:id/addresses', authorize('Customer','Admin'), async (req, res) => {
  check(req.user.role === 'Admin' || String(req.user.user_id) === req.params.id,403,'Access denied.');
  const { rows } = await query('SELECT * FROM customer_address WHERE customer_id = $1 ORDER BY is_default DESC', [req.params.id]);
  res.json(
    rows.map((a) => ({
      id: String(a.address_id),
      title: a.title,
      addressLine: a.address_line,
      city: a.city,
      zipCode: a.zip_code,
      isDefault: a.is_default,
    }))
  );
});

export default router;
