import { useEffect, useState } from 'react';
import { useAuth } from '@clerk/react';
import { adminApi } from '../../services/api';
import { formatPrice } from '../../utils/format';
import ReceiptView from '../../components/ReceiptView';

export default function AdminPosPage() {
  const { getToken } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [saleItems, setSaleItems] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [completedReceipt, setCompletedReceipt] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadPosData() {
      try {
        setLoading(true);
        const token = await getToken();
        const [prods, cats] = await Promise.all([
          adminApi.getProducts(token),
          adminApi.getCategories(token),
        ]);
        if (!active) return;
        setProducts(prods);
        setCategories(cats);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load POS catalog.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadPosData();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addProductToSale = (product) => {
    setSaleItems((prev) => {
      const existing = prev.find((i) => i._id === product._id);
      if (existing) {
        return prev.map((i) =>
          i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          _id: product._id,
          name: product.name,
          price: Number(product.price),
          quantity: 1,
        },
      ];
    });
  };

  const updateQty = (productId, qty) => {
    if (qty <= 0) {
      setSaleItems((prev) => prev.filter((i) => i._id !== productId));
      return;
    }
    setSaleItems((prev) =>
      prev.map((i) => (i._id === productId ? { ...i, quantity: qty } : i))
    );
  };

  const removeFromSale = (productId) => {
    setSaleItems((prev) => prev.filter((i) => i._id !== productId));
  };

  const subtotal = saleItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCompleteSale = async (e) => {
    e.preventDefault();
    setError('');
    if (saleItems.length === 0) {
      setError('Add at least one product to complete the sale.');
      return;
    }

    try {
      setSubmitting(true);
      const token = await getToken();
      const createdOrder = await adminApi.createPosSale(token, {
        items: saleItems.map((i) => ({ productId: i._id, quantity: i.quantity })),
        paymentMethod,
        customerName: customerName.trim() || 'Walk-in Customer',
        customerPhone: customerPhone.trim(),
        notes: notes.trim(),
      });

      setCompletedReceipt(createdOrder);
      setSaleItems([]);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
    } catch (err) {
      setError(err.message || 'Failed to complete POS sale.');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchesCat =
      !selectedCategory || (p.category?._id || p.category) === selectedCategory;
    const matchesSearch =
      !search.trim() || p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (completedReceipt) {
    return (
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4 no-print">
          <div>
            <h1 className="font-serif fw-bold mb-1">Sale Completed</h1>
            <p className="text-muted small mb-0">
              Saved as POS order {completedReceipt.orderNumber}
            </p>
          </div>
        </div>
        <ReceiptView
          order={completedReceipt}
          onNewSale={() => setCompletedReceipt(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-serif fw-bold mb-1">Point of Sale (POS)</h1>
      <p className="text-muted small mb-4">Record walk-in bakery sales and print receipts</p>

      {error && <div className="alert alert-danger py-2">{error}</div>}

      <div className="row g-4">
        {/* Product Selection */}
        <div className="col-lg-7">
          <div className="ab-surface-card p-3 mb-3">
            <div className="row g-2 align-items-center">
              <div className="col-md-5">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="col-md-7 d-flex flex-wrap gap-1">
                <button
                  type="button"
                  className={`btn btn-sm btn-bakery-outline py-1 px-2 ${
                    selectedCategory === '' ? 'active' : ''
                  }`}
                  onClick={() => setSelectedCategory('')}
                >
                  All
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id}
                    type="button"
                    className={`btn btn-sm btn-bakery-outline py-1 px-2 ${
                      selectedCategory === cat._id ? 'active' : ''
                    }`}
                    onClick={() => setSelectedCategory(cat._id)}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {loading ? (
            <div className="text-muted">Loading products...</div>
          ) : filteredProducts.length === 0 ? (
            <div className="ab-surface-card p-4 text-center text-muted">
              No products found.
            </div>
          ) : (
            <div className="row row-cols-2 row-cols-sm-3 g-3">
              {filteredProducts.map((product) => (
                <div className="col" key={product._id}>
                  <button
                    type="button"
                    className="ab-pos-product-tile p-2 w-100 h-100 d-flex flex-column"
                    onClick={() => addProductToSale(product)}
                  >
                    <img
                      src={product.image || '/images/products/brownies.jpg'}
                      alt={product.name}
                      className="w-100 rounded mb-2"
                      style={{ height: 105, objectFit: 'cover' }}
                    />
                    <div className="fw-bold small text-dark">{product.name}</div>
                    {product.variant && (
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                        {product.variant}
                      </div>
                    )}
                    <div
                      className="fw-bold small mt-auto pt-1"
                      style={{ color: 'var(--ab-brown)' }}
                    >
                      {formatPrice(product.price)}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Current Sale Cart */}
        <div className="col-lg-5">
          <div className="ab-surface-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="font-serif fs-5 fw-bold mb-0">Current Sale</h2>
              {saleItems.length > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setSaleItems([])}
                >
                  Clear
                </button>
              )}
            </div>

            {saleItems.length === 0 ? (
              <div className="text-center text-muted py-4 border rounded mb-3">
                Select products on the left to add them to this sale.
              </div>
            ) : (
              <div className="mb-3" style={{ maxHeight: 280, overflowY: 'auto' }}>
                {saleItems.map((item) => (
                  <div
                    key={item._id}
                    className="d-flex justify-content-between align-items-center gap-2 py-2 border-bottom"
                  >
                    <div className="flex-grow-1">
                      <div className="fw-semibold small">{item.name}</div>
                      <div className="small text-muted">{formatPrice(item.price)} each</div>
                    </div>

                    <div className="input-group input-group-sm" style={{ width: 96 }}>
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => updateQty(item._id, item.quantity - 1)}
                      >
                        &minus;
                      </button>
                      <input
                        type="text"
                        readOnly
                        className="form-control text-center bg-white px-1"
                        value={item.quantity}
                      />
                      <button
                        type="button"
                        className="btn btn-outline-secondary"
                        onClick={() => updateQty(item._id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="fw-semibold small text-end" style={{ minWidth: 72 }}>
                      {formatPrice(item.price * item.quantity)}
                    </div>

                    <button
                      type="button"
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => removeFromSale(item._id)}
                      aria-label={`Remove ${item.name}`}
                    >
                      <i className="bi bi-x-lg" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleCompleteSale}>
              <div className="row g-2 mb-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">
                    Customer Name (Optional)
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Walk-in Customer"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">
                    Phone (Optional)
                  </label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="03XX-XXXXXXX"
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold mb-1">Payment Method</label>
                <div className="d-flex gap-2">
                  {['Cash', 'Bank Transfer'].map((method) => (
                    <button
                      key={method}
                      type="button"
                      className={`btn btn-sm flex-grow-1 ${
                        paymentMethod === method ? 'btn-bakery' : 'btn-bakery-outline'
                      }`}
                      onClick={() => setPaymentMethod(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional sale note..."
                />
              </div>

              <div className="border-top pt-3 mb-3">
                <div className="d-flex justify-content-between small text-muted mb-1">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between fs-5 fw-bold">
                  <span>Total</span>
                  <span style={{ color: 'var(--ab-brown)' }}>{formatPrice(subtotal)}</span>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-bakery w-100"
                disabled={submitting || saleItems.length === 0}
              >
                {submitting ? 'Processing Sale...' : 'Complete Sale & Generate Receipt'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
