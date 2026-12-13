require('dotenv').config();
const mongoose = require('mongoose');
const { Restaurant } = require('./models');

const A = [{ name: 'Extra Cheese', price: 30 }, { name: 'Extra Raita', price: 20 }];
const data = [
  { name: 'Annapoorna Meals', cuisine: 'South Indian', rating: 4.5, offer: '20% OFF', image: '🍛', lat: 11.0168, lng: 76.9558,
    menu: [
      { name: 'Full Meals', price: 140, veg: true, image: '🍛', spice: true, addons: [{ name: 'Extra Papad', price: 10 }] },
      { name: 'Ghee Pongal', price: 80, veg: true, image: '🥣', spice: false, addons: [{ name: 'Extra Vada', price: 25 }] },
      { name: 'Masala Dosa', price: 90, veg: true, image: '🥞', spice: true, addons: [{ name: 'Extra Chutney', price: 10 }] } ] },
  { name: 'Royal Biryani House', cuisine: 'Biryani', rating: 4.3, offer: 'Free Delivery', image: '🍗', lat: 11.0250, lng: 76.9700,
    menu: [
      { name: 'Chicken Biryani', price: 220, veg: false, image: '🍗', spice: true, addons: A.slice(1).concat([{ name: 'Boiled Egg', price: 15 }]) },
      { name: 'Mutton Biryani', price: 320, veg: false, image: '🍖', spice: true, addons: A.slice(1) },
      { name: 'Veg Biryani', price: 160, veg: true, image: '🥗', spice: true, addons: A.slice(1) } ] },
  { name: 'Pizza Corner', cuisine: 'Italian', rating: 4.1, offer: '₹100 OFF above ₹499', image: '🍕', lat: 11.0100, lng: 76.9400,
    menu: [
      { name: 'Margherita Pizza', price: 249, veg: true, image: '🍕', spice: false, addons: [A[0], { name: 'Olives', price: 25 }] },
      { name: 'Farmhouse Pizza', price: 329, veg: true, image: '🍕', spice: false, addons: [A[0]] },
      { name: 'Garlic Bread', price: 119, veg: true, image: '🥖', spice: false, addons: [A[0]] } ] },
  { name: 'Dragon Wok', cuisine: 'Chinese', rating: 3.9, offer: '', image: '🍜', lat: 11.0300, lng: 76.9900,
    menu: [
      { name: 'Veg Fried Rice', price: 130, veg: true, image: '🍚', spice: true, addons: [{ name: 'Extra Gravy', price: 30 }] },
      { name: 'Chicken Noodles', price: 170, veg: false, image: '🍜', spice: true, addons: [{ name: 'Extra Egg', price: 15 }] },
      { name: 'Gobi Manchurian', price: 140, veg: true, image: '🥦', spice: true, addons: [] } ] }
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fooddelivery');
  await Restaurant.deleteMany({});
  await Restaurant.insertMany(data);
  console.log('Seeded', data.length, 'restaurants');
  process.exit(0);
})();
