import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../../utils/format';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-5 text-center mx-auto" style={{ maxWidth: 540 }}>
          <h1 className="font-serif fw-bold mb-2">Order Confirmation</h1>
          <p className="text-muted mb-4">
            We couldn&apos;t find a recent order in this session. Browse our menu to place a new
            order!
          </p>
          <Link to="/menu" className="btn btn-bakery">
            Explore Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="ab-surface-card p-4 p-md-5 mx-auto" style={{ maxWidth: 680 }}>
        <div className="text-center mb-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-circle mb-3"
            style={{ width: 64, height: 64, backgroundColor: 'var(--ab-beige-soft)' }}
          >
            <i className="bi bi-check2-circle fs-1" style={{ color: 'var(--ab-brown)' }} />
          </div>
          <h1 className="font-serif fw-bold mb-2">Thank You for Your Order!</h1>
          <p className="text-muted mb-1">
            Your order has been received and will be freshly baked with love.
          </p>
          <div className="mt-3">
            <span className="small text-uppercase text-muted d-block">Order Number</span>
            <span className="fs-4 fw-bold" style={{ color: 'var(--ab-brown)' }}>
              {order.orderNumber}
            </span>
          </div>
        </div>

        <div className="border-top border-bottom py-3 mb-4">
          <div className="row g-2 small">
            <div className="col-sm-6">
              <strong>Customer:</strong> {order.customerName}
            </div>
            <div className="col-sm-6">
              <strong>Phone:</strong> {order.customerPhone}
            </div>
            {order.customerAddress && (
              <div className="col-12">
                <strong>Address:</strong> {order.customerAddress}
              </div>
            )}
            <div className="col-sm-6">
              <strong>Payment:</strong> {order.paymentMethod}
            </div>
            <div className="col-sm-6">
              <strong>Status:</strong> {order.status}
            </div>
          </div>
        </div>

        <h2 className="font-serif fs-5 fw-bold mb-3">Items Ordered</h2>
        <div className="mb-3">
          {order.items?.map((item, idx) => (
            <div key={idx} className="d-flex justify-content-between py-2 border-bottom">
              <span>
                {item.name} &times; {item.quantity}
              </span>
              <span className="fw-semibold">{formatPrice(item.lineTotal)}</span>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between fs-5 fw-bold mb-4">
          <span>Total</span>
          <span style={{ color: 'var(--ab-brown)' }}>{formatPrice(order.total)}</span>
        </div>

        <div className="text-center">
          <p className="small text-muted mb-3">
            Need to adjust anything? Call or WhatsApp us at <strong>03302211444</strong> with your
            order number.
          </p>
          <Link to="/menu" className="btn btn-bakery">
            Back to Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
