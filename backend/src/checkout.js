import { createHash, createHmac, timingSafeEqual, randomInt } from 'node:crypto';
import { query, transaction } from './db.js';
import { check } from './utils/errors.js';

const cents = (value) => Math.round(Number(value) * 100);
const money = (value) => (value / 100).toFixed(2);
export function signatureMatches(payload, signature, secret) {
  if (!secret || typeof signature !== 'string' || !/^[a-f\d]{64}$/i.test(signature)) return false;
  return timingSafeEqual(
    createHmac('sha256', secret).update(payload).digest(),
    Buffer.from(signature, 'hex'),
  );
}

function gatewayConfig() {
  const { RAZORPAY_KEY_ID: key, RAZORPAY_KEY_SECRET: secret, RAZORPAY_WEBHOOK_SECRET: webhook } = process.env;
  check(
    key?.startsWith('rzp_test_') && secret && webhook,
    503,
    'Online test payments are unavailable. Contact the restaurant or select cash on delivery.',
  );
  return { key, secret };
}

async function gateway(path, body) {
  const { key, secret } = gatewayConfig();
  let response;
  try {
    response = await fetch('https://api.razorpay.com/v1/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Basic ' + Buffer.from(key + ':' + secret).toString('base64'),
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    check(false, 503, 'Razorpay is taking longer than expected. Retry this checkout.');
  }
  check(response.ok, 502, 'Razorpay could not complete this request. Retry this checkout.');
  return response.json();
}

function normalize(b) {
  check(['Razorpay', 'COD'].includes(b.method), 400, 'Choose a supported payment method.');
  check(
    typeof b.key === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(b.key),
    400,
    'Missing checkout reference.',
  );
  const addressLine = b.address?.addressLine?.trim?.(),
    city = b.address?.city?.trim?.(),
    zip = b.address?.zipCode?.trim?.();
  check(
    addressLine?.length >= 5 && addressLine.length <= 150 && city && city.length <= 50 && /^\d{6}$/.test(zip),
    400,
    'Enter the full delivery address, city and six-digit PIN.',
  );
  check(
    Array.isArray(b.items) && b.items.length && b.items.length <= 50,
    400,
    'Choose between 1 and 50 cart lines.',
  );
  const items = b.items.map((line) => {
    check(
      line &&
        /^\d{1,9}$/.test(line.itemId) &&
        Number.isInteger(line.quantity) &&
        line.quantity >= 1 &&
        line.quantity <= 99,
      400,
      'Invalid dish or quantity.',
    );
    const toppings = line.toppingIds ?? [];
    check(
      Array.isArray(toppings) &&
        toppings.length <= 30 &&
        toppings.every((x) => /^\d{1,9}$/.test(x)) &&
        new Set(toppings.map(String)).size === toppings.length,
      400,
      'Invalid toppings.',
    );
    check(!line.variantId || /^\d{1,9}$/.test(line.variantId), 400, 'Invalid variant.');
    check(
      !line.notes || (typeof line.notes === 'string' && line.notes.length <= 255),
      400,
      'Shorten the kitchen instructions.',
    );
    return {
      itemId: Number(line.itemId),
      quantity: line.quantity,
      variantId: Number(line.variantId) || null,
      toppingIds: toppings.map(Number).sort((a, b) => a - b),
      notes: line.notes || null,
    };
  });
  return {
    items,
    method: b.method,
    addressLine,
    city,
    zip,
    coupon: b.coupon || null,
    expected: b.expectedAmount,
  };
}

async function quote(c, input) {
  let subtotal = 0,
    restaurantId,
    freeDelivery;
  const lines = [];
  for (const line of input.items) {
    const {
      rows: [food],
    } = await c.query(
      `SELECT m.*, r.delivery_time_text, r.is_free_delivery, r.city FROM menu_item m JOIN restaurant r USING(restaurant_id)
       WHERE item_id=$1 AND is_available AND is_open AND is_active`,
      [line.itemId],
    );
    check(food, 409, 'A dish is unavailable. Update your cart.');
    check(
      food.city.toLowerCase() === input.city.toLowerCase(),
      400,
      'This restaurant delivers within ' + food.city + '.',
    );
    freeDelivery = food.is_free_delivery;
    restaurantId ??= food.restaurant_id;
    check(restaurantId === food.restaurant_id, 400, 'Choose dishes from one restaurant per order.');
    let price = cents(food.price),
      variantName = null;
    if (line.variantId) {
      const {
        rows: [v],
      } = await c.query('SELECT * FROM food_variant WHERE item_id=$1 AND variant_id=$2', [
        line.itemId,
        line.variantId,
      ]);
      check(v, 409, 'A dish option has changed.');
      variantName = v.name;
      price += cents(v.price_extra);
    }
    const { rows: tops } = await c.query(
      'SELECT * FROM food_topping WHERE item_id=$1 AND topping_id=ANY($2::int[])',
      [line.itemId, line.toppingIds],
    );
    check(tops.length === line.toppingIds.length, 409, 'A topping has changed.');
    for (const t of tops) price += cents(t.price);
    subtotal += price * line.quantity;
    lines.push({
      ...line,
      price,
      variantName,
      toppings: tops.map((t) => ({ id: String(t.topping_id), name: t.name, price: Number(t.price) })),
      eta: food.delivery_time_text,
    });
  }
  let discount = 0;
  if (input.coupon) {
    const {
      rows: [coupon],
    } = await c.query('SELECT * FROM coupon WHERE code=$1', [input.coupon]);
    check(coupon && subtotal >= cents(coupon.min_order), 409, 'Remove the ineligible coupon and retry.');
    discount = Math.min(Math.round((subtotal * coupon.discount_percent) / 100), cents(coupon.max_discount));
  }
  const tax = Math.round(subtotal * 0.09),
    fee = freeDelivery || subtotal > 35000 ? 0 : 3000;
  const amount = subtotal + tax + fee - discount;
  check(
    subtotal < 100000000 && amount > 0 && amount < 100000000,
    400,
    'Order total is outside the supported range.',
  );
  check(amount === input.expected, 409, 'Prices changed. Refresh the menu and review your cart.');
  return { restaurantId, lines, subtotal, tax, fee, discount, amount };
}

function session(p) {
  return {
    orderId: 'ORD-' + p.order_id,
    confirmed: p.payment_method === 'COD' || p.payment_status === 'Paid',
    gatewayOrder: p.gateway_order,
    amount: cents(p.amount),
    currency: 'INR',
    keyId: p.gateway_order ? gatewayConfig().key : undefined,
  };
}

export async function startCheckout(customerId, body) {
  const input = normalize(body);
  const hash = createHash('sha256').update(JSON.stringify(input)).digest('hex');
  return transaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(hashtext($1))', [body.key]);
    const {
      rows: [previous],
    } = await c.query(
      'SELECT p.*,o.customer_id FROM payment p JOIN orders o USING(order_id) WHERE checkout_key=$1',
      [body.key],
    );
    if (previous) {
      check(
        previous.customer_id === customerId && previous.request_hash === hash,
        409,
        'This checkout reference is already in use.',
      );
      return session(previous);
    }
    const q = await quote(c, input);
    const {
      rows: [order],
    } = await c.query(
      `INSERT INTO orders(customer_id,restaurant_id,items_total,tax_amount,delivery_charge,discount_amount,grand_total,delivery_address_line,delivery_city,delivery_zip,estimated_delivery_time,otp)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING order_id`,
      [
        customerId,
        q.restaurantId,
        money(q.subtotal),
        money(q.tax),
        money(q.fee),
        money(q.discount),
        money(q.amount),
        input.addressLine,
        input.city,
        input.zip,
        q.lines[0].eta,
        String(randomInt(1000, 10000)),
      ],
    );
    for (const line of q.lines) {
      await c.query(
        `INSERT INTO order_item(order_id,item_id,quantity,unit_price,variant_name,toppings_json,special_instructions) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [
          order.order_id,
          line.itemId,
          line.quantity,
          money(line.price),
          line.variantName,
          JSON.stringify(line.toppings),
          line.notes,
        ],
      );
    }
    let gatewayOrder = null;
    if (input.method === 'Razorpay') {
      const remote = await gateway('orders', { amount: q.amount, currency: 'INR', receipt: body.key });
      check(
        remote.id && remote.amount === q.amount && remote.currency === 'INR',
        502,
        'Invalid gateway order.',
      );
      gatewayOrder = remote.id;
    }
    const {
      rows: [payment],
    } = await c.query(
      `INSERT INTO payment(order_id,amount,payment_method,checkout_key,request_hash,gateway_order) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [order.order_id, money(q.amount), input.method, body.key, hash, gatewayOrder],
    );
    return session(payment);
  });
}

