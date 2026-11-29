import { catalogImage } from '../catalogImages.js';

const biryani = 'Biryani (Most Popular)';
const north = 'North Indian';
const south = 'South Indian';
const regional = 'Regional Meals';
const street = 'Street Food';
const dessert = 'Desserts & Drinks';
const italian = 'Pizza & Pasta';

const dish = (isVeg, name, price, category, photo, minutes, ingredients, description) => ({
  isVeg, name, price, category, photo, minutes, ingredients: ingredients.split(', '), description,
});
const veg = (...args) => dish(true, ...args);
const nonVeg = (...args) => dish(false, ...args);

export const menus = [
  { city: "Hyderabad", restaurant: "Bawarchi Biryani House", dishes: [
    nonVeg("Double Masala Egg Biryani", 225, biryani, "rice", 20, "Egg, Basmati rice, Mint", "Boiled eggs tucked into two layers of onion masala and dum rice."),
    veg("Bagara Baingan with Roomali Roti", 185, regional, "curry", 18, "Aubergine, Sesame, Peanut", "Baby aubergines in a nutty gravy with a soft roomali roti."),
    nonVeg("Hyderabadi Chicken 65", 239, regional, "grill", 18, "Chicken, Yoghurt, Curry leaves", "Crisp chicken tossed with green chilli and curry leaves."),
    veg("Kacchi Tarkari Biryani", 209, biryani, "rice", 22, "Basmati rice, Carrot, Green beans", "Seasonal vegetables slow-cooked under fragrant basmati rice."),
    nonVeg("Mutton Shikampuri Kebab", 289, north, "grill", 22, "Mutton, Chana dal, Hung curd", "Pan-seared minced mutton patties with a tangy curd centre."),
    veg("Kesar Badam Kheer", 99, dessert, "dessert", 8, "Milk, Almond, Saffron", "Slow-reduced almond milk pudding scented with saffron."),
    veg("Tomato Dalcha Rice", 165, regional, "curry", 16, "Split peas, Tomato, Rice", "Tangy dalcha ladled over steamed rice."),
    nonVeg("Mint Chicken Tikka", 249, north, "grill", 20, "Chicken, Mint, Yoghurt", "Mint-marinated boneless chicken finished over hot coals."),
  ] },
  { city: "Bengaluru", restaurant: "Paradise Biryani", dishes: [
    nonVeg("Dum Chicken Biryani with Salan", 295, biryani, "rice", 22, "Chicken, Rice, Green chilli", "Chicken dum biryani with mirchi salan on the side."),
    veg("Paneer Methi Chaman", 235, north, "curry", 18, "Paneer, Fenugreek, Spinach", "Paneer cubes in a smooth fenugreek and spinach gravy."),
    nonVeg("Lahsooni Chicken Kebab", 259, north, "grill", 20, "Chicken, Garlic, Yoghurt", "Garlic-marinated chicken kebabs with onion and lemon."),
    veg("Kaju Peas Pulao", 199, regional, "rice", 17, "Cashew, Green peas, Rice", "Ghee rice tossed with toasted cashews and sweet peas."),
    nonVeg("Mirchi Fish Tikka", 279, north, "grill", 20, "Fish, Green chilli, Cumin", "Fish fillets roasted with green chilli and cumin."),
    veg("Tandoori Aloo Chaat", 159, street, "snack", 15, "Potato, Tamarind, Yoghurt", "Roasted baby potatoes with curd and tamarind chutney."),
    veg("Saffron Shahi Tukda", 115, dessert, "dessert", 10, "Bread, Milk, Saffron", "Toasted bread topped with chilled saffron rabri."),
    nonVeg("Andhra Egg Pulusu", 179, regional, "curry", 18, "Egg, Tamarind, Onion", "Boiled eggs simmered in a tart tamarind gravy."),
  ] },
  { city: "Bengaluru", restaurant: "Meghana Foods & Biryani", dishes: [
    nonVeg("Nellore Fish Pulusu", 289, regional, "curry", 23, "Fish, Tamarind, Tomato", "Fish steaks simmered in tamarind gravy with curry leaves."),
    nonVeg("Guntur Chilli Chicken", 249, regional, "grill", 18, "Chicken, Green chilli, Garlic", "A dry chicken fry with crushed green chillies and garlic."),
    veg("Gutti Vankaya Rice", 195, regional, "curry", 19, "Aubergine, Peanut, Rice", "Stuffed baby aubergines in a roasted peanut sauce over rice."),
    veg("Ulavacharu Biryani", 239, biryani, "rice", 22, "Horse gram, Basmati rice, Onion", "Basmati layered with a dark, tangy horse gram reduction."),
    nonVeg("Andhra Pepper Prawns", 319, regional, "grill", 18, "Prawn, Black pepper, Curry leaves", "Prawns sautéed with cracked pepper and fresh curry leaves."),
    veg("Bendakaya Vepudu", 149, regional, "grill", 16, "Okra, Coconut, Mustard seed", "Okra pan-fried with grated coconut and tempered mustard."),
    veg("Curd Rice with Mango Pickle", 125, south, "rice", 10, "Rice, Yoghurt, Mango pickle", "Cooling curd rice with mustard tempering and mango pickle."),
    veg("Bellam Paramannam", 99, dessert, "dessert", 10, "Rice, Milk, Jaggery", "A soft rice and milk pudding sweetened with jaggery."),
  ] },
  { city: "Hyderabad", restaurant: "Pista House Biryani & Haleem", dishes: [
    nonVeg("Chicken Haleem Bowl", 239, regional, "curry", 15, "Chicken, Wheat, Ghee", "Slow-cooked chicken and wheat with fried onions and lime."),
    nonVeg("Mutton Yakhni Pulao", 319, regional, "rice", 23, "Mutton, Basmati rice, Fennel", "Aromatic rice cooked in a fennel-scented mutton stock."),
    veg("Khatti Palak Paneer", 219, regional, "curry", 18, "Paneer, Spinach, Tamarind", "Paneer in a tangy spinach gravy with a garlic tempering."),
    nonVeg("Kheema Lukhmi Pair", 139, street, "snack", 13, "Mutton, Wheat flour, Onion", "Two crisp square pastries filled with spiced minced mutton."),
    veg("Saffron Badam Milk", 89, dessert, "dessert", 6, "Milk, Almond, Saffron", "Chilled milk blended with ground almonds and saffron."),
    veg("Khajoor Sewai Kheer", 115, dessert, "dessert", 8, "Vermicelli, Dates, Milk", "Fine vermicelli simmered in milk with chopped dates."),
    veg("Vegetable Shami Kebab", 169, north, "snack", 16, "Chana dal, Carrot, Potato", "Soft lentil and vegetable patties seared on a tawa."),
    nonVeg("Hyderabadi Egg Khagina", 169, regional, "curry", 12, "Egg, Onion, Green chilli", "Soft scrambled eggs with onions and green chillies."),
  ] },
  { city: "Hyderabad", restaurant: "Shah Ghouse Hotel & Biryani", dishes: [
    nonVeg("Sufiyani Mutton Biryani", 329, biryani, "rice", 24, "Mutton, Milk, Basmati rice", "Mild white biryani layered with milk, whole spices and mutton."),
    nonVeg("Talawa Gosht", 295, regional, "grill", 20, "Mutton, Onion, Black pepper", "Mutton fried with onions until the edges turn crisp."),
    veg("Tamatar Ka Kut Rice", 159, regional, "curry", 15, "Tomato, Sesame, Rice", "Sesame-thickened tomato curry over steamed rice."),
    veg("Hara Bhara Kebab", 179, north, "snack", 16, "Spinach, Green peas, Potato", "Spinach and pea patties with ginger and green chilli."),
    nonVeg("Chicken Kali Mirch Tikka", 245, north, "grill", 19, "Chicken, Pepper, Yoghurt", "Pepper-crusted chicken tikka served with mint chutney."),
    veg("Bagara Dal with Paratha", 175, regional, "curry", 17, "Lentils, Garlic, Wheat flour", "Garlic-tempered lentils with a flaky paratha."),
    nonVeg("Anda Kheema Rice", 225, regional, "rice", 17, "Egg, Minced mutton, Rice", "Spiced mince and scrambled egg spooned over rice."),
    veg("Kaddu Ki Kheer", 95, dessert, "dessert", 8, "Bottle gourd, Milk, Cardamom", "Grated bottle gourd simmered in cardamom milk."),
  ] },
  { city: "Hyderabad", restaurant: "Behrouz Biryani - Royal Kitchen", dishes: [
    nonVeg("Dum Gosht Biryani", 349, biryani, "rice", 24, "Mutton, Rice, Brown onion", "Mutton and basmati finished together with browned onions."),
    veg("Dahi Ke Kebab", 195, north, "snack", 16, "Hung curd, Paneer, Cardamom", "Creamy curd patties with a crisp golden crust."),
    veg("Nawabi Mushroom Biryani", 245, biryani, "rice", 21, "Mushroom, Rice, Mint", "Roasted mushrooms layered with mint and spiced rice."),
    nonVeg("Badami Murgh Korma", 279, north, "curry", 20, "Chicken, Almond, Yoghurt", "Chicken in a mild almond and yoghurt gravy."),
    veg("Anari Paneer Tikka", 239, north, "grill", 17, "Paneer, Pomegranate, Yoghurt", "Pomegranate-marinated paneer roasted with peppers."),
    nonVeg("Saffron Egg Pulao", 205, regional, "rice", 17, "Egg, Basmati rice, Saffron", "Saffron pulao topped with halved masala eggs."),
    veg("Dal-e-Khas", 185, north, "curry", 18, "Black lentil, Butter, Cream", "Slow-cooked black lentils finished with butter."),
    veg("Pistachio Shahi Rabri", 119, dessert, "dessert", 8, "Milk, Pistachio, Cardamom", "Thickened milk folded with pistachios and cardamom."),
  ] },
  { city: "Mumbai", restaurant: "Dadar Tawa Kitchen", dishes: [
    veg("Dabeli with Masala Peanuts", 89, street, "snack", 10, "Potato, Peanut, Pav", "Toasted pav filled with sweet-spiced potato and crunchy peanuts."),
    veg("Cheese Masala Pav", 125, street, "snack", 12, "Pav, Tomato, Cheese", "Buttered pav griddled with tomato masala and melted cheese."),
    veg("Ragda Pattice", 119, street, "snack", 14, "White peas, Potato, Tamarind", "Potato patties topped with white pea ragda and two chutneys."),
    veg("Mumbai Toast Sandwich", 119, street, "snack", 12, "Bread, Beetroot, Green chutney", "A pressed vegetable sandwich with beetroot and coriander chutney."),
    nonVeg("Anda Bhurji Pav", 139, street, "snack", 13, "Egg, Onion, Pav", "Tawa-scrambled eggs with onions and soft pav."),
    veg("Matki Usal Pav", 125, regional, "curry", 15, "Moth beans, Coconut, Pav", "Sprouted moth beans simmered in coconut masala with pav."),
    veg("Kanda Bhaji", 89, street, "snack", 11, "Onion, Gram flour, Carom seed", "Thin onion fritters served with green chutney."),
    veg("Kesar Pista Kulfi", 85, dessert, "dessert", 5, "Milk, Pistachio, Saffron", "Dense milk kulfi with saffron and pistachio slivers."),
  ] },
  { city: "Mumbai", restaurant: "Konkan Coconut Kitchen", dishes: [
    nonVeg("Goan Prawn Balchao", 299, regional, "curry", 20, "Prawn, Vinegar, Red chilli", "Prawns cooked in a sharp red chilli and vinegar masala."),
    nonVeg("Kombdi Vade", 269, regional, "curry", 22, "Chicken, Coconut, Rice flour", "Malvani chicken curry with fried multigrain vade."),
    nonVeg("Surmai Tawa Fry", 335, regional, "grill", 19, "Kingfish, Semolina, Red chilli", "Kingfish steak with a crisp semolina crust and lime."),
    veg("Bharli Vangi", 185, regional, "curry", 19, "Aubergine, Peanut, Coconut", "Small aubergines stuffed with coconut and ground peanuts."),
    veg("Valache Birde", 175, regional, "curry", 17, "Field beans, Coconut, Kokum", "Sprouted field beans cooked with coconut and kokum."),
    veg("Ghavan with Coconut Chutney", 129, regional, "dosa", 13, "Rice, Coconut, Green chilli", "Soft coastal rice crepes with fresh coconut chutney."),
    veg("Narali Bhaat", 125, dessert, "rice", 12, "Rice, Coconut, Jaggery", "Sweet coconut rice with jaggery and cardamom."),
    veg("Solkadhi", 79, dessert, "dessert", 5, "Kokum, Coconut milk, Garlic", "Chilled kokum and coconut milk with a hint of garlic."),
  ] },
  { city: "Chennai", restaurant: "Mylapore Morning Tiffin", dishes: [
    veg("Ven Pongal", 119, south, "rice", 13, "Rice, Moong dal, Pepper", "Soft rice and dal finished with ghee, pepper and cashews."),
    veg("Mini Idli Sambar", 109, south, "dosa", 12, "Rice, Urad dal, Toor dal", "Bite-sized idlis steeped in vegetable sambar."),
    veg("Mysore Masala Dosa", 155, south, "dosa", 16, "Rice, Potato, Red chilli", "Crisp dosa spread with red chutney and filled with potato."),
    veg("Medu Vada Pair", 95, south, "snack", 12, "Urad dal, Pepper, Curry leaves", "Two lentil fritters with sambar and coconut chutney."),
    veg("Tomato Onion Uthappam", 139, south, "dosa", 15, "Rice, Tomato, Onion", "A thick griddle pancake studded with tomato and onion."),
    veg("Rava Kichadi", 115, south, "rice", 12, "Semolina, Carrot, Green peas", "Soft roasted semolina with vegetables and a ghee tempering."),
    veg("Lemon Sevai", 105, south, "rice", 10, "Rice noodles, Lemon, Mustard seed", "Rice noodles tossed with lemon and mustard seeds."),
    veg("Pineapple Kesari", 85, dessert, "dessert", 8, "Semolina, Pineapple, Ghee", "Golden semolina sweet with pineapple pieces."),
  ] },
  { city: "Chennai", restaurant: "Pepper & Kalpasi", dishes: [
    nonVeg("Karaikudi Mutton Chukka", 319, south, "grill", 23, "Mutton, Shallot, Pepper", "Dry-roasted mutton with dark spices and shallots."),
    veg("Chettinad Mushroom Masala", 215, south, "curry", 18, "Mushroom, Fennel, Coconut", "Mushrooms simmered in freshly ground fennel and coconut masala."),
    nonVeg("Meen Varuval", 279, south, "grill", 19, "Fish, Red chilli, Tamarind", "Tamarind-marinated fish seared on a hot tawa."),
    veg("Vazhaipoo Vadai", 115, south, "snack", 14, "Banana blossom, Chana dal, Fennel", "Crisp lentil fritters folded with chopped banana blossom."),
    veg("Milagu Rasam Rice", 145, south, "rice", 13, "Pepper, Tamarind, Rice", "Pepper rasam poured over steamed rice with ghee."),
    nonVeg("Kothu Parotta with Egg", 179, south, "snack", 17, "Parotta, Egg, Onion", "Shredded parotta griddled with egg, onion and salna."),
    veg("Beans Paruppu Usili", 155, south, "grill", 16, "Green beans, Chana dal, Curry leaves", "Tender green beans tossed with crumbled steamed lentils."),
    veg("Kavuni Arisi Pudding", 109, dessert, "dessert", 9, "Black rice, Coconut, Jaggery", "Chewy black rice pudding topped with grated coconut."),
  ] },
  { city: "New Delhi", restaurant: "Chandni Tandoor", dishes: [
    nonVeg("Old Delhi Butter Chicken", 289, north, "curry", 22, "Chicken, Tomato, Butter", "Charred chicken folded into a buttery tomato gravy."),
    veg("Malai Soya Chaap", 199, north, "grill", 18, "Soya chaap, Cream, Cashew", "Cream-marinated soya chaap roasted on skewers."),
    veg("Tandoori Gobi", 175, north, "grill", 17, "Cauliflower, Yoghurt, Carom seed", "Cauliflower florets roasted with ajwain and yoghurt."),
    nonVeg("Mutton Boti Kebab", 319, north, "grill", 23, "Mutton, Papaya, Ginger", "Tender mutton pieces grilled with ginger and garam masala."),
    veg("Bedmi Puri Aloo", 145, street, "snack", 15, "Wheat flour, Urad dal, Potato", "Lentil-stuffed puris with spiced potato curry."),
    veg("Palak Corn Masala", 199, north, "curry", 16, "Spinach, Sweet corn, Garlic", "Sweet corn kernels in garlicky spinach gravy."),
    nonVeg("Dhaba Egg Curry", 179, north, "curry", 17, "Egg, Tomato, Onion", "Boiled eggs simmered in a thick onion and tomato masala."),
    veg("Gajar Ka Halwa", 105, dessert, "dessert", 10, "Carrot, Milk, Ghee", "Slow-cooked carrot halwa finished with ghee."),
  ] },
  { city: "New Delhi", restaurant: "Lodhi Slice Oven", dishes: [
    veg("Pesto Corn Pizza", 265, italian, "pizza", 18, "Basil, Corn, Mozzarella", "Basil pesto, sweet corn and mozzarella on thin crust."),
    nonVeg("Smoked Chicken Pepper Pizza", 295, italian, "pizza", 19, "Chicken, Bell pepper, Mozzarella", "Smoked chicken with roasted peppers and mozzarella."),
    veg("Paneer Makhani Pizza", 279, italian, "pizza", 18, "Paneer, Tomato, Fenugreek", "Paneer and onion on a creamy makhani base."),
    veg("Arrabbiata Penne", 219, italian, "curry", 15, "Penne, Tomato, Chilli flakes", "Penne tossed in a spicy garlic and tomato sauce."),
    nonVeg("Creamy Chicken Fusilli", 255, italian, "curry", 17, "Fusilli, Chicken, Cream", "Fusilli in a creamy garlic sauce with roast chicken."),
    veg("Olive & Herb Focaccia", 145, italian, "snack", 12, "Wheat flour, Olive, Rosemary", "Warm rosemary focaccia finished with sliced olives."),
    veg("Spinach Ricotta Calzone", 245, italian, "pizza", 20, "Spinach, Ricotta, Wheat flour", "Folded pizza dough filled with spinach and ricotta."),
    veg("Chocolate Hazelnut Calzone", 155, dessert, "dessert", 13, "Cocoa, Hazelnut, Wheat flour", "A small oven-baked pocket filled with chocolate and hazelnut."),
  ] },
  { city: "Kolkata", restaurant: "Gariahat Roll Counter", dishes: [
    veg("Aloo Kabli Roll", 95, street, "snack", 10, "Potato, Chickpea, Tamarind", "A flaky wrap packed with tangy potato and chickpea chaat."),
    nonVeg("Mutton Kathi Roll", 209, street, "grill", 16, "Mutton, Paratha, Onion", "Spiced mutton, sliced onion and lime rolled in a paratha."),
    veg("Chilli Mushroom Roll", 139, street, "grill", 13, "Mushroom, Capsicum, Paratha", "Wok-tossed mushrooms and peppers in a crisp paratha."),
    nonVeg("Egg Chicken Double Roll", 179, street, "grill", 14, "Egg, Chicken, Paratha", "An egg-lined paratha wrapped around spiced chicken."),
    veg("Mochar Chop Pair", 99, street, "snack", 12, "Banana blossom, Potato, Breadcrumb", "Two crumbed banana-blossom croquettes with kasundi."),
    nonVeg("Fish Fry Sandwich", 175, street, "snack", 15, "Fish, Bread, Mustard", "Crumb-fried fish tucked into toast with mustard and onion."),
    veg("Beetroot Vegetable Chop", 85, street, "snack", 11, "Beetroot, Carrot, Peanut", "Beetroot and carrot croquettes with roasted peanuts."),
    veg("Nolen Gur Payesh", 99, dessert, "dessert", 8, "Rice, Milk, Date palm jaggery", "Rice pudding flavoured with date palm jaggery."),
  ] },
  { city: "Kolkata", restaurant: "Ballygunge Lunch Table", dishes: [
    nonVeg("Kosha Mangsho with Luchi", 329, regional, "curry", 24, "Mutton, Onion, Wheat flour", "Slow-braised mutton with two puffed luchis."),
    veg("Aloo Posto", 179, regional, "curry", 17, "Potato, Poppy seed, Green chilli", "Potatoes coated in a thick poppy-seed paste."),
    veg("Dhokar Dalna", 189, regional, "curry", 19, "Chana dal, Potato, Cumin", "Fried lentil cakes simmered in cumin and ginger gravy."),
    nonVeg("Chingri Malai Curry", 315, regional, "curry", 21, "Prawn, Coconut milk, Ginger", "Prawns cooked gently in coconut milk with whole spices."),
    veg("Basanti Pulao", 159, regional, "rice", 16, "Rice, Cashew, Raisin", "Golden ghee pulao with toasted cashews and raisins."),
    veg("Begun Bhaja", 115, regional, "grill", 12, "Aubergine, Turmeric, Mustard oil", "Thick aubergine slices pan-fried in mustard oil."),
    nonVeg("Dimer Dalna", 179, regional, "curry", 17, "Egg, Potato, Tomato", "Boiled eggs and potatoes simmered in a Bengali-style gravy."),
    veg("Chhanar Sandesh Duo", 95, dessert, "dessert", 6, "Fresh cheese, Sugar, Cardamom", "Two soft chhana sweets scented with cardamom."),
  ] },
  { city: "Pune", restaurant: "Deccan Misal Room", dishes: [
    veg("Kolhapuri Kat Misal", 145, street, "curry", 15, "Moth beans, Red chilli, Farsan", "Spicy sprout misal with extra red tarri and crunchy farsan."),
    veg("Dahi Misal", 139, street, "curry", 12, "Sprouts, Yoghurt, Farsan", "A milder misal finished with chilled curd and farsan."),
    veg("Thalipeeth with Curd", 135, regional, "snack", 15, "Millet flour, Onion, Yoghurt", "Multigrain griddle flatbread served with plain curd."),
    veg("Batata Vada Plate", 89, street, "snack", 12, "Potato, Gram flour, Garlic", "Two fried potato dumplings with dry garlic chutney."),
    veg("Sabudana Khichdi", 115, regional, "rice", 13, "Tapioca, Peanut, Potato", "Tapioca pearls tossed with crushed peanuts and potato."),
    veg("Kothimbir Vadi", 99, street, "snack", 12, "Coriander, Gram flour, Sesame", "Coriander and gram flour squares with crisp sesame edges."),
    veg("Dahi Batata Puri", 105, street, "snack", 9, "Puri, Potato, Yoghurt", "Crisp puris filled with potato, curd and sweet chutney."),
    veg("Amrakhand Cup", 85, dessert, "dessert", 5, "Hung curd, Mango, Cardamom", "Chilled mango shrikhand with a touch of cardamom."),
  ] },
  { city: "Pune", restaurant: "Kothrud Bhakri House", dishes: [
    veg("Matki Usal Thali", 189, regional, "curry", 18, "Moth beans, Jowar, Coconut", "Sprouted matki usal with jowar bhakri and dry chutney."),
    veg("Bharli Vangi Bhakri", 199, regional, "curry", 19, "Aubergine, Peanut, Jowar", "Peanut-stuffed aubergines with a warm jowar bhakri."),
    nonVeg("Mutton Tambda Rassa", 319, regional, "curry", 24, "Mutton, Red chilli, Coconut", "Mutton in a deep-red Kolhapuri coconut broth."),
    nonVeg("Chicken Pandhra Rassa", 259, regional, "curry", 21, "Chicken, Coconut milk, Poppy seed", "Chicken simmered in a mild white coconut broth."),
    veg("Zunka Bhakar", 159, regional, "snack", 15, "Gram flour, Onion, Millet flour", "Dry gram flour and onion stir-fry with millet flatbread."),
    veg("Varan Bhaat Tup", 139, regional, "rice", 13, "Toor dal, Rice, Ghee", "Plain toor dal over steamed rice with a spoon of ghee."),
    nonVeg("Thecha Egg Bhurji", 169, regional, "grill", 14, "Egg, Green chilli, Garlic", "Soft scrambled eggs tossed with crushed chilli-garlic thecha."),
    veg("Puran Poli with Ghee", 109, dessert, "snack", 12, "Chana dal, Jaggery, Wheat flour", "Sweet flatbread with a jaggery and dal filling, served with ghee."),
  ] },
];

// setupDb holds the schema lock and runs the catalog changes in one transaction.
export async function expandMenus(client) {
  const marker = await client.query(
    "INSERT INTO catalog_migration(name) VALUES ('004_expand_menus') ON CONFLICT DO NOTHING RETURNING name",
  );
  if (!marker.rowCount) return;
  for (const menu of menus) {
    const kitchen = await client.query('SELECT restaurant_id FROM restaurant WHERE city=$1 AND name=$2 AND is_active', [menu.city, menu.restaurant]);
    if (kitchen.rowCount !== 1) continue;
    const id = kitchen.rows[0].restaurant_id;
    const { rows } = await client.query('SELECT lower(trim(name)) AS name FROM menu_item WHERE restaurant_id=$1', [id]);
    const names = new Set(rows.map(row => row.name));
    const additions = menu.dishes.filter(item => !names.has(item.name.toLowerCase())).slice(0, Math.max(0, 11 - rows.length));
    for (const item of additions) {
      await client.query(
        `INSERT INTO menu_item (restaurant_id, name, category, price, is_veg, image_url, prep_time_minutes, ingredients, description)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [id, item.name, item.category, item.price, item.isVeg, catalogImage(item.photo), item.minutes, item.ingredients, item.description],
      );
    }
  }
}
