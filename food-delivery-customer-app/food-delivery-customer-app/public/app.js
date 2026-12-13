const $ = s => document.querySelector(s);
const S = {
  token: localStorage.getItem('token'), user: null, view: 'home', rests: [], cuisines: [],
  cart: JSON.parse(localStorage.getItem('cart') || 'null') || { rid: null, rname: '', items: [] },
  promo: '', loc: { lat: 11.0168, lng: 76.9558 }, filters: { q: '', cuisine: '', minRating: '', offer: '' }, timer: null
};

const toast = m => { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 2500); };
const saveCart = () => localStorage.setItem('cart', JSON.stringify(S.cart));
async function api(url, method = 'GET', body) {
  const r = await fetch('/api' + url, {
    method, headers: { 'Content-Type': 'application/json', ...(S.token ? { Authorization: 'Bearer ' + S.token } : {}) },
    body: body ? JSON.stringify(body) : undefined
  });
  const d = await r.json();
  if (!r.ok) { if (r.status === 401) logout(true); throw new Error(d.error || 'Error'); }
  return d;
}
const h = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function nav() {
  $('#nav').innerHTML = S.token
    ? `<button onclick="go('home')">Home</button><button onclick="go('cart')">Cart (${S.cart.items.reduce((s, i) => s + i.qty, 0)})</button>
       <button onclick="go('orders')">Orders</button><button onclick="go('profile')">Profile</button><button onclick="logout()">Logout</button>`
    : '';
}
function go(v, arg) {
  clearInterval(S.timer); S.view = v; nav();
  if (!S.token) return loginView();
  ({ home: homeView, menu: menuView, cart: cartView, orders: ordersView, track: trackView, profile: profileView }[v])(arg);
}
function logout(silent) { localStorage.removeItem('token'); S.token = null; S.user = null; if (!silent) toast('Logged out'); go('home'); }

// ---------- LOGIN (OTP) ----------
function loginView() {
  $('#app').innerHTML = `<div class="card" style="max-width:380px;margin:40px auto">
    <h2>Login / Sign up</h2><p class="small">Mobile number OTP</p>
    <input id="phone" placeholder="10 digit mobile number" maxlength="10">
    <input id="name" placeholder="Your name (new users)">
    <button class="btn" onclick="sendOtp()">Send OTP</button>
    <div id="otpbox"></div></div>`;
}
async function sendOtp() {
  try {
    const d = await api('/auth/send-otp', 'POST', { phone: $('#phone').value });
    $('#otpbox').innerHTML = `<p class="small" style="margin:8px 0">Demo OTP: <b>${d.devOtp}</b> (also in server terminal)</p>
      <input id="otp" placeholder="Enter OTP" maxlength="6"><button class="btn" onclick="verifyOtp()">Verify & Login</button>`;
  } catch (e) { toast(e.message); }
}
async function verifyOtp() {
  try {
    const d = await api('/auth/verify-otp', 'POST', { phone: $('#phone').value, otp: $('#otp').value, name: $('#name').value });
    S.token = d.token; S.user = d.user; localStorage.setItem('token', d.token); toast('Welcome!'); go('home');
  } catch (e) { toast(e.message); }
}

// ---------- HOME: discovery + search ----------
async function homeView() {
  if (!S.user) S.user = await api('/me');
  if (!S.cuisines.length) S.cuisines = await api('/cuisines');
  navigator.geolocation?.getCurrentPosition(p => { S.loc = { lat: p.coords.latitude, lng: p.coords.longitude }; loadRests(); });
  const f = S.filters;
  $('#app').innerHTML = `<div class="card"><div class="row">
    <input id="q" placeholder="Search restaurants or dishes" value="${h(f.q)}" oninput="S.filters.q=this.value;loadRests()">
    <select onchange="S.filters.cuisine=this.value;loadRests()"><option value="">All cuisines</option>
      ${S.cuisines.map(c => `<option ${f.cuisine === c ? 'selected' : ''}>${h(c)}</option>`).join('')}</select>
    <select onchange="S.filters.minRating=this.value;loadRests()">
      <option value="">Any rating</option><option value="4" ${f.minRating === '4' ? 'selected' : ''}>4.0+</option><option value="4.5" ${f.minRating === '4.5' ? 'selected' : ''}>4.5+</option></select>
    <label class="small"><input type="checkbox" style="width:auto" ${f.offer ? 'checked' : ''} onchange="S.filters.offer=this.checked?'true':'';loadRests()"> Offers only</label>
  </div></div><div id="list" class="grid"></div>`;
  loadRests();
}
async function loadRests() {
  const f = S.filters, qs = new URLSearchParams({ ...f, lat: S.loc.lat, lng: S.loc.lng });
  S.rests = await api('/restaurants?' + qs);
  const el = $('#list'); if (!el) return;
  el.innerHTML = S.rests.map(r => `<div class="card rest" onclick="go('menu','${r._id}')">
    <div class="emoji">${r.image}</div><h3>${h(r.name)}</h3>
    <p class="small">${h(r.cuisine)} • ⭐ ${r.rating} • ${r.distance ?? '-'} km</p>
    ${r.offer ? `<span class="tag offer">${h(r.offer)}</span>` : ''}</div>`).join('') || '<p>No restaurants found</p>';
}

