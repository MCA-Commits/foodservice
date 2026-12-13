require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const path = require('path');
const { User, Restaurant, Order } = require('./models');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const SECRET = process.env.JWT_SECRET || 'dev_secret';
const otps = {}; // phone -> { code, exp }  (demo OTP store)
const PROMOS = {
  WELCOME50: { type: 'flat', value: 50, min: 100 },
  SAVE20: { type: 'percent', value: 20, max: 100, min: 200 }
};
const DELIVERY_FEE = 30;

const auth = (req, res, next) => {
  try {
    const t = (req.headers.authorization || '').split(' ')[1];
    req.uid = jwt.verify(t, SECRET).id;
    next();
  } catch { res.status(401).json({ error: 'Please login' }); }
};
const km = (a, b, c, d) => {
  const r = x => x * Math.PI / 180, R = 6371;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

// ---------- AUTH (OTP login) ----------
app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!/^\d{10}$/.test(phone || '')) return res.status(400).json({ error: 'Enter valid 10 digit mobile number' });
  const code = String(Math.floor(100000 + Math.random() * 900000));
  otps[phone] = { code, exp: Date.now() + 5 * 60000 };
  console.log(`OTP for ${phone}: ${code}`); // integrate SMS gateway here
  res.json({ message: 'OTP sent', devOtp: code }); // devOtp only for demo
});

app.post('/api/auth/verify-otp', async (req, res) => {
  const { phone, otp, name } = req.body;
  const o = otps[phone];
  if (!o || o.code !== otp || o.exp < Date.now()) return res.status(400).json({ error: 'Invalid or expired OTP' });
  delete otps[phone];
  let user = await User.findOne({ phone });
  if (!user) user = await User.create({ phone, name: name || '' });
  res.json({ token: jwt.sign({ id: user._id }, SECRET, { expiresIn: '7d' }), user });
});

// ---------- PROFILE & ADDRESS ----------
app.get('/api/me', auth, async (req, res) => res.json(await User.findById(req.uid)));
app.put('/api/me', auth, async (req, res) => {
  const { name, email } = req.body;
  res.json(await User.findByIdAndUpdate(req.uid, { name, email }, { new: true }));
});
app.post('/api/me/address', auth, async (req, res) => {
  const { label, line, lat, lng } = req.body;
  if (!line) return res.status(400).json({ error: 'Address required' });
  const u = await User.findById(req.uid);
  u.addresses.push({ label: label || 'Home', line, lat: lat || 11.0168, lng: lng || 76.9558 });
  await u.save();
  res.json(u);
});
app.delete('/api/me/address/:id', auth, async (req, res) => {
  const u = await User.findById(req.uid);
  u.addresses.pull(req.params.id);
  await u.save();
  res.json(u);
});

// ---------- DISCOVERY & SEARCH ----------
app.get('/api/restaurants', async (req, res) => {
  const { q, cuisine, minRating, offer, lat, lng } = req.query;
  const f = {};
  if (q) f.$or = [{ name: new RegExp(q, 'i') }, { cuisine: new RegExp(q, 'i') }, { 'menu.name': new RegExp(q, 'i') }];
  if (cuisine) f.cuisine = cuisine;
  if (minRating) f.rating = { $gte: Number(minRating) };
  if (offer === 'true') f.offer = { $ne: '' };
  let list = (await Restaurant.find(f).lean());
  if (lat && lng) {
    list.forEach(r => r.distance = +km(+lat, +lng, r.lat, r.lng).toFixed(1));
    list.sort((a, b) => a.distance - b.distance);
  }
  res.json(list);
});
app.get('/api/restaurants/:id', async (req, res) => res.json(await Restaurant.findById(req.params.id)));
app.get('/api/cuisines', async (req, res) => res.json(await Restaurant.distinct('cuisine')));

