import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';
import { formatDateTime, formatPrice, ORDER_STATUS_BADGES } from '../../utils/format';

const STATUS_OPTIONS = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

export default function AdminOrdersPage() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [sourceFilter, setSourceFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const token = await getToken();
      const data = await adminApi.getOrders(token, {
        source: sourceFilter || undefined,
        status: statusFilter || undefined,
      });
      setOrders(data);
    } catch (err) {
      setError(err.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [sourceFilter, statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      const token = await getToken();
      const updated = await adminApi.updateOrderStatus(token, orderId, {
        status: newStatus,
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? updated : o)));
      if (selectedOrder?._id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      setError(err.message || 'Failed to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePaymentStatusToggle = async (order) => {
    const nextPaymentStatus = order.paymentStatus === 'Paid' ? 'Pending' : 'Paid';
    try {
      setUpdatingId(order._id);
      const token = await getToken();
      const updated = await adminApi.updateOrderStatus(token, order._id, {
        paymentStatus: nextPaymentStatus,
      });
      setOrders((prev) => prev.map((o) => (o._id === order._id ? updated : o)));
      if (selectedOrder?._id === order._id) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      setError(err.message || 'Failed to update payment status.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <h1 className="font-serif fw-bold mb-1">Orders</h1>
      <p className="text-muted small mb-4">View online customer orders and POS walk-in orders</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {/* Filters */}
      <div className="ab-surface-card p-3 mb-4">
        <div className="row g-2 align-items-center">
          <div className="col-sm-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">Order Source</label>
            <select
              className="form-select form-select-sm"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              <option value="">All Sources</option>
              <option value="online">Online Orders</option>
              <option value="pos">POS Sales</option>
            </select>
          </div>
          <div className="col-sm-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">Status</label>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className={selectedOrder ? 'col-lg-7' : 'col-12'}>
          <div className="ab-surface-card p-3 p-md-4">
            {loading ? (
              <div className="text-muted">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="text-muted">No orders match your filter.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Source</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Payment</th>
                      <th className="text-end">Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order._id}>
                        <td className="fw-semibold">{order.orderNumber}</td>
                        <td>
                          <span className="badge bg-light text-dark border text-uppercase">
                            {order.source}
                          </span>
                        </td>
                        <td>
                          <div>{order.customerName}</div>
                          {order.customerPhone && (
                            <div className="small text-muted">{order.customerPhone}</div>
                          )}
                        </td>
                        <td className="fw-semibold">{formatPrice(order.total)}</td>
                        <td>
                          <select
                            className="form-select form-select-sm"
                            style={{ minWidth: 125 }}
                            value={order.status}
                            disabled={updatingId === order._id}
                            onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`btn btn-sm ${
                              order.paymentStatus === 'Paid'
                                ? 'btn-success'
                                : 'btn-outline-secondary'
                            }`}
                            disabled={updatingId === order._id}
                            onClick={() => handlePaymentStatusToggle(order)}
                          >
                            {order.paymentStatus}
                          </button>
                        </td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-bakery-outline"
                            onClick={() => setSelectedOrder(order)}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {selectedOrder && (
          <div className="col-lg-5">
            <div className="ab-surface-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h2 className="font-serif fs-5 fw-bold mb-0">
                    Order {selectedOrder.orderNumber}
                  </h2>
                  <div className="small text-muted">
                    {formatDateTime(selectedOrder.createdAt)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Close"
                  onClick={() => setSelectedOrder(null)}
                />
              </div>

              <div className="mb-3">
                <span
                  className={`badge me-2 ${
                    ORDER_STATUS_BADGES[selectedOrder.status] || 'bg-secondary'
                  }`}
                >
                  {selectedOrder.status}
                </span>
                <span className="badge bg-light text-dark border text-uppercase">
                  {selectedOrder.source}
                </span>
              </div>

              <div className="small mb-3 border-top border-bottom py-2">
                <div>
                  <strong>Customer:</strong> {selectedOrder.customerName}
                </div>
                {selectedOrder.customerPhone && (
                  <div>
                    <strong>Phone:</strong> {selectedOrder.customerPhone}
                  </div>
                )}
                {selectedOrder.customerAddress && (
                  <div>
                    <strong>Address:</strong> {selectedOrder.customerAddress}
                  </div>
                )}
                <div>
                  <strong>Payment:</strong> {selectedOrder.paymentMethod} (
                  {selectedOrder.paymentStatus})
                </div>
                {selectedOrder.notes && (
                  <div className="mt-1">
                    <strong>Notes:</strong> {selectedOrder.notes}
                  </div>
                )}
              </div>

              <h3 className="fs-6 fw-bold mb-2">Items</h3>
              <div className="mb-3">
                {selectedOrder.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="d-flex justify-content-between small py-1 border-bottom"
                  >
                    <span>
                      {item.name} &times; {item.quantity}
                    </span>
                    <span className="fw-semibold">{formatPrice(item.lineTotal)}</span>
                  </div>
                ))}
              </div>

              <div className="d-flex justify-content-between fw-bold fs-5">
                <span>Total</span>
                <span style={{ color: 'var(--ab-brown)' }}>
                  {formatPrice(selectedOrder.total)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
