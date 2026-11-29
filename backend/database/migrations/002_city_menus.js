// Add the regional sample catalog once. The caller holds the schema lock and transaction.
// Existing kitchens are matched by city and name, never by a seed's serial ID.
const biryani = 'Biryani (Most Popular)';
const north = 'North Indian';
const south = 'South Indian';
const sweets = 'Desserts & Drinks';
const street = 'Street Food';
const regional = 'Regional Meals';

const photos = {
  rice: '1563379091339-03b21ab4a4f8',
  curry: '1585937421612-70a008356fbe',
  grill: '1599487488170-d11ec9c172f0',
  snack: '1601050690597-df0568f70950',
  dosa: '1668236543090-82eba5ee5976',
  coffee: '1509042239860-f550ce710b93',
  dessert: '1488477181946-6428a0291777',
  pizza: '1513104890138-7c749659a591',
};
const image = (kind) => 'https://images.unsplash.com/photo-' + photos[kind] + '?auto=format&fit=crop&w=800&q=80';
const dish = (name, category, price, isVeg, photo, description) => ({ name, category, price, isVeg, photo, description });
const existing = (city, name, dishes) => ({ city, name, dishes });
const kitchen = (city, name, area, cuisine, price, photo, dishes) => ({ city, name, area, cuisine, price, photo, dishes });