// ---------- MENU + customization ----------
async function menuView(id) {
  const r = await api('/restaurants/' + id);
  $('#app').innerHTML = `<div class="card"><h2>${r.image} ${h(r.name)}</h2><p class="small">${h(r.cuisine)} • ⭐ ${r.rating}</p>
    ${r.offer ? `<span class="tag offer">${h(r.offer)}</span>` : ''}</div>` +
    r.menu.map(m => `<div class="card"><div class="between"><div>
      <b>${m.image} ${h(m.name)}</b> <span class="${m.veg ? 'veg' : 'nonveg'}">${m.veg ? '● Veg' : '● Non-veg'}</span>
      <div>₹${m.price}</div></div></div>
      <div class="row" style="margin-top:8px">
      ${m.spice ? `<select id="sp${m._id}"><option>Medium</option><option>Mild</option><option>Spicy</option></select>` : ''}
      ${m.addons.length ? `<select id="ad${m._id}" multiple size="${Math.min(m.addons.length, 3)}">${m.addons.map(a => `<option value="${h(a.name)}">+ ${h(a.name)} (₹${a.price})</option>`).join('')}</select>` : ''}
      <button class="btn" style="flex:0" onclick="addCart('${r._id}','${h(r.name)}','${m._id}','${h(m.name)}',${m.price})">Add</button></div></div>`).join('');
}
function addCart(rid, rname, menuId, name, price) {
  if (S.cart.rid && S.cart.rid !== rid && !confirm('Cart has items from another restaurant. Clear cart?')) return;
  if (S.cart.rid !== rid) S.cart = { rid, rname, items: [] };
  const sp = $('#sp' + menuId)?.value || '', ad = [...($('#ad' + menuId)?.selectedOptions || [])].map(o => o.value);
  const key = menuId + sp + ad.join();
  const ex = S.cart.items.find(i => i.key === key);
  ex ? ex.qty++ : S.cart.items.push({ key, menuId, name, price, spice: sp, addons: ad, qty: 1 });
  saveCart(); nav(); toast(name + ' added');
}

// ---------- CART & CHECKOUT ----------
async function cartView() {
  if (!S.cart.items.length) return $('#app').innerHTML = '<div class="card">Cart is empty</div>';
  if (!S.user) S.user = await api('/me');
  let p;
  try { p = await api('/cart/price', 'POST', { restaurantId: S.cart.rid, items: S.cart.items, promo: S.promo }); }
  catch (e) { toast(e.message); S.promo = ''; p = await api('/cart/price', 'POST', { restaurantId: S.cart.rid, items: S.cart.items, promo: '' }); }
  const adds = S.user.addresses;
  $('#app').innerHTML = `<div class="card"><h2>Cart - ${h(S.cart.rname)}</h2>
    ${S.cart.items.map((i, n) => `<div class="between" style="margin:8px 0"><div>${h(i.name)} <span class="small">${h(i.spice)} ${i.addons.map(h).join(', ')}</span></div>
      <div><button class="btn alt" onclick="qty(${n},-1)">-</button> ${i.qty} <button class="btn alt" onclick="qty(${n},1)">+</button> ₹${p.lines[n].price * i.qty}</div></div>`).join('')}
    <hr><div class="row"><input id="promo" placeholder="Promo code (WELCOME50 / SAVE20)" value="${h(S.promo)}"><button class="btn alt" style="flex:0" onclick="S.promo=$('#promo').value.trim();cartView()">Apply</button></div>
    <p>Subtotal: ₹${p.subtotal}</p>${p.discount ? `<p class="veg">Discount: -₹${p.discount}</p>` : ''}<p>Delivery: ₹${p.delivery}</p><h3>Total: ₹${p.total}</h3></div>
    <div class="card"><h3>Delivery address</h3>
    ${adds.length ? `<select id="addr">${adds.map(a => `<option value="${a._id}">${h(a.label)} - ${h(a.line)}</option>`).join('')}</select>` : '<p class="small">No saved address. Add one in Profile.</p>'}
    </div><button class="btn" onclick="placeOrder()">Place Order</button>`;
}
function qty(n, d) { S.cart.items[n].qty += d; if (S.cart.items[n].qty <= 0) S.cart.items.splice(n, 1); if (!S.cart.items.length) S.cart.rid = null; saveCart(); nav(); cartView(); }
async function placeOrder() {
  try {
    const a = S.user.addresses.find(x => x._id === $('#addr')?.value);
    const o = await api('/orders', 'POST', { restaurantId: S.cart.rid, items: S.cart.items, promo: S.promo, address: a });
    S.cart = { rid: null, rname: '', items: [] }; S.promo = ''; saveCart(); toast('Order placed!'); go('track', o._id);
  } catch (e) { toast(e.message); }
}

