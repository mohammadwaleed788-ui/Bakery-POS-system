import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/format';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-5 text-center mx-auto" style={{ maxWidth: 540 }}>
          <i className="bi bi-cart3 display-4 mb-3 d-block" style={{ color: 'var(--ab-brown)' }} />
          <h1 className="font-serif fw-bold mb-2">Your Cart is Empty</h1>
          <p className="text-muted mb-4">
            Browse our freshly baked brownies, cookies, banana bread, and cakes to start your
            order.
          </p>
          <Link to="/menu" className="btn btn-bakery px-4">
            Browse Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="font-serif fw-bold mb-0">Your Cart</h1>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={clearCart}>
          Clear Cart
        </button>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="ab-surface-card p-3 p-md-4">
            {items.map((item) => (
              <div
                key={item._id}
                className="d-flex flex-wrap align-items-center justify-content-between gap-3 py-3 border-bottom"
              >
                <div className="d-flex align-items-center gap-3">
                  <img
                    src={item.image || '/images/products/brownies.jpg'}
                    alt={item.name}
                    className="rounded-3"
                    style={{ width: 76, height: 76, objectFit: 'cover' }}
                  />
                  <div>
                    <Link
                      to={`/products/${item._id}`}
                      className="fw-bold text-decoration-none"
                      style={{ color: 'var(--ab-dark)' }}
                    >
                      {item.name}
                    </Link>
                    {item.variant && <div className="small text-muted">{item.variant}</div>}
                    <div className="small fw-semibold" style={{ color: 'var(--ab-brown)' }}>
                      {formatPrice(item.price)} each
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-3">
                  <div className="input-group input-group-sm" style={{ width: 115 }}>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    >
                      &minus;
                    </button>
                    <input
                      type="text"
                      readOnly
                      className="form-control text-center bg-white"
                      value={item.quantity}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className="fw-bold text-end" style={{ minWidth: 90 }}>
                    {formatPrice(item.price * item.quantity)}
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeItem(item._id)}
                    aria-label={`Remove ${item.name}`}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="ab-surface-card p-4">
            <h2 className="font-serif fs-4 fw-bold mb-3">Order Summary</h2>
            <div className="d-flex justify-content-between mb-2">
              <span className="text-muted">Subtotal</span>
              <span className="fw-semibold">{formatPrice(subtotal)}</span>
            </div>
            <div className="d-flex justify-content-between border-top pt-3 mb-4 fs-5 fw-bold">
              <span>Total</span>
              <span style={{ color: 'var(--ab-brown)' }}>{formatPrice(subtotal)}</span>
            </div>

            <Link to="/checkout" className="btn btn-bakery w-100 mb-2">
              Proceed to Checkout
            </Link>
            <Link to="/menu" className="btn btn-bakery-outline w-100">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