const kitchens = [
  existing('Hyderabad', 'Bawarchi Biryani House', [
    dish('Bagara Rice & Mirchi Salan', regional, 189, true, 'rice', 'Spiced rice with long green chillies in a sesame and peanut gravy.'),
    dish('Chicken Seekh Plate', north, 245, false, 'grill', 'Charcoal-grilled chicken skewers with onion rings and mint chutney.'),
    dish('Khatti Dal Lunch Bowl', regional, 159, true, 'curry', 'Tamarind dal over rice, finished with a garlic tempering.'),
  ]),
  existing('Bengaluru', 'Paradise Biryani', [
    dish('Egg Masala Dum Biryani', biryani, 215, false, 'rice', 'Spiced eggs tucked into basmati rice with browned onions.'),
    dish('Achari Paneer Skewers', north, 239, true, 'grill', 'Pickle-spiced paneer, peppers and onions roasted in the tandoor.'),
    dish('Dal Makhani & Roti', north, 209, true, 'curry', 'Slow-cooked black lentils with two whole-wheat rotis.'),
  ]),
  existing('Bengaluru', 'Meghana Foods & Biryani', [
    dish('Gongura Chicken Rice', regional, 259, false, 'rice', 'Chicken simmered with tangy sorrel leaves over steamed rice.'),
    dish('Andhra Pappu Meal', south, 179, true, 'curry', 'Tomato dal with rice, seasonal vegetables and pickle.'),
    dish('Curry Leaf Mushroom Fry', south, 199, true, 'grill', 'Peppered mushrooms tossed with curry leaves and shallots.'),
  ]),
  existing('Hyderabad', 'Pista House Biryani & Haleem', [
    dish('Zafrani Chicken Pulao', biryani, 269, false, 'rice', 'Saffron-scented chicken rice with toasted onions and raita.'),
    dish('Apricot Qubani', sweets, 119, true, 'dessert', 'Stewed apricots served chilled with cream.'),
    dish('Irani Chai & Osmania Biscuits', sweets, 85, true, 'snack', 'Slow-brewed milk tea with buttery salted biscuits.'),
  ]),
  existing('Hyderabad', 'Shah Ghouse Hotel & Biryani', [
    dish('Old City Chicken Dum Biryani', biryani, 289, false, 'rice', 'Bone-in chicken layered with mint, basmati and fried onions.'),
    dish('Paneer Kali Mirch', north, 229, true, 'curry', 'Paneer in a creamy cracked-pepper gravy.'),
    dish('Pathar Chicken Kebab', regional, 249, false, 'grill', 'Stone-seared chicken served with lime and onions.'),
  ]),
  existing('Hyderabad', 'Behrouz Biryani - Royal Kitchen', [
    dish('Kesar Subz Pulao', biryani, 229, true, 'rice', 'Saffron rice with carrots, beans and toasted nuts.'),
    dish('Nizami Murgh Biryani', biryani, 319, false, 'rice', 'Fragrant chicken biryani with whole spices and caramelised onions.'),
    dish('Rose Phirni', sweets, 99, true, 'dessert', 'Ground rice pudding set with cardamom and rose water.'),
  ]),
  kitchen('Mumbai', 'Dadar Tawa Kitchen', 'Dadar West', 'Mumbai street food', 320, 'snack', [
    dish('Butter Pav Bhaji', street, 149, true, 'curry', 'Tawa-mashed vegetables with two toasted pav and lime.'),
    dish('Lasun Vada Pav Duo', street, 89, true, 'snack', 'Two potato fritter rolls with dry garlic chutney.'),
    dish('Tawa Pulao', street, 159, true, 'rice', 'Griddled rice tossed with peppers and pav bhaji masala.'),
  ]),
  kitchen('Mumbai', 'Konkan Coconut Kitchen', 'Mahim', 'Konkan coastal meals', 540, 'curry', [
    dish('Malvani Fish Curry Rice', regional, 299, false, 'curry', 'Fish in toasted coconut masala with steamed rice.'),
    dish('Kokum Vegetable Curry', regional, 189, true, 'curry', 'Seasonal vegetables in a tangy kokum and coconut gravy.'),
    dish('Koli Prawn Fry', regional, 279, false, 'grill', 'Spiced prawns with a crisp semolina crust.'),
  ]),
  kitchen('Chennai', 'Mylapore Morning Tiffin', 'Mylapore', 'Tamil breakfast', 260, 'dosa', [
    dish('Ghee Podi Idli', south, 109, true, 'dosa', 'Steamed rice cakes with lentil spice powder and ghee.'),
    dish('Onion Rava Dosa', south, 139, true, 'dosa', 'Lacy semolina dosa with onions and coconut chutney.'),
    dish('Degree Filter Coffee', sweets, 65, true, 'coffee', 'Chicory coffee decoction blended with hot milk.'),
  ]),
  kitchen('Chennai', 'Pepper & Kalpasi', 'Adyar', 'Chettinad cooking', 460, 'grill', [
    dish('Chettinad Pepper Chicken', south, 255, false, 'grill', 'Chicken roasted with black pepper, fennel and curry leaves.'),
    dish('Kuzhi Paniyaram', south, 129, true, 'snack', 'Golden rice batter dumplings with tomato chutney.'),
    dish('Kathirikai Kuzhambu Rice', south, 179, true, 'curry', 'Baby aubergines in tamarind gravy with rice.'),
  ]),
  kitchen('New Delhi', 'Chandni Tandoor', 'Chandni Chowk', 'Delhi tandoori', 480, 'grill', [
    dish('Amritsari Kulcha & Chole', north, 169, true, 'curry', 'Potato-stuffed kulcha with chickpeas and pickled onion.'),
    dish('Kasuri Chicken Tikka', north, 265, false, 'grill', 'Chicken tikka marinated with fenugreek and yoghurt.'),
    dish('Rajma Chawal', north, 149, true, 'rice', 'Red kidney beans in tomato masala over long-grain rice.'),
  ]),
  kitchen('New Delhi', 'Lodhi Slice Oven', 'Lodhi Colony', 'Thin-crust pizza', 560, 'pizza', [
    dish('Roasted Pepper Margherita', 'Pizza & Pasta', 249, true, 'pizza', 'Tomato, basil, roasted peppers and mozzarella on a thin crust.'),
    dish('Tandoori Chicken Flatbread', 'Pizza & Pasta', 289, false, 'pizza', 'Chicken tikka, onions and mint yoghurt on oven-fired flatbread.'),
    dish('Mushroom Garlic Pizza', 'Pizza & Pasta', 269, true, 'pizza', 'Garlic butter, mushrooms and mozzarella with fresh herbs.'),
  ]),
  kitchen('Kolkata', 'Gariahat Roll Counter', 'Gariahat', 'Kolkata kati rolls', 300, 'grill', [
    dish('Double Egg Kati Roll', street, 119, false, 'snack', 'Flaky paratha with two eggs, onions and lime.'),
    dish('Kasundi Paneer Roll', street, 145, true, 'grill', 'Grilled paneer with Bengali mustard and sliced onion.'),
    dish('Chicken Kebab Kati Roll', street, 165, false, 'grill', 'Grilled chicken in paratha with green chilli and lime.'),
  ]),
  kitchen('Kolkata', 'Ballygunge Lunch Table', 'Ballygunge', 'Bengali home cooking', 430, 'curry', [
    dish('Shorshe Machh Rice', regional, 249, false, 'curry', 'Mustard fish curry with steamed rice and green chilli.'),
    dish('Cholar Dal & Luchi', regional, 149, true, 'curry', 'Bengal gram dal with coconut and puffed flatbreads.'),
    dish('Mishti Doi Pot', sweets, 85, true, 'dessert', 'Chilled caramelised milk yoghurt in an individual portion.'),
  ]),
  kitchen('Pune', 'Deccan Misal Room', 'Deccan Gymkhana', 'Maharashtrian snacks', 260, 'snack', [
    dish('Puneri Misal Pav', street, 129, true, 'curry', 'Sprout curry, crunchy farsan, onion and two soft pav.'),
    dish('Kanda Poha', regional, 79, true, 'rice', 'Flattened rice with onions, peanuts, lemon and coriander.'),
    dish('Sabudana Vada', street, 99, true, 'snack', 'Crisp tapioca and peanut patties with yoghurt.'),
  ]),
  kitchen('Pune', 'Kothrud Bhakri House', 'Kothrud', 'Maharashtrian thalis', 410, 'curry', [
    dish('Pithla Bhakri Thali', regional, 179, true, 'curry', 'Gram flour pithla with jowar flatbread and thecha.'),
    dish('Kolhapuri Chicken Rassa', regional, 259, false, 'curry', 'Chicken in a red chilli and coconut gravy with bhakri.'),
    dish('Masale Bhaat', regional, 139, true, 'rice', 'Spiced vegetable rice with goda masala and coconut.'),
  ]),
];

