import { asyncRouter } from '../utils/asyncRouter.js';
import { transaction, query } from '../db.js';
import { mapOrder } from '../utils/mappers.js';

import { authorize } from '../middleware/auth.js';
import { check } from '../utils/errors.js';
import { startCheckout, confirmCapture, checkoutStatus } from '../checkout.js';

const router = asyncRouter();

const ORDER_SELECT = `
  SELECT o.*, cu.name AS customer_name, cu.phone AS customer_phone, r.name AS restaurant_name,
         p.payment_method, p.payment_status,
         d.partner_id AS driver_id, du.name AS driver_name, du.phone AS driver_phone, du.avatar_url AS driver_avatar
  FROM orders o
  JOIN app_user cu ON cu.user_id = o.customer_id
  JOIN restaurant r ON r.restaurant_id = o.restaurant_id
  LEFT JOIN payment p ON p.order_id = o.order_id
  LEFT JOIN delivery d ON d.order_id = o.order_id
  LEFT JOIN app_user du ON du.user_id = d.partner_id
`;

const ITEMS_SELECT = `
  SELECT oi.order_id, oi.order_item_id, oi.quantity, oi.unit_price, oi.variant_name, oi.toppings_json, oi.special_instructions,
         mi.item_id, mi.restaurant_id, mi.name, mi.description, mi.price, mi.original_price, mi.image_url,
         mi.category, mi.is_veg, mi.rating, mi.review_count, mi.calories, mi.protein, mi.prep_time_minutes,
         mi.ingredients, mi.is_available, mi.is_popular, mi.is_bestseller, r.name AS restaurant_name
  FROM order_item oi
  JOIN menu_item mi ON mi.item_id = oi.item_id
  JOIN restaurant r ON r.restaurant_id = mi.restaurant_id
  WHERE oi.order_id = ANY($1::int[])
`;

const visible = "(p.payment_method='COD' OR p.payment_status='Paid' OR p.checkout_key IS NULL)";
const idOf = (value) => {
  const id = String(value).replace(/^ORD-/, '');
  check(/^\d{1,9}$/.test(id), 400, 'Invalid order number.');
  return Number(id);
};

async function list(user, id = null) {
  const where = [visible],
    params = [];
  function filter(column, value) {
    params.push(value);
    where.push(column + '=$' + params.length);
  }
  if (user.role === 'Customer') filter('o.customer_id', user.user_id);
  if (user.role === 'Staff') filter('o.restaurant_id', user.restaurant_id);
  if (user.role === 'DeliveryPartner') filter('d.partner_id', user.user_id);
  if (id !== null) filter('o.order_id', id);
  const { rows } = await query(
    ORDER_SELECT + ' WHERE ' + where.join(' AND ') + ' ORDER BY o.order_id DESC',
    params,
  );
  if (!rows.length) return [];
  const items = await query(ITEMS_SELECT + ' ORDER BY oi.order_item_id', [rows.map((o) => o.order_id)]);
  return rows.map((o) =>
    mapOrder(
      { ...o, otp: user.role === 'Customer' && o.order_status !== 'Delivered' ? o.otp : undefined },
      items.rows.filter((i) => i.order_id === o.order_id),
    ),
  );
}

router.get('/', authorize(), async (req, res) => res.json(await list(req.user)));
router.get('/:id', authorize(), async (req, res) => {
  const [order] = await list(req.user, idOf(req.params.id));
  check(order, 404, 'Order not found.');
  res.json(order);
});
// Keep the PR #2 client working during a rolling frontend deployment.
router.post(['/', '/checkout'], authorize('Customer'), async (req, res) => {
  res.json(await startCheckout(req.user.user_id, req.body));
});
router.post('/verify', authorize('Customer'), async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
  check(
    typeof razorpay_order_id === 'string' && typeof razorpay_payment_id === 'string',
    400,
    'Missing payment reference.',
  );
  res.json(
    await confirmCapture(
      { order_id: razorpay_order_id, id: razorpay_payment_id },
      req.user.user_id,
      razorpay_signature,
    ),
  );
});
router.get('/checkout/:key', authorize('Customer'), async (req, res) => {
  res.json(await checkoutStatus(req.user.user_id, req.params.key));
});

