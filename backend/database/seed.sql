-- =====================================================================
-- HungryHub seed data — mirrors src/data/mockData.ts so the app looks
-- the same as your team's demo, but now served from Postgres.
-- Run this AFTER schema.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- CATEGORIES
-- ---------------------------------------------------------------------
INSERT INTO category (name, icon) VALUES
  ('All', 'Utensils'),
  ('Biryani (Most Popular)', 'Flame'),
  ('North Indian', 'Soup'),
  ('South Indian', 'Utensils'),
  ('Pizza & Pasta', 'Pizza'),
  ('Burgers & Fries', 'Ham'),
  ('Desserts & Drinks', 'IceCream');

-- ---------------------------------------------------------------------
-- RESTAURANTS
-- ---------------------------------------------------------------------
INSERT INTO restaurant
  (name, cuisine_types, rating, review_count, delivery_time_text, distance_text, price_for_two,
   image_url, banner_image_url, is_free_delivery, discount_badge, is_open, address, city, contact_number, tags)
VALUES
('Bawarchi Biryani House', ARRAY['Hyderabadi Biryani','Kebabs','Mughlai'], 4.9, 3420, '20-30 min', '1.2 km', 450,
 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80',
 TRUE, 'FLAT 20% OFF', TRUE, 'RTC X Roads & Hitech City Main Rd, Hyderabad', 'Hyderabad', '+91 98490 12345',
 ARRAY['Dum Biryani Specialty','Original Recipe','Top Rated #1']),

('Paradise Biryani', ARRAY['Authentic Biryani','Hyderabadi','Tandoori'], 4.8, 2980, '25-35 min', '2.4 km', 500,
 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
 TRUE, '₹100 OFF OVER ₹400', TRUE, 'Road No. 1, Banjara Hills & Koramangala, Bengaluru', 'Bengaluru', '+91 98850 67890',
 ARRAY['Iconic Since 1953','Royal Spice Blend','Famous Heritage']),

('Meghana Foods & Biryani', ARRAY['Andhra Style Biryani','Spicy Curries','Seafood'], 4.9, 4120, '20-30 min', '1.8 km', 400,
 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1543353071-10c8ba85a904?auto=format&fit=crop&w=1200&q=80',
 TRUE, 'FREE GULAB JAMUN ON ₹350', TRUE, 'Koramangala 5th Block, Bengaluru & Hitech City', 'Bengaluru', '+91 98110 54321',
 ARRAY['Boneless Biryani King','Fire Spicy','Bestseller']),

('Pista House Biryani & Haleem', ARRAY['Hyderabadi Biryani','Haleem','Bakery & Sweets'], 4.8, 2100, '30-40 min', '3.1 km', 450,
 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
 FALSE, '15% OFF ABOVE ₹500', TRUE, 'Banjara Hills, Hyderabad & Connaught Place, New Delhi', 'Hyderabad', '+91 97000 11223',
 ARRAY['GI Tagged Haleem','Saffron Rice','Pure Ghee']),

('Shah Ghouse Hotel & Biryani', ARRAY['Special Dum Biryani','Kebabs','Mughlai Delights'], 4.9, 3890, '20-30 min', '1.5 km', 420,
 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
 TRUE, 'FLAT 15% OFF', TRUE, 'Kondapur Cross Rd & Hitech City Area, Hyderabad', 'Hyderabad', '+91 98499 55443',
 ARRAY['Late Night Hub','Spicy Dum','Famous Kebab']),

('Behrouz Biryani - Royal Kitchen', ARRAY['Royal Persian Biryani','Mughlai','Kebabs'], 4.8, 2750, '25-35 min', '0.9 km', 550,
 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=80',
 TRUE, '₹125 OFF ON ₹499', TRUE, 'Royal Cloud Kitchen, Hitech City & Koramangala', 'Hyderabad', '+91 91234 56789',
 ARRAY['Royal Royal Packaging','Kesar Infused','Nawabi Taste']);

-- ---------------------------------------------------------------------
-- MENU ITEMS
-- ---------------------------------------------------------------------
INSERT INTO menu_item
  (restaurant_id, name, category, price, original_price, description, image_url, is_veg, rating, review_count,
   calories, protein, prep_time_minutes, ingredients, is_available, is_popular, is_bestseller)
VALUES
((SELECT restaurant_id FROM restaurant WHERE name='Bawarchi Biryani House'),
 'Special Hyderabadi Mutton Dum Biryani', 'Biryani (Most Popular)', 380.00, 440.00,
 'Aromatic long-grain Basmati rice, marinated tender mutton slow-cooked in dhandi dum with saffron, mint, and secret whole spices. Served with Mirchi Ka Salan & Raita.',
 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.9, 1840, 780, '42g', 20,
 ARRAY['Seeraga Basmati Rice','Fresh Tender Mutton','Kashmiri Saffron','Desi Ghee','Fried Onions'],
 TRUE, TRUE, TRUE),

((SELECT restaurant_id FROM restaurant WHERE name='Bawarchi Biryani House'),
 'Chef Special Chicken Dum Biryani', 'Biryani (Most Popular)', 310.00, 350.00,
 'Classic dum-cooked chicken biryani infused with fried shallots, cardamom, clove, fresh mint, and pure ghee drizzles.',
 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.9, 1420, 720, '38g', 18,
 ARRAY['Basmati Rice','Chicken Drumsticks','Ghee','Whole Spices','Fried Onions'],
 TRUE, TRUE, TRUE),

