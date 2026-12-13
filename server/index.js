import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGODB_URI;

const addressSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  label: { type: String, required: true, trim: true },
  recipient: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  line1: { type: String, required: true, trim: true },
  line2: { type: String, trim: true, default: '' },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  postalCode: { type: String, required: true, trim: true },
  isDefault: { type: Boolean, default: false },
}, { timestamps: true });

const cartItemSchema = new mongoose.Schema({
  menuItemId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  image: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  quantity: { type: Number, required: true, min: 1 },
}, { _id: false });

const cartSchema = new mongoose.Schema({
  cartId: { type: String, required: true, unique: true },
  items: [cartItemSchema],
  instructions: { type: String, default: '' },
}, { timestamps: true });

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true },
  type: { type: String, enum: ['percentage', 'fixed'], required: true },
  value: { type: Number, required: true, min: 0 },
  minimumSubtotal: { type: Number, default: 0, min: 0 },
  maximumDiscount: { type: Number, default: null, min: 0 },
  active: { type: Boolean, default: true },
  startsAt: { type: Date, default: null },
  expiresAt: { type: Date, default: null },
}, { timestamps: true });

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  cartId: { type: String, required: true },
  address: { type: mongoose.Schema.Types.ObjectId, ref: 'Address', required: true },
  paymentMethod: { type: String, enum: ['upi', 'card', 'cod'], required: true },
  items: [cartItemSchema],
  instructions: { type: String, default: '' },
  couponCode: { type: String, default: null },
  subtotal: { type: Number, required: true },
  discount: { type: Number, required: true },
  deliveryFee: { type: Number, required: true },
  gst: { type: Number, required: true },
  total: { type: Number, required: true },
  status: { type: String, default: 'placed' },
}, { timestamps: true });

const Address = mongoose.model('Address', addressSchema);
const Cart = mongoose.model('Cart', cartSchema);
const Coupon = mongoose.model('Coupon', couponSchema);
const Order = mongoose.model('Order', orderSchema);

const calculateBill = (items, coupon = null) => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  let discount = 0;
  if (coupon && subtotal >= (coupon.minimumSubtotal || 0)) {
    discount = coupon.type === 'percentage'
      ? Math.round(subtotal * coupon.value / 100)
      : coupon.value;
    if (coupon.maximumDiscount != null) discount = Math.min(discount, coupon.maximumDiscount);
  }
  const deliveryFee = subtotal > 0 ? 49 : 0;
  const gst = Math.round(subtotal * 0.05);
  return { subtotal, discount: Math.min(discount, subtotal), deliveryFee, gst, total: Math.max(0, subtotal - discount + deliveryFee + gst) };
};

app.get('/api/health', (_req, res) => res.json({ ok: true }));

app.get('/api/cart/:cartId', async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ cartId: req.params.cartId }).lean();
    res.json(cart || { cartId: req.params.cartId, items: [], instructions: '' });
  } catch (error) { next(error); }
});

app.put('/api/cart/:cartId', async (req, res, next) => {
  try {
    const { items = [], instructions = '' } = req.body;
    const cart = await Cart.findOneAndUpdate(
      { cartId: req.params.cartId },
      { $set: { items, instructions } },
      { new: true, upsert: true, runValidators: true }
    ).lean();
    res.json(cart);
  } catch (error) { next(error); }
});

app.get('/api/addresses', async (req, res, next) => {
  try {
    const addresses = await Address.find({ userId: req.header('x-user-id') }).sort({ isDefault: -1, createdAt: -1 }).lean();
    res.json(addresses);
  } catch (error) { next(error); }
});

app.post('/api/addresses', async (req, res, next) => {
  try {
    const userId = req.header('x-user-id');
    if (!userId) return res.status(400).json({ message: 'User ID is required' });
    const address = await Address.create({ ...req.body, userId });
    res.status(201).json(address);
  } catch (error) { next(error); }
});

app.post('/api/coupons/validate', async (req, res, next) => {
  try {
    const code = String(req.body.code || '').trim();
    if (!code) return res.status(400).json({ message: 'Enter a promo code' });
    const now = new Date();
    const coupon = await Coupon.findOne({
      code: code.toUpperCase(),
      active: true,
      $and: [
        { $or: [{ startsAt: null }, { startsAt: { $lte: now } }] },
        { $or: [{ expiresAt: null }, { expiresAt: { $gte: now } }] },
      ],
    }).lean();
    if (!coupon) return res.status(404).json({ message: 'This promo code is invalid or inactive' });
    res.json(coupon);
  } catch (error) { next(error); }
});

app.post('/api/orders', async (req, res, next) => {
  try {
    const { cartId, addressId, paymentMethod, couponCode } = req.body;
    if (!cartId || !addressId || !paymentMethod) return res.status(400).json({ message: 'Cart, address and payment method are required' });
    const cart = await Cart.findOne({ cartId }).lean();
    if (!cart?.items?.length) return res.status(400).json({ message: 'Your cart is empty' });
    const address = await Address.findById(addressId).lean();
    if (!address) return res.status(404).json({ message: 'Delivery address not found' });
    let coupon = null;
    if (couponCode) coupon = await Coupon.findOne({ code: couponCode.toUpper(), active: true }).lean();
    const bill = calculateBill(cart.items, coupon);
    const order = await Order.create({
      orderId: `FSOW-${cryptoRandomId()}`,
      cartId,
      address: address._id,
      paymentMethod,
      items: cart.items,
      instructions: cart.instructions,
      couponCode: coupon?.code || null,
      ...bill,
    });
    await Cart.updateOne({ cartId }, { $set: { items: [], instructions: '' } });
    res.status(201).json(order);
  } catch (error) { next(error); }
});

function cryptoRandomId() {
  return `${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.status || 500).json({ message: error.message || 'Server error' });
});

async function start() {
  if (!mongoUri) {
    console.error('MONGODB_URI is not configured. Copy .env.example to .env.');
    process.exit(1);
  }
  await mongoose.connect(mongoUri);
  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`FSOW API running on port ${port}`));
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exit(1);
});