export async function confirmCapture(entity, customerId, proof) {
  return transaction(async (c) => {
    const {
      rows: [p],
    } = await c.query(
      'SELECT p.*,o.customer_id FROM payment p JOIN orders o USING(order_id) WHERE gateway_order=$1 FOR UPDATE OF p',
      [entity.order_id],
    );
    check(p && (customerId === null || customerId === p.customer_id), 404, 'Checkout not found.');
    if (customerId !== null) {
      check(
        signatureMatches(p.gateway_order + '|' + entity.id, proof, gatewayConfig().secret),
        400,
        'Payment signature could not be verified.',
      );
    }
    if (p.payment_status === 'Paid') {
      check(p.gateway_payment === entity.id, 409, 'Payment reference differs from the confirmed payment.');
      return session(p);
    }
    const payment = customerId === null ? entity : await gateway('payments/' + encodeURIComponent(entity.id));
    check(
      payment.id === entity.id &&
        payment.order_id === p.gateway_order &&
        payment.currency === 'INR' &&
        payment.amount === cents(p.amount),
      409,
      'Payment details do not match the order.',
    );
    check(
      payment.status === 'captured',
      409,
      'Payment capture is pending. Check order status before paying again.',
    );
    const {
      rows: [paid],
    } = await c.query(
      "UPDATE payment SET payment_status='Paid',gateway_payment=$2 WHERE order_id=$1 RETURNING *",
      [p.order_id, entity.id],
    );
    return session(paid);
  });
}