const previous = {
  Preparing: 'Placed',
  Cooking: 'Preparing',
  Packed: 'Cooking',
  'Out for Delivery': 'Packed',
};
router.patch('/:id/status', authorize('Staff'), async (req, res) => {
  const id = idOf(req.params.id),
    { status } = req.body;
  check(Object.hasOwn(previous, status), 400, 'Invalid kitchen action.');
  await transaction(async (c) => {
    const {
      rows: [o],
    } = await c.query(
      `SELECT o.* FROM orders o JOIN payment p USING(order_id)
      WHERE o.order_id=$1 AND o.restaurant_id=$2 AND ${visible} FOR UPDATE OF o`,
      [id, req.user.restaurant_id],
    );
    check(o, 404, 'Order not found.');
    if (o.order_status === status) return;
    check(o.order_status === previous[status], 409, 'Refresh the kitchen queue and check the current stage.');
    if (status === 'Out for Delivery') {
      const {
        rows: [existing],
      } = await c.query('SELECT partner_id FROM delivery WHERE order_id=$1', [id]);
      if (!existing?.partner_id) {
        const {
          rows: [driver],
        } = await c.query(
          `SELECT user_id FROM delivery_partner WHERE availability_status='Available' AND lower(service_city) = (SELECT lower(city) FROM restaurant WHERE restaurant_id=$1) ORDER BY user_id LIMIT 1 FOR UPDATE SKIP LOCKED`,
          [o.restaurant_id],
        );
        check(
          driver,
          409,
          'No rider is online and available. The order is packed. Retry handover when a rider is available.',
        );
        await c.query(
          `INSERT INTO delivery(order_id,partner_id) VALUES ($1,$2) ON CONFLICT(order_id) DO UPDATE SET partner_id=EXCLUDED.partner_id`,
          [id, driver.user_id],
        );
        await c.query("UPDATE delivery_partner SET availability_status='OnDelivery' WHERE user_id=$1", [
          driver.user_id,
        ]);
      }
    }
    await c.query('UPDATE orders SET order_status=$2 WHERE order_id=$1', [id, status]);
  });
  res.json((await list(req.user, id))[0]);
});

router.patch('/:id/complete-delivery', authorize('DeliveryPartner'), async (req, res) => {
  const id = idOf(req.params.id);
  const accepted = await transaction(async (c) => {
    const {
      rows: [o],
    } = await c.query(
      `SELECT o.* FROM orders o JOIN delivery d USING(order_id)
      WHERE o.order_id=$1 AND d.partner_id=$2 FOR UPDATE OF o`,
      [id, req.user.user_id],
    );
    check(o, 404, 'Assigned delivery not found.');
    check(o.order_status === 'Out for Delivery', 409, 'This order is not out for delivery.');
    check(
      !o.otp_retry_at || new Date(o.otp_retry_at) <= new Date(),
      429,
      'Too many attempts. Try again in five minutes.',
    );
    if (typeof req.body.otp !== 'string' || o.otp !== req.body.otp) {
      await c.query(
        `UPDATE orders SET otp_failures=(otp_failures+1)%5, otp_retry_at=CASE WHEN otp_failures>=4 THEN now()+interval '5 minutes' END WHERE order_id=$1`,
        [id],
      );
      return false;
    }
    await c.query("UPDATE orders SET order_status='Delivered' WHERE order_id=$1", [id]);
    await c.query(
      `UPDATE delivery_partner SET availability_status='Available' WHERE user_id=$1 AND NOT EXISTS
      (SELECT 1 FROM delivery d JOIN orders o USING(order_id) WHERE d.partner_id=$1 AND o.order_status NOT IN ('Delivered','Cancelled'))`,
      [req.user.user_id],
    );
    return true;
  });
  check(accepted, 400, 'Incorrect delivery code.');
  res.json({ success: true, order: (await list(req.user, id))[0] });
});
export default router;
