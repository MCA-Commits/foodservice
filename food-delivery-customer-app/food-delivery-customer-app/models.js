const mongoose = require('mongoose');
const { Schema } = mongoose;

const User = mongoose.model('User', new Schema({
  phone: { type: String, unique: true, sparse: true },
  email: String,
  name: { type: String, default: '' },
  addresses: [{ label: String, line: String, lat: Number, lng: Number }]
}, { timestamps: true }));

const Restaurant = mongoose.model('Restaurant', new Schema({
  name: String,
  cuisine: String,
  rating: Number,
  offer: String,
  image: String,
  lat: Number,
  lng: Number,
  menu: [{
    name: String,
    price: Number,
    veg: Boolean,
    image: String,
    spice: { type: Boolean, default: false },
    addons: [{ name: String, price: Number }]
  }]
}));

const Order = mongoose.model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  restaurant: { type: Schema.Types.ObjectId, ref: 'Restaurant' },
  restaurantName: String,
  items: [{ name: String, qty: Number, price: Number, addons: [String], spice: String }],
  subtotal: Number, discount: Number, delivery: Number, total: Number, promo: String,
  address: { label: String, line: String, lat: Number, lng: Number },
  rating: Number, deliveryRating: Number, review: String
}, { timestamps: true }));

module.exports = { User, Restaurant, Order };
