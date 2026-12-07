import { formatDateTime, formatPrice } from '../utils/format';

export default function ReceiptView({ order, onClose, onNewSale }) {
  if (!order) return null;

  return (
    <div className="ab-surface-card p-4 mx-auto ab-printable-receipt" style={{ maxWidth: 420 }}>
      <div className="text-center border-bottom pb-3 mb-3">
        <img
          src="/images/logo.png"
          alt="Aroma Bakes"
          className="mb-2"
          style={{ width: 54, height: 54 }}
        />
        <div className="font-brand fw-bold fs-5" style={{ color: 'var(--ab-brown)' }}>
          AROMA BAKES
        </div>
        <div className="small text-muted">Made fresh, made with love</div>
        <div className="small text-muted">Phone: 03302211444 &middot; @aromabakess</div>
      </div>

      <div className="small mb-3">
        <div className="d-flex justify-content-between">
          <span className="text-muted">Receipt / Order #</span>
          <strong className="text-dark">{order.orderNumber}</strong>
        </div>
        <div className="d-flex justify-content-between">
          <span className="text-muted">Date</span>
          <span>{formatDateTime(order.createdAt)}</span>
        </div>
        <div className="d-flex justify-content-between">
          <span className="text-muted">Customer</span>
          <span>{order.customerName || 'Walk-in Customer'}</span>
        </div>
        <div className="d-flex justify-content-between">
          <span className="text-muted">Payment</span>
          <span>
            {order.paymentMethod} ({order.paymentStatus})
          </span>
        </div>
      </div>

      <div className="border-top border-bottom py-2 mb-3">
        <div className="d-flex justify-content-between small fw-bold text-muted mb-1">
          <span>Item</span>
          <span>Amount</span>
        </div>
        {order.items?.map((item, idx) => (
          <div key={idx} className="d-flex justify-content-between small py-1">
            <span>
              {item.name} &times; {item.quantity}
              <span className="text-muted"> (@ {formatPrice(item.price)})</span>
            </span>
            <span className="fw-semibold">{formatPrice(item.lineTotal)}</span>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between small mb-1">
        <span>Subtotal</span>
        <span>{formatPrice(order.subtotal)}</span>
      </div>
      <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
        <span>Total</span>
        <span style={{ color: 'var(--ab-brown)' }}>{formatPrice(order.total)}</span>
      </div>

      <div className="text-center small text-muted border-top pt-2 mb-3">
        Thank you for supporting Aroma Bakes!
      </div>

      <div className="d-flex gap-2 no-print">
        <button
          type="button"
          className="btn btn-bakery flex-grow-1"
          onClick={() => window.print()}
        >
          <i className="bi bi-printer me-1" />
          Print Receipt
        </button>
        {onNewSale && (
          <button
            type="button"
            className="btn btn-bakery-outline"
            onClick={onNewSale}
          >
            New Sale
          </button>
        )}
        {onClose && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
          >
            Close
          </button>
        )}
      </div>
    </div>
  );
}