// ---------- CART PRICING / CHECKOUT ----------
async function price(restaurantId, items, promo) {
  const r = await Restaurant.findById(restaurantId);
  if (!r) throw new Error('Restaurant not found');
  const lines = items.map(i => {
    const m = r.menu.id(i.menuId);
    if (!m) throw new Error('Item not found');
    const add = (i.addons || []).map(n => m.addons.find(a => a.name === n)).filter(Boolean);
    const unit = m.price + add.reduce((s, a) => s + a.price, 0);
    return { name: m.name, qty: i.qty, price: unit, addons: add.map(a => a.name), spice: i.spice || '' };
  });
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  let discount = 0;
  const p = PROMOS[(promo || '').toUpperCase()];
  if (promo && !p) throw new Error('Invalid promo code');
  if (p) {
    if (subtotal < p.min) throw new Error(`Minimum order ₹${p.min} for this code`);
    discount = p.type === 'flat' ? p.value : Math.min(Math.round(subtotal * p.value / 100), p.max);
  }
  return { r, lines, subtotal, discount, delivery: DELIVERY_FEE, total: subtotal - discount + DELIVERY_FEE };
}

app.post('/api/cart/price', async (req, res) => {
  try {
    const { restaurantId, items, promo } = req.body;
    const { lines, subtotal, discount, delivery, total } = await price(restaurantId, items, promo);
    res.json({ lines, subtotal, discount, delivery, total });
  } catch (e) { res.status(400).json({ error: e.message }); }
});

app.post('/api/orders', auth, async (req, res) => {
  try {
    const { restaurantId, items, promo, address } = req.body;
    if (!items?.length) return res.status(400).json({ error: 'Cart is empty' });
    if (!address?.line) return res.status(400).json({ error: 'Select delivery address' });
    const p = await price(restaurantId, items, promo);
    const order = await Order.create({
      user: req.uid, restaurant: restaurantId, restaurantName: p.r.name, items: p.lines,
      subtotal: p.subtotal, discount: p.discount, delivery: p.delivery, total: p.total,
      promo: promo ? promo.toUpperCase() : '', address
    });
    res.json(order);
  } catch (e) { res.status(400).json({ error: e.message }); }
});

// ---------- LIVE TRACKING (demo simulation based on elapsed time) ----------
const STAGES = [[0, 'Order Placed'], [10, 'Preparing your food'], [30, 'Out for delivery'], [75, 'Delivered']];
function track(o, rest) {
  const t = (Date.now() - new Date(o.createdAt)) / 1000;
  const status = [...STAGES].reverse().find(s => t >= s[0])[1];
  const prog = Math.min(Math.max((t - 30) / 45, 0), 1);
  const from = { lat: rest.lat, lng: rest.lng }, to = { lat: o.address.lat, lng: o.address.lng };
  return {
    status, stageIndex: STAGES.findIndex(s => s[1] === status), stages: STAGES.map(s => s[1]),
    partner: { lat: from.lat + (to.lat - from.lat) * prog, lng: from.lng + (to.lng - from.lng) * prog },
    restaurant: from, destination: to
  };
}
app.get('/api/orders', auth, async (req, res) =>
  res.json(await Order.find({ user: req.uid }).sort({ createdAt: -1 })));
app.get('/api/orders/:id', auth, async (req, res) => {
  const o = await Order.findOne({ _id: req.params.id, user: req.uid });
  if (!o) return res.status(404).json({ error: 'Not found' });
  const rest = await Restaurant.findById(o.restaurant);
  res.json({ order: o, tracking: track(o, rest) });
});

// ---------- RATINGS & REVIEWS ----------
app.post('/api/orders/:id/review', auth, async (req, res) => {
  const { rating, deliveryRating, review } = req.body;
  const o = await Order.findOneAndUpdate({ _id: req.params.id, user: req.uid },
    { rating, deliveryRating, review }, { new: true });
  if (!o) return res.status(404).json({ error: 'Not found' });
  const rated = await Order.find({ restaurant: o.restaurant, rating: { $gt: 0 } });
  const avg = rated.reduce((s, x) => s + x.rating, 0) / rated.length;
  await Restaurant.findByIdAndUpdate(o.restaurant, { rating: +avg.toFixed(1) });
  res.json(o);
});

// ---------- START ----------
const PORT = process.env.PORT || 3000;
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fooddelivery')
  .then(async () => {
    if (!(await Restaurant.countDocuments())) { console.log('Empty DB - run: npm run seed'); }
    app.listen(PORT, () => console.log(`App running -> http://localhost:${PORT}`));
  })
  .catch(e => { console.error('MongoDB connection failed:', e.message); process.exit(1); });
