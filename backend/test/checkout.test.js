import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID, createHmac, createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { dishPhotos, updateDishPhotos } from '../database/migrations/005_dish_photos.js';
import { expandMenus } from '../database/migrations/004_expand_menus.js';
import { addCityMenus } from '../database/migrations/002_city_menus.js';
import bcrypt from 'bcryptjs';

// Use an isolated schema on a disposable test database. All HTTP traffic to
// Razorpay goes through this fixture; other fetch calls exercise the Express API.
test('HungryHub account, payment and delivery lifecycle', async (t) => {
  assert.ok(process.env.TEST_DATABASE_URL, 'Set TEST_DATABASE_URL to a disposable PostgreSQL database.');
  const schema = 'hh_test_' + randomUUID().replaceAll('-', '');
  const admin = new pg.Client({ connectionString: process.env.TEST_DATABASE_URL });
  await admin.connect();
  await admin.query('CREATE SCHEMA ' + schema);
  t.after(async () => {
    await admin.query('DROP SCHEMA ' + schema + ' CASCADE');
    await admin.end();
  });
  const url = new URL(process.env.TEST_DATABASE_URL);
  url.searchParams.set('options', '-c search_path=' + schema);
  Object.assign(process.env, {
    DATABASE_URL: url.toString(),
    JWT_SECRET: 'integration-test-only-secret-material-42',
    RAZORPAY_KEY_ID: 'rzp_test_fixture',
    RAZORPAY_KEY_SECRET: 'integration-secret',
    RAZORPAY_WEBHOOK_SECRET: 'event-secret',
  });
  const { pool } = await import('../src/db.js');
  t.after(() => pool.end());
  for (const name of [
    'schema.sql',
    'migrations/006_portal_signup.sql',
    'seed.sql',
    'migrations/003_password_recovery.sql',
    'migrations/003_password_recovery.sql',
    'migrations/001_checkout.sql',
    'migrations/001_checkout.sql',
  ]) {
    await pool.query(await readFile(new URL('../database/' + name, import.meta.url), 'utf8'));
  }
  await t.test('city menus cover every seeded kitchen and preserve edits on repeat deployment', async () => {
    const { transaction } = await import('../src/db.js');
    await transaction(addCityMenus);
    const counts = await pool.query(
      'SELECT r.city, r.restaurant_id, count(m.item_id)::int AS dishes FROM restaurant r LEFT JOIN menu_item m USING(restaurant_id) GROUP BY r.restaurant_id',
    );
    assert.equal(new Set(counts.rows.map(r => r.city)).size, 7);
    assert.equal(counts.rowCount, 16);
    assert.ok(counts.rows.every(r => r.dishes >= 3));
    await pool.query("UPDATE menu_item SET price=123 WHERE name='Puneri Misal Pav'");
    await transaction(addCityMenus);
    const item = await pool.query("SELECT price FROM menu_item WHERE name='Puneri Misal Pav'");
    assert.equal(item.rowCount, 1);
    assert.equal(Number(item.rows[0].price), 123);
  });
  await t.test('menu expansion fills each kitchen to eleven distinct dishes and runs only once', async () => {
    const { transaction } = await import('../src/db.js');
    await transaction(expandMenus);
    const { rows } = await pool.query(`
      SELECT restaurant_id, count(*)::int AS total, count(DISTINCT lower(name))::int AS names,
             count(*) FILTER (WHERE is_available)::int AS available
      FROM menu_item GROUP BY restaurant_id`);
    assert.equal(rows.length, 16);
    assert.ok(rows.every(r => r.total === 11 && r.names === 11 && r.available === 11));
    const dish = await pool.query("SELECT * FROM menu_item JOIN restaurant USING(restaurant_id) WHERE menu_item.name='Ven Pongal'");
    assert.equal(dish.rows[0].city, 'Chennai');
    assert.equal(dish.rows[0].is_veg, true);
    assert.deepEqual(dish.rows[0].ingredients, ['Rice', 'Moong dal', 'Pepper']);
    await pool.query("UPDATE menu_item SET price=132 WHERE name='Ven Pongal'");
    await transaction(expandMenus);
    const after = await pool.query("SELECT price FROM menu_item WHERE name='Ven Pongal'");
    assert.equal(after.rowCount, 1);
    assert.equal(Number(after.rows[0].price), 132);
    const original = await pool.query("SELECT price FROM menu_item WHERE name='Puneri Misal Pav'");
    assert.equal(Number(original.rows[0].price), 123);
  });
  await t.test('each catalog dish has its own image and staff photos survive migration', async () => {
    const { transaction } = await import('../src/db.js');
    const photosRoot = new URL('../../HungryHub-Online-Food-Ordering-System--main/public/', import.meta.url);
    const hashes = new Set();
    for (const { url } of dishPhotos) {
      const bytes = await readFile(new URL(url.slice(1), photosRoot));
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', url);
      const hash = createHash('sha256').update(bytes).digest('hex');
      assert.ok(!hashes.has(hash), 'Duplicate menu image: ' + url);
      hashes.add(hash);
    }

    const custom = 'https://kitchen.example/ven-pongal.jpg';
    await pool.query("UPDATE menu_item SET image_url=$1 WHERE name='Ven Pongal'", [custom]);
    await transaction(updateDishPhotos);
    await transaction(updateDishPhotos);
    const { rows } = await pool.query('SELECT image_url FROM menu_item');
    const catalogUrls = new Set(dishPhotos.map(p => p.url));
    assert.ok(rows.some(r => r.image_url === custom));
    assert.equal(new Set(rows.map(r => r.image_url)).size, rows.length);
    assert.ok(rows.every(r => r.image_url === custom || catalogUrls.has(r.image_url)));
  });

  const { app } = await import('../src/server.js');
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = 'http://127.0.0.1:' + server.address().port + '/api';
  const sentMail = [];
  const http = globalThis.fetch,
    payments = new Map(),
    gatewayOrders = [];
  t.mock.method(globalThis, 'fetch', async (path, init) => {
    if (path === 'https://api.resend.com/emails') {
      sentMail.push(JSON.parse(init.body));
      return Response.json({ id: 'local-test' });
    }
    if (!String(path).startsWith('https://api.razorpay.com/v1/')) return http(path, init);
    if (path.endsWith('/orders') && init.method === 'POST') {
      const o = { ...JSON.parse(init.body), id: 'order_' + randomUUID() };
      gatewayOrders.push(o);
      return Response.json(o);
    }
    if (path.endsWith('/payments'))
      return Response.json({ items: [...payments.values()].filter((p) => path.includes(p.order_id)) });
    return Response.json(payments.get(path.split('/').pop()));
  });
  async function call(path, token, method = 'GET', body, want = 200) {
    const res = await http(base + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body && JSON.stringify(body),
    });
    const result = res.status === 204 ? undefined : await res.json();
    assert.equal(res.status, want, method + ' ' + path + ' ' + JSON.stringify(result));
    return result;
  }
  await t.test('readiness follows the checkout schema and leaves liveness available', async () => {
    const ready = { status: 'ready', checkoutApiVersion: 1 };
    assert.deepEqual(await call('/ready'), ready);
    await pool.query('ALTER TABLE payment RENAME COLUMN gateway_order TO not_yet_migrated');
    try {
      assert.deepEqual(await call('/ready', null, 'GET', undefined, 503), {
        status: 'unavailable', checkoutApiVersion: 1,
      });
      assert.deepEqual(await call('/health'), { status: 'ok' });
    } finally {
      await pool.query('ALTER TABLE payment RENAME COLUMN not_yet_migrated TO gateway_order');
    }
    assert.deepEqual(await call('/ready'), ready);
    await call('/orders/checkout', null, 'POST', {}, 401);
  });
  await t.test('signup stores portal details and sign-in checks the selected role', async () => {
    const { issueInvitation } = await import('../src/portalAccounts.js');
    const profiles = {
      customer: { addressLine: 'Test Street', city: 'Pune', zipCode: '411001' },
      staff: { designation: 'Line cook' },
      driver: { serviceCity: 'Pune', vehicleType: 'Scooter', vehicleNumber: 'TEST-01' },
      admin: { team: 'Support' },
    };
    for (const [role, details] of Object.entries(profiles)) {
      const email = role + '@portal.test';
      const password = 'portal-test-password';
      const invitation = role === 'customer' ? undefined : await issueInvitation(pool, role, email, role === 'staff' ? 1 : undefined);
      const body = { name: 'Test member', phone: '9000000000', role, email, password, invitation, ...details };
      if (role === 'staff') {
        await call('/auth/register', null, 'POST', { ...body, email: 'another@portal.test' }, 403);
        await call('/auth/register', null, 'POST', { ...body, role: 'admin' }, 403);
        await call('/auth/register', null, 'POST', { ...body, designation: '' }, 400);
      }
      const { user } = await call('/auth/register', null, 'POST', body, 201);
      assert.equal(user.role, role);
      const saved = await call('/auth/login', null, 'POST', { role, email, password });
      assert.equal(saved.user.id, user.id);
      await call('/auth/login', null, 'POST', { role: role === 'customer' ? 'admin' : 'customer', email, password }, 403);
      if (invitation) await call('/auth/register', null, 'POST', body, 403);
      if (role === 'customer') assert.equal(user.addresses[0].zipCode, details.zipCode);
      if (role === 'staff') {
        assert.equal(user.restaurantId, '1');
        assert.equal((await pool.query('SELECT designation FROM staff WHERE user_id=$1', [user.id])).rows[0].designation, details.designation);
      }
      if (role === 'driver') {
        assert.equal(user.serviceCity, details.serviceCity);
        assert.equal((await pool.query('SELECT vehicle_number FROM delivery_partner WHERE user_id=$1', [user.id])).rows[0].vehicle_number, details.vehicleNumber);
      }
      if (role === 'admin') assert.equal((await pool.query('SELECT team FROM admin_user WHERE user_id=$1', [user.id])).rows[0].team, details.team);
    }
  });
  await t.test('eight-character passwords and single-use recovery revoke existing sessions', async () => {
    const email = 'recover@example.test';
    const input = { name: 'Recovery test', phone: '9990000111', email, includeRecoveryCode: true };
    await call('/auth/register', null, 'POST', { ...input, password: '1234567' }, 400);
    const original = await call('/auth/register', null, 'POST', { ...input, password: 'eight-01' }, 201);
    assert.ok(original.recoveryCode);
    const signin = await call('/auth/login', null, 'POST', { email, password: 'eight-01', includeRecoveryCode: true });
    assert.equal(signin.recoveryCode, undefined);
    const reset = { email, code: original.recoveryCode, password: 'eight-02' };
    await call('/auth/reset-password', null, 'POST', { ...reset, email: 'other@example.test' }, 400);
    await call('/auth/reset-password', null, 'POST', { ...reset, password: '1234567' }, 400);
    const results = await Promise.all([1, 2].map(() => http(base + '/auth/reset-password', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(reset),
    })));
    assert.deepEqual(results.map(r => r.status).sort(), [204, 400]);
    await call('/auth/me', original.token, 'GET', undefined, 401);
    await call('/auth/login', null, 'POST', { email, password: 'eight-01' }, 401);
    const next = await call('/auth/login', null, 'POST', { email, password: 'eight-02', includeRecoveryCode: true });
    assert.ok(next.recoveryCode && next.recoveryCode !== original.recoveryCode);

    process.env.RESEND_API_KEY = 'fixture';
    process.env.PASSWORD_RESET_FROM = 'test@example.test';
    try {
      const unknown = await call('/auth/forgot-password', null, 'POST', { email: 'unknown@example.test' }, 202);
      const known = await call('/auth/forgot-password', null, 'POST', { email }, 202);
      assert.deepEqual(known, unknown);
      await call('/auth/forgot-password', null, 'POST', { email }, 202);
      assert.equal(sentMail.length, 1);
      const code = sentMail[0].text.split('\n\n')[1];
      assert.deepEqual(sentMail[0].to, [email]);
      await pool.query("UPDATE app_user SET reset_code_expires_at=now()-interval '1 minute' WHERE email=$1", [email]);
      await call('/auth/reset-password', null, 'POST', { ...reset, code }, 400);
      await call('/auth/forgot-password', null, 'POST', { email }, 202);
      await call('/auth/reset-password', null, 'POST', { ...reset, code: sentMail[1].text.split('\n\n')[1] }, 204);
      await call('/auth/reset-password', null, 'POST', { ...reset, code: next.recoveryCode }, 400);
    } finally { delete process.env.RESEND_API_KEY; delete process.env.PASSWORD_RESET_FROM; }
  });
  const password = 'integration-password-only';
  async function customer(email) {
    return call(
      '/auth/register',
      null,
      'POST',
      { email, name: 'Test Customer', phone: '9990000111', password },
      201,
    );
  }
  const customerA = await customer('one@example.test'),
    customerB = await customer('two@example.test');
  const auth = { customer: customerA.token };
  const hash = await bcrypt.hash(password, 4);
  for (const [role, subtype] of [
    ['Admin', 'admin_user'],
    ['DeliveryPartner', 'delivery_partner'],
    ['Staff', 'staff'],
  ]) {
    const email = role.toLowerCase() + '@example.test';
    const {
      rows: [u],
    } = await pool.query(
      'INSERT INTO app_user(name,email,phone,password_hash,role) VALUES ($1,$2,$3,$4,$1) RETURNING user_id',
      [role, email, '9990000111', hash],
    );
    if (role === 'Staff')
      await pool.query('INSERT INTO staff(user_id,restaurant_id) VALUES ($1,1)', [u.user_id]);
    else await pool.query('INSERT INTO ' + subtype + '(user_id) VALUES ($1)', [u.user_id]);
    auth[role] = (await call('/auth/login', null, 'POST', { email, password })).token;
  }
  await t.test('all four role sessions restore and private routes enforce access', async () => {
    for (const [role, token] of Object.entries(auth)) {
      const me = await call('/auth/me', token);
      assert.equal(
        me.role,
        { Admin: 'admin', Staff: 'staff', DeliveryPartner: 'driver', customer: 'customer' }[role],
      );
    }
    await call('/auth/login', null, 'POST', { email: 'ONE@EXAMPLE.TEST', password });
    await call('/auth/login', null, 'POST', { email: 'one@example.test', password: 'wrong' }, 401);
    await call('/auth/register', null, 'POST', { role: 'admin' }, 403);
    await call('/users', auth.customer, 'GET', undefined, 403);
    await call('/orders', null, 'GET', undefined, 401);
    await call('/users', auth.Admin);
  });
  const riderProfile = await call('/auth/me', auth.DeliveryPartner);
  await call('/users/drivers/' + riderProfile.id + '/status', auth.DeliveryPartner, 'PATCH', {
    status: 'Available',
    city: 'Hyderabad',
  });
  const catalog = await call('/food-items');
  const food = catalog.find((f) => f.restaurantId === '1' && f.isAvailable);
  const price = Math.round(food.price * 100);
  const restaurants = await call('/restaurants');
  const restaurant = restaurants.find((r) => r.id === food.restaurantId);
  const amount = price + Math.round(price * 0.09) + (restaurant.isFreeDelivery || price > 35000 ? 0 : 3000);
  const input = () => ({
    key: randomUUID(),
    method: 'Razorpay',
    expectedAmount: amount,
    items: [{ itemId: food.id, quantity: 1 }],
    address: { addressLine: '101 Test Road', city: 'Hyderabad', zipCode: '500001' },
  });
  let session, checkoutInput, entity;
  const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('hex');
  const proof = () => ({
    razorpay_order_id: entity.order_id,
    razorpay_payment_id: entity.id,
    razorpay_signature: sign(entity.order_id + '|' + entity.id, process.env.RAZORPAY_KEY_SECRET),
  });
  async function event(payment, valid = true) {
    const body = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: payment } } });
    const response = await http(base + '/payments/webhook', {
      method: 'POST',
      body,
      headers: {
        'Content-Type': 'application/json',
        'x-razorpay-signature': valid ? sign(body, process.env.RAZORPAY_WEBHOOK_SECRET) : '',
      },
    });
    return response.status;
  }
  await t.test(
    'server prices the menu and returns one gateway order for concurrent checkout retries',
    async () => {
      await call('/orders', auth.customer, 'POST', { ...input(), expectedAmount: 1 }, 409);
      await call(
        '/orders',
        auth.customer,
        'POST',
        { ...input(), items: [{ itemId: food.id, quantity: -1 }] },
        400,
      );
      checkoutInput = input();
      const result = await Promise.all(
        ['/orders/checkout', '/orders'].map((path) => call(path, auth.customer, 'POST', checkoutInput)),
      );
      [session] = result;
      assert.deepEqual(result[0], result[1]);
      assert.equal(gatewayOrders.length, 1);
      assert.equal(session.amount, amount);
      assert.deepEqual(await call('/orders', auth.Staff), []);
      await call('/orders/' + session.orderId, customerB.token, 'GET', undefined, 404);
      await call('/orders', auth.customer, 'POST', { ...checkoutInput, method: 'COD' }, 409);
    },
  );
  await t.test(
    'failed payments stay out of kitchen queues and can be retried with the same checkout',
    async () => {
      const failed = {
        id: 'pay_declined',
        order_id: session.gatewayOrder,
        amount,
        currency: 'INR',
        status: 'failed',
      };
      payments.set(failed.id, failed);
      assert.equal((await call('/orders/checkout/' + checkoutInput.key, auth.customer)).confirmed, false);
      assert.equal(
        (await call('/orders', auth.customer, 'POST', checkoutInput)).gatewayOrder,
        session.gatewayOrder,
      );
      assert.deepEqual(await call('/orders', auth.Staff), []);
    },
  );
  await t.test('capture is required and callback and webhook are idempotent', async () => {
    entity = {
      id: 'pay_fixture',
      order_id: session.gatewayOrder,
      amount,
      currency: 'INR',
      status: 'authorized',
    };
    payments.set(entity.id, entity);
    await call('/orders/verify', auth.customer, 'POST', proof(), 409);
    await call('/orders/verify', customerB.token, 'POST', proof(), 404);
    assert.equal(await event(entity, false), 400);
    entity.status = 'captured';
    assert.equal(await event({ ...entity, amount: amount + 1 }), 409);
    await call('/orders/verify', auth.customer, 'POST', { ...proof(), razorpay_signature: '' }, 400);
    const [verified, webhook] = await Promise.all([
      call('/orders/verify', auth.customer, 'POST', proof()),
      event(entity),
    ]);
    assert.equal(verified.confirmed, true);
    assert.equal(webhook, 200);
    assert.equal(await event(entity), 200);
    assert.equal((await call('/orders', auth.Staff)).length, 1);
    assert.deepEqual(await call('/orders', customerB.token), []);
  });
  await t.test('kitchen handover and customer OTP complete only the assigned delivery', async () => {
    const path = '/orders/' + session.orderId;
    for (const status of ['Preparing', 'Cooking', 'Packed', 'Out for Delivery']) {
      const updated = await call(path + '/status', auth.Staff, 'PATCH', { status });
      assert.equal(updated.otp, undefined);
    }
    const otherStaff = await pool.query(
      "INSERT INTO app_user(name,email,phone,password_hash,role) VALUES ('Second kitchen','second@staff.test','9990000000',$1,'Staff') RETURNING user_id",
      [hash],
    );
    await pool.query('INSERT INTO staff(user_id,restaurant_id) VALUES ($1,2)', [otherStaff.rows[0].user_id]);
    const outsider = (await call('/auth/login', null, 'POST', { email: 'second@staff.test', password }))
      .token;
    await call(path, outsider, 'GET', undefined, 404);
    await call(path + '/status', outsider, 'PATCH', { status: 'Packed' }, 404);
    const rider = await call(path, auth.DeliveryPartner);
    assert.equal(rider.otp, undefined);
    const { otp } = await call(path, auth.customer);
    await call(
      path + '/complete-delivery',
      auth.DeliveryPartner,
      'PATCH',
      { otp: otp === '1111' ? '2222' : '1111' },
      400,
    );
    const delivered = await call(path + '/complete-delivery', auth.DeliveryPartner, 'PATCH', { otp });
    assert.equal(delivered.order.status, 'Delivered');
    assert.equal(delivered.order.paymentStatus, 'Paid');
  });
  await t.test(
    'webhook-only capture and provider reconciliation recover a lost browser callback',
    async () => {
      for (const route of ['webhook', 'status']) {
        const b = input(),
          s = await call('/orders', auth.customer, 'POST', b);
        const payment = { ...entity, order_id: s.gatewayOrder, id: 'pay_' + route };
        payments.set(payment.id, payment);
        if (route === 'webhook') assert.equal(await event(payment), 200);
        const status = await call('/orders/checkout/' + b.key, auth.customer);
        assert.equal(status.confirmed, true);
        assert.equal((await call('/orders/' + s.orderId, auth.customer)).paymentStatus, 'Paid');
      }
    },
  );
  await t.test(
    'cash orders stay unpaid until handover, and unavailable gateways never mark online orders paid',
    async () => {
      const cash = await call('/orders', auth.customer, 'POST', { ...input(), method: 'COD' });
      assert.equal((await call('/orders/' + cash.orderId, auth.customer)).paymentStatus, 'Pending');
      for (const status of ['Preparing', 'Cooking', 'Packed', 'Out for Delivery'])
        await call('/orders/' + cash.orderId + '/status', auth.Staff, 'PATCH', { status });
      const { otp } = await call('/orders/' + cash.orderId, auth.customer);
      assert.equal(
        (await call('/orders/' + cash.orderId + '/complete-delivery', auth.DeliveryPartner, 'PATCH', { otp }))
          .order.paymentStatus,
        'Paid',
      );
      delete process.env.RAZORPAY_KEY_SECRET;
      await call('/orders', auth.customer, 'POST', input(), 503);
    },
  );
});
