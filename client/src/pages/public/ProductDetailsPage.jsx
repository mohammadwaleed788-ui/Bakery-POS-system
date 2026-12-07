import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { publicApi } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/format';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      try {
        setLoading(true);
        const data = await publicApi.getProductById(id);
        if (active) setProduct(data);
      } catch (err) {
        if (active) setError(err.message || 'Product not found.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      active = false;
    };
  }, [id]);

  const handleAdd = () => {
    if (!product || !product.isAvailable) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  if (loading) {
    return (
      <div className="container py-5 text-center text-muted">
        <div className="spinner-border spinner-border-sm me-2" role="status" />
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5 text-center">
        <div className="ab-surface-card p-5 mx-auto" style={{ maxWidth: 520 }}>
          <h2 className="font-serif mb-3">Treat Not Found</h2>
          <p className="text-muted mb-4">{error || 'This product is unavailable.'}</p>
          <Link to="/menu" className="btn btn-bakery">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <Link to="/menu" className="text-decoration-none fw-semibold" style={{ color: 'var(--ab-brown)' }}>
          <i className="bi bi-arrow-left me-1" />
          Back to Menu
        </Link>
      </div>

      <div className="ab-surface-card p-4 p-md-5">
        <div className="row g-4 align-items-center">
          <div className="col-md-6">
            <img
              src={product.image || '/images/products/brownies.jpg'}
              alt={product.name}
              className="w-100 rounded-4"
              style={{ maxHeight: 440, objectFit: 'cover' }}
            />
          </div>

          <div className="col-md-6">
            {product.category?.name && (
              <span
                className="badge rounded-pill px-3 py-2 mb-2"
                style={{ backgroundColor: 'var(--ab-beige)', color: 'var(--ab-dark)' }}
              >
                {product.category.name}
              </span>
            )}

            <h1 className="font-serif fw-bold mb-2">{product.name}</h1>

            {product.variant && (
              <div className="text-muted small mb-2">Serving / Size: {product.variant}</div>
            )}

            <div className="fs-3 fw-bold mb-3" style={{ color: 'var(--ab-brown)' }}>
              {formatPrice(product.price)}
            </div>

            <p className="text-muted mb-4" style={{ lineHeight: 1.7 }}>
              {product.description || 'Homemade fresh to order with quality ingredients.'}
            </p>

            {!product.isAvailable ? (
              <div className="alert alert-secondary">
                Currently out of stock / unavailable for ordering.
              </div>
            ) : (
              <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
                <div className="input-group" style={{ width: 135 }}>
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className="form-control text-center"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setQuantity((q) => q + 1)}
                  >
                    +
                  </button>
                </div>

                <button type="button" className="btn btn-bakery px-4" onClick={handleAdd}>
                  <i className="bi bi-bag-plus me-2" />
                  Add to Cart
                </button>

                <button
                  type="button"
                  className="btn btn-bakery-outline"
                  onClick={() => {
                    addItem(product, quantity);
                    navigate('/cart');
                  }}
                >
                  Order Now
                </button>
              </div>
            )}

            {added && (
              <div className="alert alert-success py-2 small">
                Added to your cart! <Link to="/cart">View Cart</Link>
              </div>
            )}

            <div className="border-top pt-3 small text-muted">
              <i className="bi bi-calendar-heart me-2" style={{ color: 'var(--ab-brown)' }} />
              Baked fresh to order &middot; Please place custom cake requests 2&ndash;3 days ahead.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
