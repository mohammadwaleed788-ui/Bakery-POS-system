import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { publicApi } from '../../services/api';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import { HandHeartIcon } from '../../components/HandDrawnDetails';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const { addItem } = useCart();

  useEffect(() => {
    setSelectedCategory(searchParams.get('category') || '');
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function loadMenu() {
      try {
        setLoading(true);
        setError('');
        const [cats, prods] = await Promise.all([
          publicApi.getCategories(),
          publicApi.getProducts({ category: selectedCategory || undefined }),
        ]);
        if (!active) return;
        setCategories(cats);
        setProducts(prods);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load menu.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMenu();
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const handleCategorySelect = (catId) => {
    setSelectedCategory(catId);
    if (catId) {
      setSearchParams({ category: catId });
    } else {
      setSearchParams({});
    }
  };

  const handleAddToCart = (product) => {
    addItem(product, 1);
    setToastMsg(`Added "${product.name}" to your cart.`);
    setTimeout(() => setToastMsg(''), 2500);
  };

  const filteredProducts = products.filter((p) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.description && p.description.toLowerCase().includes(q))
    );
  });

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <h1 className="font-serif fw-bold mb-2 d-inline-flex align-items-center gap-2">
          <span>Our Bakery Menu</span>
          <HandHeartIcon size={24} />
        </h1>
        <p className="text-muted mb-0">
          Every treat is baked fresh to order. Please book custom cakes 2&ndash;3 days in advance.
        </p>
      </div>

      {toastMsg && (
        <div
          className="alert alert-success d-flex align-items-center justify-content-between py-2 px-3 mx-auto mb-4"
          style={{ maxWidth: 520 }}
          role="status"
        >
          <span>
            <i className="bi bi-check-circle-fill me-2" />
            {toastMsg}
          </span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="ab-surface-card p-3 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-8 d-flex flex-wrap gap-2">
            <button
              type="button"
              className={`btn btn-sm btn-bakery-outline ${selectedCategory === '' ? 'active' : ''}`}
              onClick={() => handleCategorySelect('')}
            >
              All Items
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                className={`btn btn-sm btn-bakery-outline ${
                  selectedCategory === cat._id ? 'active' : ''
                }`}
                onClick={() => handleCategorySelect(cat._id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="col-lg-4">
            <div className="input-group input-group-sm">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search text-muted" />
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search brownies, cookies, cakes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5 text-muted">
          <div className="spinner-border spinner-border-sm me-2" role="status" />
          Loading menu items...
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="ab-surface-card p-5 text-center text-muted">
          No matching bakery treats found.
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-4">
          {filteredProducts.map((product) => (
            <div className="col" key={product._id}>
              <ProductCard product={product} onAddToCart={handleAddToCart} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
