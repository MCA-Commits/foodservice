import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowLeft, Banknote, Check, ChevronRight, CreditCard, MapPin,
  Plus, ShieldCheck, ShoppingBag, Smartphone, Tag, Trash2, X,
} from 'lucide-react';
import './styles.css';

function getCartId() {
  const key = 'fsow-cart-id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

function getUserId() {
  const key = 'fsow-user-id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(key, id);
  }
  return id;
}

function App() {
  const [cartId] = useState(getCartId);
  const [userId] = useState(getUserId);
  const [cart, setCart] = useState({ items: [], instructions: '' });
  const [addresses, setAddresses] = useState([]);
  const [selectedAddress, setSelectedAddress] = useState('');
  const [payment, setPayment] = useState('upi');
  const [promoInput, setPromoInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAddress, setShowAddress] = useState(false);
  const [showSuccess, setShowSuccess] = useState(null);

  const apiHeaders = { 'Content-Type': 'application/json', 'x-user-id': userId };

  useEffect(() => {
    Promise.all([
      fetch(`/api/cart/${cartId}`).then((response) => response.ok ? response.json() : Promise.reject()),
      fetch('/api/addresses', { headers: { 'x-user-id': userId } }).then((response) => response.ok ? response.json() : Promise.reject()),
    ])
      .then(([cartData, addressData]) => {
        setCart(cartData);
        setAddresses(addressData);
        setSelectedAddress(addressData.find((address) => address.isDefault)?._id || addressData[0]?._id || '');
      })
      .catch(() => setMessage('Unable to connect to the FSOW server'))
      .finally(() => setLoading(false));
  }, [cartId, userId]);

  const subtotal = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart.items]
  );

  const discount = useMemo(() => {
    if (!coupon || subtotal < (coupon.minimumSubtotal || 0)) return 0;
    let value = coupon.type === 'percentage'
      ? Math.round(subtotal * coupon.value / 100)
      : coupon.value;
    if (coupon.maximumDiscount != null) value = Math.min(value, coupon.maximumDiscount);
    return Math.min(value, subtotal);
  }, [coupon, subtotal]);

  const deliveryFee = subtotal > 0 ? 49 : 0;
  const gst = Math.round(subtotal * 0.05);
  const total = Math.max(0, subtotal - discount + deliveryFee + gst);

  const saveCart = async (items, instructions = cart.instructions) => {
    setCart((current) => ({ ...current, items, instructions }));
    await fetch(`/api/cart/${cartId}`, {
      method: 'PUT',
      headers: apiHeaders,
      body: JSON.stringify({ items, instructions }),
    });
  };

  const updateQuantity = (id, change) => {
    const next = cart.items
      .map((item) => item.menuItemId === id ? { ...item, quantity: item.quantity + change } : item)
      .filter((item) => item.quantity > 0);
    saveCart(next).catch(() => setMessage('Could not update the cart'));
  };

  const removeItem = (id) => {
    const next = cart.items.filter((item) => item.menuItemId !== id);
    saveCart(next).catch(() => setMessage('Could not remove the item'));
  };

  const updateInstructions = (instructions) => {
    setCart((current) => ({ ...current, instructions }));
  };

  const saveInstructions = () => {
    saveCart(cart.items, cart.instructions).catch(() => setMessage('Could not save instructions'));
  };

  const validatePromo = async () => {
    setMessage('');
    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({ code: promoInput }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setCoupon(data);
    } catch (error) {
      setCoupon(null);
      setMessage(error.message);
    }
  };

  const placeOrder = async () => {
    if (!selectedAddress) {
      setMessage('Select a delivery address');
      return;
    }
    if (!cart.items.length) {
      setMessage('Your cart is empty');
      return;
    }
    setMessage('');
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify({
          cartId,
          addressId: selectedAddress,
          paymentMethod: payment,
          couponCode: coupon?.code,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);
      setCart({ items: [], instructions: '' });
      setCoupon(null);
      setPromoInput('');
      setShowSuccess(data.orderId);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const addAddress = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    payload.isDefault = addresses.length === 0;
    try {
      const response = await fetch('/api/addresses', {
        method: 'POST',
        headers: apiHeaders,
        body: JSON.stringify(payload),
      });
      const address = await response.json();
      if (!response.ok) throw new Error(address.message);
      setAddresses((current) => [...current, address]);
      setSelectedAddress(address._id);
      setShowAddress(false);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark"><span>F</span></div>
          <div><strong>FSOW</strong><small>Food Service</small></div>
        </div>
        <nav><a href="#cart">Cart</a><a href="#checkout" className="active">Checkout</a></nav>
        <div className="profile">FS</div>
      </header>

      <main>
        <a className="back" href="/"><ArrowLeft size={16} /> Back to restaurant</a>
        <div className="page-heading">
          <div><p className="eyebrow">Checkout</p><h1>Complete your order</h1></div>
          <div className="secure"><ShieldCheck size={15} /> Secure checkout</div>
        </div>

        {loading ? (
          <div className="loading">Loading checkout...</div>
        ) : (
          <div className="checkout-grid">
            <section className="left-column" id="checkout">
              <div className="card">
                <CardHeading step="1" title="Delivery address" subtitle="Where should we deliver your order?" />
                <div className="address-grid">
                  {addresses.map((address) => (
                    <button
                      type="button"
                      key={address._id}
                      className={`address-option ${selectedAddress === address._id ? 'selected' : ''}`}
                      onClick={() => setSelectedAddress(address._id)}
                    >
                      <div className="address-top">
                        <span className="address-icon"><MapPin size={16} /></span>
                        <strong>{address.label}</strong>
                        {selectedAddress === address._id && <span className="radio-check"><Check size={12} /></span>}
                      </div>
                      <b>{address.recipient}</b>
                      <p>{address.line1}{address.line2 && `, ${address.line2}`}<br />{address.city}, {address.state} {address.postalCode}</p>
                    </button>
                  ))}
                  <button type="button" className="address-option add-address" onClick={() => setShowAddress(true)}>
                    <span className="add-icon"><Plus size={18} /></span>
                    <strong>Add new address</strong>
                  </button>
                </div>
              </div>

              <div className="card">
                <CardHeading step="2" title="Payment method" subtitle="Choose how you'd like to pay" />
                <div className="payment-list">
                  {[
                    ['upi', Smartphone, 'UPI', 'Google Pay, PhonePe, Paytm'],
                    ['card', CreditCard, 'Credit / Debit Card', 'Visa, Mastercard & RuPay'],
                    ['cod', Banknote, 'Cash on Delivery', 'Pay when your order arrives'],
                  ].map(([id, Icon, title, detail]) => (
                    <button type="button" key={id} className={`payment-option ${payment === id ? 'selected' : ''}`} onClick={() => setPayment(id)}>
                      <span className="payment-icon"><Icon size={19} /></span>
                      <span className="payment-text"><strong>{title}</strong><small>{detail}</small></span>
                      <span className="radio">{payment === id && <span />}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>

            <aside className="right-column" id="cart">
              <div className="card cart-card">
                <div className="cart-heading">
                  <div><h2>Your cart</h2><p>{cart.items.reduce((sum, item) => sum + item.quantity, 0)} items</p></div>
                  <ShoppingBag size={20} />
                </div>

                <div className="cart-items">
                  {cart.items.length ? cart.items.map((item) => (
                    <div className="cart-item" key={item.menuItemId}>
                      {item.image ? <img src={item.image} alt="" /> : <div className="item-placeholder"><ShoppingBag size={19} /></div>}
                      <div className="item-info">
                        <strong>{item.name}</strong>
                        {item.description && <small>{item.description}</small>}
                        <span>₹{item.price}</span>
                      </div>
                      <div className="quantity-control">
                        <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => updateQuantity(item.menuItemId, -1)}>
                          {item.quantity === 1 ? <Trash2 size={12} /> : '−'}
                        </button>
                        <span>{item.quantity}</span>
                        <button type="button" aria-label={`Increase ${item.name}`} onClick={() => updateQuantity(item.menuItemId, 1)}>+</button>
                      </div>
                    </div>
                  )) : (
                    <div className="empty-cart"><ShoppingBag size={25} /><strong>Your cart is empty</strong></div>
                  )}
                </div>

                <div className="instructions">
                  <label htmlFor="instructions">Cooking instructions</label>
                  <textarea
                    id="instructions"
                    value={cart.instructions}
                    onChange={(event) => updateInstructions(event.target.value)}
                    onBlur={saveInstructions}
                    placeholder="Example: Less spicy, no cutlery"
                    rows="2"
                  />
                </div>

                <div className="promo">
                  <Tag size={17} />
                  <input value={promoInput} onChange={(event) => setPromoInput(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && validatePromo()} placeholder="Enter promo code" />
                  <button type="button" onClick={validatePromo}>Apply</button>
                </div>
                {coupon && <p className="promo-success"><Check size={12} /> {coupon.code} applied</p>}
                {message && <p className="promo-error">{message}</p>}

                <div className="bill">
                  <div><span>Item subtotal</span><b>₹{subtotal}</b></div>
                  {coupon && <div className="discount"><span>Promo discount</span><b>− ₹{discount}</b></div>}
                  <div><span>Delivery fee</span><b>₹{deliveryFee}</b></div>
                  <div><span>GST (5%)</span><b>₹{gst}</b></div>
                  <div className="total"><span>To pay</span><b>₹{total}</b></div>
                </div>
                <button type="button" className="place-order" disabled={!cart.items.length} onClick={placeOrder}>
                  Place order <span>₹{total}</span>
                </button>
              </div>
            </aside>
          </div>
        )}
      </main>

      {showAddress && (
        <div className="modal-backdrop">
          <form className="address-modal" onSubmit={addAddress}>
            <button type="button" className="modal-close" onClick={() => setShowAddress(false)}><X size={17} /></button>
            <h2>Add delivery address</h2>
            <div className="form-grid">
              <label>Label<input name="label" placeholder="Home / Work" required /></label>
              <label>Recipient name<input name="recipient" required /></label>
              <label>Phone number<input name="phone" type="tel" required /></label>
              <label>Address line 1<input name="line1" required /></label>
              <label>Address line 2<input name="line2" /></label>
              <label>City<input name="city" required /></label>
              <label>State<input name="state" required /></label>
              <label>Postal code<input name="postalCode" required /></label>
            </div>
            <button className="place-order" type="submit">Save address <ChevronRight size={16} /></button>
          </form>
        </div>
      )}

      {showSuccess && (
        <div className="modal-backdrop">
          <div className="success-modal">
            <button type="button" className="modal-close" onClick={() => setShowSuccess(null)}><X size={17} /></button>
            <div className="success-icon"><Check size={27} /></div>
            <p className="eyebrow">Order confirmed</p>
            <h2>Order placed successfully</h2>
            <p>Order ID: <strong>{showSuccess}</strong></p>
            <button type="button" className="place-order" onClick={() => setShowSuccess(null)}>Continue <ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}

function CardHeading({ step, title, subtitle }) {
  return (
    <div className="card-title">
      <div className="step">{step}</div>
      <div><h2>{title}</h2><p>{subtitle}</p></div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