export async function checkoutStatus(customerId, key) {
  check(/^[a-f0-9-]{36}$/i.test(key), 400, 'Invalid checkout reference.');
  const {
    rows: [p],
  } = await query(
    'SELECT p.* FROM payment p JOIN orders o USING(order_id) WHERE checkout_key=$1 AND customer_id=$2',
    [key, customerId],
  );
  check(p, 404, 'Checkout not found.');
  if (p.gateway_order && p.payment_status !== 'Paid') {
    const result = await gateway('orders/' + encodeURIComponent(p.gateway_order) + '/payments');
    const captured = result.items?.find((x) => x.status === 'captured' && x.order_id === p.gateway_order);
    if (captured) return confirmCapture(captured, null);
    check(
      !result.items?.some((x) => x.status === 'authorized'),
      409,
      'Payment authorization received. Check again after capture.',
    );
  }
  return session(p);
}

export async function webhook(req, res, next) {
  try {
    check(
      Buffer.isBuffer(req.body) &&
        signatureMatches(req.body, req.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET),
      400,
      'Invalid webhook signature.',
    );
    const event = JSON.parse(req.body);
    if (event.event === 'payment.captured') {
      const payment = event.payload?.payment?.entity;
      check(payment?.id && payment.order_id, 400, 'Missing payment data.');
      await confirmCapture(payment, null);
    }
    res.sendStatus(200);
  } catch (err) {
    next(err);
  }
}