export async function addCityMenus(client) {
  await client.query('CREATE TABLE IF NOT EXISTS catalog_migration (name text PRIMARY KEY)');
  const marker = await client.query(
    "INSERT INTO catalog_migration VALUES ('002_city_menus') ON CONFLICT DO NOTHING RETURNING name",
  );
  if (!marker.rowCount) return;
  await client.query("INSERT INTO category(name, icon) VALUES ($1, 'Utensils'), ($2, 'Soup') ON CONFLICT (name) DO NOTHING", [street, regional]);
  for (const k of kitchens) {
    let { rows } = await client.query('SELECT restaurant_id FROM restaurant WHERE city=$1 AND name=$2', [k.city, k.name]);
    if (k.area) {
      if (rows.length) continue; // Leave separately created kitchens with the same identity alone.
      ({ rows } = await client.query(
        `INSERT INTO restaurant (city,name,address,cuisine_types,price_for_two,image_url,banner_image_url,delivery_time_text,tags)
         VALUES ($1,$2,$3,ARRAY[$4]::text[],$5,$6,$6,'25-40 min',ARRAY['Sample kitchen']) RETURNING restaurant_id`,
        [k.city, k.name, k.area + ', ' + k.city, k.cuisine, k.price, image(k.photo)],
      ));
    }
    if (rows.length !== 1) continue;
    for (const d of k.dishes) {
      await client.query(
        `INSERT INTO menu_item(restaurant_id,name,category,price,is_veg,image_url,description,prep_time_minutes)
         SELECT $1::integer,$2::varchar,$3,$4,$5,$6,$7,20 WHERE NOT EXISTS
         (SELECT 1 FROM menu_item WHERE restaurant_id=$1 AND name=$2)`,
        [rows[0].restaurant_id, d.name, d.category, d.price, d.isVeg, image(d.photo), d.description],
      );
    }
  }
}