// ---------- ORDERS + LIVE TRACKING ----------
async function ordersView() {
  const list = await api('/orders');
  $('#app').innerHTML = '<h2 style="margin-bottom:10px">My Orders</h2>' + (list.map(o => `<div class="card between">
    <div><b>${h(o.restaurantName)}</b><div class="small">${o.items.map(i => i.qty + '× ' + h(i.name)).join(', ')}<br>${new Date(o.createdAt).toLocaleString()}</div></div>
    <div>₹${o.total}<br><button class="btn" onclick="go('track','${o._id}')">Track / Rate</button></div></div>`).join('') || '<div class="card">No orders yet</div>');
}
let map, marker;
async function trackView(id) {
  const { order, tracking: t } = await api('/orders/' + id);
  const done = t.status === 'Delivered';
  $('#app').innerHTML = `<div class="card"><h2>${h(order.restaurantName)} - ₹${order.total}</h2>
    <div class="steps">${t.stages.map((s, i) => `<div class="step ${i <= t.stageIndex ? 'on' : ''}">${s}</div>`).join('')}</div>
    <div id="map"></div></div>
    ${done ? reviewForm(order) : '<p class="small">Live updating... (demo: delivers in ~75 seconds)</p>'}`;
  map = L.map('map').setView([t.restaurant.lat, t.restaurant.lng], 13);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  L.marker([t.restaurant.lat, t.restaurant.lng]).addTo(map).bindPopup('Restaurant 🍳');
  L.marker([t.destination.lat, t.destination.lng]).addTo(map).bindPopup('Your home 🏠');
  marker = L.circleMarker([t.partner.lat, t.partner.lng], { radius: 9, color: '#fc8019', fillOpacity: 1 }).addTo(map).bindPopup('Delivery partner 🛵');
  map.fitBounds([[t.restaurant.lat, t.restaurant.lng], [t.destination.lat, t.destination.lng]], { padding: [40, 40] });
  if (!done) S.timer = setInterval(async () => {
    const r = await api('/orders/' + id);
    marker.setLatLng([r.tracking.partner.lat, r.tracking.partner.lng]);
    document.querySelectorAll('.step').forEach((el, i) => el.classList.toggle('on', i <= r.tracking.stageIndex));
    if (r.tracking.status === 'Delivered') { clearInterval(S.timer); trackView(id); }
  }, 3000);
}
let R = { rating: 0, del: 0 };
function reviewForm(o) {
  R = { rating: o.rating || 0, del: o.deliveryRating || 0 };
  const stars = (k, v) => [1, 2, 3, 4, 5].map(n => `<button class="${n <= v ? 'on' : ''}" onclick="setStar('${k}',${n})">★</button>`).join('');
  return `<div class="card"><h3>Rate your order</h3>
    <p>Food</p><div class="stars" id="sf">${stars('rating', R.rating)}</div>
    <p>Delivery</p><div class="stars" id="sd">${stars('del', R.del)}</div>
    <textarea id="rev" placeholder="Write a review">${h(o.review || '')}</textarea>
    <button class="btn" onclick="submitReview('${o._id}')">Submit</button></div>`;
}
function setStar(k, n) {
  R[k] = n;
  const mk = (key, v) => [1, 2, 3, 4, 5].map(i => `<button class="${i <= v ? 'on' : ''}" onclick="setStar('${key}',${i})">★</button>`).join('');
  $('#sf').innerHTML = mk('rating', R.rating); $('#sd').innerHTML = mk('del', R.del);
}
async function submitReview(id) {
  try { await api(`/orders/${id}/review`, 'POST', { rating: R.rating, deliveryRating: R.del, review: $('#rev').value }); toast('Thanks for your review!'); go('orders'); }
  catch (e) { toast(e.message); }
}

// ---------- PROFILE & ADDRESSES ----------
async function profileView() {
  S.user = await api('/me');
  $('#app').innerHTML = `<div class="card"><h2>Profile</h2><p class="small">📱 ${h(S.user.phone)}</p>
    <input id="pn" placeholder="Name" value="${h(S.user.name)}"><input id="pe" placeholder="Email" value="${h(S.user.email || '')}">
    <button class="btn" onclick="saveProfile()">Save</button></div>
    <div class="card"><h3>Saved addresses</h3>
    ${S.user.addresses.map(a => `<div class="between" style="margin:6px 0"><span><b>${h(a.label)}</b> - ${h(a.line)}</span>
      <button class="btn alt" onclick="delAddr('${a._id}')">Delete</button></div>`).join('')}
    <hr><div class="row"><input id="al" placeholder="Label (Home/Work)"><input id="ad" placeholder="Full address"></div>
    <button class="btn" onclick="addAddr()">Add address (uses your current location)</button></div>`;
}
async function saveProfile() { S.user = await api('/me', 'PUT', { name: $('#pn').value, email: $('#pe').value }); toast('Saved'); }
async function addAddr() {
  try { S.user = await api('/me/address', 'POST', { label: $('#al').value, line: $('#ad').value, lat: S.loc.lat, lng: S.loc.lng }); profileView(); }
  catch (e) { toast(e.message); }
}
async function delAddr(id) { await api('/me/address/' + id, 'DELETE'); profileView(); }

go('home');