((SELECT restaurant_id FROM restaurant WHERE name='Meghana Foods & Biryani'),
 'Meghana Boneless Chicken Biryani', 'Biryani (Most Popular)', 330.00, 380.00,
 'Signature fiery spicy Andhra boneless chicken masala layered over fragrant ghee rice and topped with roasted cashews.',
 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.9, 2210, 810, '45g', 15,
 ARRAY['Boneless Chicken Breasts','Guntur Red Chilies','Cashews','Basmati Rice','Curry Leaves'],
 TRUE, FALSE, TRUE),

((SELECT restaurant_id FROM restaurant WHERE name='Paradise Biryani'),
 'Royal Subz-e-Paneer Dum Biryani', 'Biryani (Most Popular)', 260.00, 300.00,
 'Slow-cooked fresh cottage cheese cubes, cauliflower, green peas, and carrots folded into saffron-scented dum basmati rice.',
 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=800&q=80',
 TRUE, 4.8, 940, 610, '22g', 15,
 ARRAY['Fresh Paneer','Basmati Rice','Saffron','Garden Vegetables','Cashews'],
 TRUE, TRUE, FALSE),

((SELECT restaurant_id FROM restaurant WHERE name='Pista House Biryani & Haleem'),
 'Signature Hyderabadi Haleem', 'North Indian', 290.00, 340.00,
 'Slow-cooked pounded wheat and meat haleem, rich in pure desi ghee, finished with fried shallots and fresh mint.',
 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.9, 1890, 890, '40g', 15,
 ARRAY['Pure Desi Ghee','Broken Wheat','Tender Meat','Lemon & Mint','Fried Shallots'],
 TRUE, FALSE, TRUE),

((SELECT restaurant_id FROM restaurant WHERE name='Bawarchi Biryani House'),
 'Hot & Spicy Chicken Tandoori (Full)', 'North Indian', 420.00, 480.00,
 'Whole chicken marinated in hung curd, Kashmiri red chili powder, ginger-garlic paste, and roasted over hot charcoal clay oven.',
 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.8, 1120, 780, '58g', 22,
 ARRAY['Fresh Whole Chicken','Hung Curd','Kashmiri Chilies','Mint Chutney','Charcoal Smoke'],
 TRUE, FALSE, FALSE),

((SELECT restaurant_id FROM restaurant WHERE name='Paradise Biryani'),
 'Shahi Butter Chicken & Garlic Naan Combo', 'North Indian', 320.00, 360.00,
 'Tender chicken tikka simmered in rich cream, cashew, and San Marzano tomato butter gravy. Served with 2 hot Garlic Butter Naans.',
 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=800&q=80',
 FALSE, 4.9, 2450, 840, '36g', 18,
 ARRAY['Chicken Tikka','Cashew Cream','Butter','Kasoori Methi','Garlic Naan'],
 TRUE, FALSE, TRUE),

((SELECT restaurant_id FROM restaurant WHERE name='Pista House Biryani & Haleem'),
 'Shahi Double Ka Meetha & Gulab Jamun', 'Desserts & Drinks', 180.00, NULL,
 'Hyderabadi royal dessert prepared with fried bread soaked in saffron milk syrup, garnished with silver leaf, pistachios, and hot rabri.',
 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
 TRUE, 4.9, 880, 450, '8g', 10,
 ARRAY['Saffron Milk','Fried Bread','Pistachios & Almonds','Rabri','Edible Silver Foil'],
 TRUE, FALSE, FALSE);

-- Variants & toppings (only the two items that had them in mockData.ts)
INSERT INTO food_variant (item_id, name, price_extra) VALUES
((SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'), 'Single Pack', 0),
((SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'), 'Family Pack (Serves 3)', 220),
((SELECT item_id FROM menu_item WHERE name='Chef Special Chicken Dum Biryani'), 'Regular', 0),
((SELECT item_id FROM menu_item WHERE name='Chef Special Chicken Dum Biryani'), 'Jumbo Pack', 180);

INSERT INTO food_topping (item_id, name, price) VALUES
((SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'), 'Boiled Egg (2 pcs)', 30),
((SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'), 'Extra Mirchi Ka Salan', 40),
((SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'), 'Pomegranate Raita', 35),
((SELECT item_id FROM menu_item WHERE name='Chef Special Chicken Dum Biryani'), 'Add Chicken 65 (4 pcs)', 120);

-- ---------------------------------------------------------------------
-- COUPONS
-- ---------------------------------------------------------------------
INSERT INTO coupon (code, description, discount_percent, max_discount, min_order) VALUES
('BIRYANI50', 'Flat 50% OFF up to ₹200 on Biryani orders', 50, 200, 300),
('HUNGRY20', 'Get 20% OFF up to ₹150 on all food orders', 20, 150, 250),
('PARADISE100', 'Save ₹100 instantly on orders over ₹400', 15, 100, 400);

-- ---------------------------------------------------------------------
-- REVIEWS
-- ---------------------------------------------------------------------
INSERT INTO review (restaurant_id, food_item_id, user_name, user_avatar, rating, comment, likes) VALUES
((SELECT restaurant_id FROM restaurant WHERE name='Bawarchi Biryani House'),
 (SELECT item_id FROM menu_item WHERE name='Special Hyderabadi Mutton Dum Biryani'),
 'Bondada Manoj Kumar', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
 5, 'The Special Hyderabadi Mutton Dum Biryani was absolute perfection! Generous tender meat pieces, authentic saffron aroma, and delivered piping hot in 20 minutes!', 24),
((SELECT restaurant_id FROM restaurant WHERE name='Meghana Foods & Biryani'),
 (SELECT item_id FROM menu_item WHERE name='Meghana Boneless Chicken Biryani'),
 'Kommineni Yashwanth', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
 5, 'Meghana Boneless Chicken Biryani is hands down the best biryani in town! Unbeatable spice kick and fresh ghee flavor.', 18);
