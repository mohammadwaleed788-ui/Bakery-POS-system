import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';
import { formatDateTime, formatPrice } from '../../utils/format';
import ReceiptView from '../../components/ReceiptView';

export default function AdminSalesPage() {
  const { getToken } = useAuth();
  const [salesData, setSalesData] = useState(null);
  const [receiptOrder, setReceiptOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadSales() {
      try {
        setLoading(true);
        const token = await getToken();
        const data = await adminApi.getSales(token);
        if (active) setSalesData(data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load sales.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSales();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (receiptOrder) {
    return (
      <div>
        <div className="mb-3 no-print">
          <button
            type="button"
            className="btn btn-sm btn-bakery-outline"
            onClick={() => setReceiptOrder(null)}
          >
            <i className="bi bi-arrow-left me-1" />
            Back to Sales
          </button>
        </div>
        <ReceiptView order={receiptOrder} onClose={() => setReceiptOrder(null)} />
      </div>
    );
  }

  const summary = salesData?.summary || {};
  const sales = salesData?.sales || [];

  return (
    <div>
      <h1 className="font-serif fw-bold mb-1">Sales Summary</h1>
      <p className="text-muted small mb-4">Completed &amp; paid orders across online and POS</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      {loading ? (
        <div className="text-muted">Loading sales...</div>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6 col-xl-3">
              <div className="ab-surface-card p-3">
                <div className="small text-muted">Total Revenue</div>
                <div className="fs-3 fw-bold text-success">
                  {formatPrice(summary.totalRevenue)}
                </div>
                <div className="small text-muted">{summary.totalSalesCount || 0} sales</div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ab-surface-card p-3">
                <div className="small text-muted">POS Revenue</div>
                <div className="fs-3 fw-bold" style={{ color: 'var(--ab-brown)' }}>
                  {formatPrice(summary.posRevenue)}
                </div>
                <div className="small text-muted">In-person walk-in</div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ab-surface-card p-3">
                <div className="small text-muted">Online Revenue</div>
                <div className="fs-3 fw-bold" style={{ color: 'var(--ab-brown)' }}>
                  {formatPrice(summary.onlineRevenue)}
                </div>
                <div className="small text-muted">Website orders</div>
              </div>
            </div>
            <div className="col-sm-6 col-xl-3">
              <div className="ab-surface-card p-3">
                <div className="small text-muted">By Payment Method</div>
                <div className="small mt-1">
                  <strong>Cash:</strong> {formatPrice(summary.cashTotal)}
                </div>
                <div className="small">
                  <strong>Bank Transfer:</strong> {formatPrice(summary.bankTransferTotal)}
                </div>
              </div>
            </div>
          </div>

          <div className="ab-surface-card p-3 p-md-4">
            <h2 className="font-serif fs-5 fw-bold mb-3">Sales History</h2>
            {sales.length === 0 ? (
              <div className="text-muted">No completed sales recorded yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Source</th>
                      <th>Customer</th>
                      <th>Payment</th>
                      <th>Total</th>
                      <th>Date</th>
                      <th className="text-end">Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sales.map((sale) => (
                      <tr key={sale._id}>
                        <td className="fw-semibold">{sale.orderNumber}</td>
                        <td>
                          <span className="badge bg-light text-dark border text-uppercase">
                            {sale.source}
                          </span>
                        </td>
                        <td>{sale.customerName}</td>
                        <td>{sale.paymentMethod}</td>
                        <td className="fw-semibold">{formatPrice(sale.total)}</td>
                        <td className="small text-muted">{formatDateTime(sale.createdAt)}</td>
                        <td className="text-end">
                          <button
                            type="button"
                            className="btn btn-sm btn-bakery-outline"
                            onClick={() => setReceiptOrder(sale)}
                          >
                            <i className="bi bi-receipt me-1" />
                            Receipt
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
