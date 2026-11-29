import { updateDishPhotos } from '../../database/migrations/005_dish_photos.js';
import { expandMenus } from '../../database/migrations/004_expand_menus.js';
import { addCityMenus } from '../../database/migrations/002_city_menus.js';
import { readFile } from 'node:fs/promises';
import { pool, transaction } from '../db.js';

const sql = (name) => readFile(new URL('../../database/' + name, import.meta.url), 'utf8');
try {
  await transaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock(hashtext('hungryhub.schema'))");
    if (process.argv.includes('--init')) {
      const {
        rows: [r],
      } = await client.query("SELECT to_regclass('public.app_user') AS existing");
      if (!r.existing) {
        await client.query(await sql('schema.sql'));
        await client.query(await sql('seed.sql'));
      }
    }
    await client.query(await sql('migrations/001_checkout.sql'));
    await addCityMenus(client);
    await expandMenus(client);
    await updateDishPhotos(client);
    await client.query(await sql('migrations/006_portal_signup.sql'));
    await client.query(await sql("migrations/003_password_recovery.sql"));
  });
  console.log('HungryHub schema is ready.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
