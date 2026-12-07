import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';
import { formatDateTime, formatPrice, ORDER_STATUS_BADGES } from '../../utils/format';

export default function AdminDashboardPage() {
  const { getToken } = useAuth();
  const [data, setData] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const token = await getToken();
        const [dash, msgs] = await Promise.all([
          adminApi.getDashboard(token),
          adminApi.getMessages(token),
        ]);
        if (!active) return;
        setData(dash);
        setMessages(msgs.slice(0, 5));
      } catch (err) {
        if (active) setError(err.message || 'Failed to load dashboard.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <div className="py-5 text-center text-muted">
        <div className="spinner-border spinner-border-sm me-2" />
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <div>
          <h1 className="font-serif fw-bold mb-1">Admin Dashboard</h1>
          <p className="text-muted small mb-0">Overview of Aroma Bakes orders, menu, and sales</p>
        </div>
        <Link to="/admin/pos" className="btn btn-bakery">
          <i className="bi bi-calculator me-2" />
          Open POS
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-xl-3">
          <div className="ab-surface-card p-3 h-100">
            <div className="small text-muted">Total Orders</div>
            <div className="fs-2 fw-bold" style={{ color: 'var(--ab-brown)' }}>
              {data?.totalOrders ?? 0}
            </div>
            <div className="small text-muted">Online + POS</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ab-surface-card p-3 h-100">
            <div className="small text-muted">Pending Orders</div>
            <div className="fs-2 fw-bold text-warning-emphasis">
              {data?.pendingOrders ?? 0}
            </div>
            <div className="small text-muted">Awaiting confirmation</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ab-surface-card p-3 h-100">
            <div className="small text-muted">Total Sales</div>
            <div className="fs-2 fw-bold text-success">
              {formatPrice(data?.totalSales ?? 0)}
            </div>
            <div className="small text-muted">{data?.salesCount ?? 0} paid/completed</div>
          </div>
        </div>
        <div className="col-sm-6 col-xl-3">
          <div className="ab-surface-card p-3 h-100">
            <div className="small text-muted">Menu Products</div>
            <div className="fs-2 fw-bold" style={{ color: 'var(--ab-brown)' }}>
              {data?.totalProducts ?? 0}
            </div>
            <div className="small text-muted">{data?.totalCategories ?? 0} categories</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Recent Orders */}
        <div className="col-lg-8">
          <div className="ab-surface-card p-3 p-md-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="font-serif fs-5 fw-bold mb-0">Recent Orders</h2>
              <Link to="/admin/orders" className="btn btn-sm btn-bakery-outline">
                View All
              </Link>
            </div>

            {!data?.recentOrders?.length ? (
              <p className="text-muted small mb-0">No orders placed yet.</p>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Source</th>
                      <th>Customer</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentOrders.map((order) => (
                      <tr key={order._id}>
                        <td className="fw-semibold">{order.orderNumber}</td>
                        <td>
                          <span className="badge bg-light text-dark border text-uppercase">
                            {order.source}
                          </span>
                        </td>
                        <td>{order.customerName}</td>
                        <td className="fw-semibold">{formatPrice(order.total)}</td>
                        <td>
                          <span className={`badge ${ORDER_STATUS_BADGES[order.status] || 'bg-secondary'}`}>
                            {order.status}
                          </span>
                        </td>
                        <td className="small text-muted">{formatDateTime(order.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Recent Contact Inquiries */}
        <div className="col-lg-4">
          <div className="ab-surface-card p-3 p-md-4 h-100">
            <h2 className="font-serif fs-5 fw-bold mb-3">Customer Inquiries</h2>
            {messages.length === 0 ? (
              <p className="text-muted small mb-0">No messages received yet.</p>
            ) : (
              <div className="d-flex flex-column gap-3">
                {messages.map((msg) => (
                  <div key={msg._id} className="border-bottom pb-2">
                    <div className="d-flex justify-content-between small fw-bold">
                      <span>{msg.name}</span>
                      <span className="text-muted fw-normal">
                        {msg.phone || msg.email}
                      </span>
                    </div>
                    <p className="small text-muted mb-1">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
