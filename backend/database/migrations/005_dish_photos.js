import { catalogImage } from '../catalogImages.js';
import { kitchens } from './002_city_menus.js';
import { menus } from './004_expand_menus.js';

// The original SQL seed has individual Unsplash IDs as well as the regional category photos.
const seedPhotos = [
  ["Hyderabad", "Bawarchi Biryani House", "Special Hyderabadi Mutton Dum Biryani", "1563379091339-03b21ab4a4f8"],
  ["Hyderabad", "Bawarchi Biryani House", "Chef Special Chicken Dum Biryani", "1633945274405-b6c8069047b0"],
  ["Hyderabad", "Bawarchi Biryani House", "Hot & Spicy Chicken Tandoori (Full)", "1599487488170-d11ec9c172f0"],
  ["Bengaluru", "Paradise Biryani", "Royal Subz-e-Paneer Dum Biryani", "1589301760014-d929f3979dbc"],
  ["Bengaluru", "Paradise Biryani", "Shahi Butter Chicken & Garlic Naan Combo", "1588166524941-3bf61a9c41db"],
  ["Bengaluru", "Meghana Foods & Biryani", "Meghana Boneless Chicken Biryani", "1626777552726-4a6b54c97e46"],
  ["Hyderabad", "Pista House Biryani & Haleem", "Signature Hyderabadi Haleem", "1546833999-b9f581a1996d"],
  ["Hyderabad", "Pista House Biryani & Haleem", "Shahi Double Ka Meetha & Gulab Jamun", "1601050690597-df0568f70950"],
];

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function photo(city, restaurant, dish, previous) {
  return { city, restaurant, dish, previous, url: `/menu/${slug(restaurant)}/${slug(dish)}.webp` };
}

export const dishPhotos = [
  ...seedPhotos.map(([city, restaurant, dish, id]) =>
    photo(city, restaurant, dish, `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`)),
  ...kitchens.flatMap(k => k.dishes.map(d => photo(k.city, k.name, d.name, catalogImage(d.photo)))),
  ...menus.flatMap(m => m.dishes.map(d => photo(m.city, m.restaurant, d.name, catalogImage(d.photo)))),
];

export async function updateDishPhotos(client) {
  const marker = await client.query(
    "INSERT INTO catalog_migration(name) VALUES ('005_dish_photos') ON CONFLICT DO NOTHING RETURNING name",
  );
  if (!marker.rowCount) return;
  await client.query(
    `UPDATE menu_item AS m SET image_url = p.url
     FROM jsonb_to_recordset($1::jsonb) AS p(city text, restaurant text, dish text, previous text, url text)
     JOIN restaurant r ON r.city = p.city AND r.name = p.restaurant
     WHERE m.restaurant_id = r.restaurant_id AND m.name = p.dish AND m.image_url = p.previous`,
    [JSON.stringify(dishPhotos)],
  );
}
