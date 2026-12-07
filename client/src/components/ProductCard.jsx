import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format';

export default function ProductCard({ product, compact = false, onAddToCart }) {
  return (
    <div className="ab-product-card d-flex flex-column">
      <Link to={`/products/${product._id}`} className="text-decoration-none">
        <div className="ab-product-img-wrap">
          <img
            src={product.image || '/images/products/brownies.jpg'}
            alt={product.name}
            className="ab-product-img"
            loading="lazy"
          />
        </div>
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1 text-center">
        <Link
          to={`/products/${product._id}`}
          className="text-decoration-none"
          style={{ color: 'var(--ab-dark)' }}
        >
          <h3 className="font-serif fs-5 fw-bold mb-1">{product.name}</h3>
        </Link>

        {compact ? (
          <div className="small fw-semibold mt-auto pt-1" style={{ color: 'var(--ab-muted)' }}>
            {formatPrice(product.price)}
          </div>
        ) : (
          <>
            {product.variant && (
              <div className="small text-muted mb-1">{product.variant}</div>
            )}
            <p className="small text-muted mb-3 flex-grow-1">
              {product.description || 'Freshly baked to order with love.'}
            </p>
            <div className="d-flex align-items-center justify-content-between gap-2 pt-2 border-top">
              <span className="fw-bold fs-6" style={{ color: 'var(--ab-brown)' }}>
                {formatPrice(product.price)}
              </span>
              {onAddToCart && (
                <button
                  type="button"
                  className="btn btn-sm btn-bakery px-3"
                  onClick={() => onAddToCart(product)}
                >
                  <i className="bi bi-bag-plus me-1" />
                  Add
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
