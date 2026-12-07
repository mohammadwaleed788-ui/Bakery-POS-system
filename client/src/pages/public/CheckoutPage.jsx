import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { publicApi } from '../../services/api';
import { formatPrice } from '../../utils/format';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerAddress: '',
    paymentMethod: 'Cash on Delivery',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-5 text-center mx-auto" style={{ maxWidth: 520 }}>
          <h1 className="font-serif fw-bold mb-2">No Items in Cart</h1>
          <p className="text-muted mb-4">Add items from our menu before checking out.</p>
          <Link to="/menu" className="btn btn-bakery">
            Go to Menu
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.customerName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!form.customerPhone.trim()) {
      setError('Please enter your phone number so we can confirm your order.');
      return;
    }

    try {
      setSubmitting(true);
      const orderPayload = {
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerAddress: form.customerAddress.trim(),
        paymentMethod: form.paymentMethod,
        notes: form.notes.trim(),
        items: items.map((item) => ({
          productId: item._id,
          quantity: item.quantity,
        })),
      };

      const createdOrder = await publicApi.placeOrder(orderPayload);
      clearCart();
      navigate('/order-confirmation', { state: { order: createdOrder } });
    } catch (err) {
      setError(err.message || 'Unable to place order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <h1 className="font-serif fw-bold mb-4">Guest Checkout</h1>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-4 fw-bold mb-3">Customer Details</h2>
            <p className="small text-muted mb-4">
              No account needed! Just enter your contact details and we&apos;ll confirm your order.
            </p>

            {error && <div className="alert alert-danger py-2">{error}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label className="form-label fw-semibold">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="e.g. Ayesha Khan"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Phone Number *</label>
                <input
                  type="tel"
                  className="form-control"
                  value={form.customerPhone}
                  onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                  placeholder="e.g. 0300-1234567"
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Delivery Address (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.customerAddress}
                  onChange={(e) => setForm({ ...form, customerAddress: e.target.value })}
                  placeholder="Leave blank if picking up directly"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold">Payment Preference</label>
                <select
                  className="form-select"
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                >
                  <option value="Cash on Delivery">Cash on Delivery / Pickup</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold">Order Notes (Optional)</label>
                <textarea
                  rows="3"
                  className="form-control"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Custom message on cake, preferred delivery date, allergies..."
                />
              </div>

              <button type="submit" className="btn btn-bakery px-4" disabled={submitting}>
                {submitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-4 fw-bold mb-3">Order Summary</h2>
            <div className="d-flex flex-column gap-2 mb-3">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="d-flex justify-content-between align-items-center py-2 border-bottom"
                >
                  <div>
                    <div className="fw-semibold">{item.name}</div>
                    <div className="small text-muted">
                      {item.quantity} &times; {formatPrice(item.price)}
                    </div>
                  </div>
                  <div className="fw-semibold">{formatPrice(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            <div className="d-flex justify-content-between fs-5 fw-bold pt-2">
              <span>Total</span>
              <span style={{ color: 'var(--ab-brown)' }}>{formatPrice(subtotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
