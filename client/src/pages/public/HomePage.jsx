import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../services/api';
import ProductCard from '../../components/ProductCard';
import { HandHeartIcon, HeroSparkleIcon } from '../../components/HandDrawnDetails';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        setLoading(true);
        const products = await publicApi.getProducts();
        if (!active) return;

        const favourites = products.filter((p) => p.isFeatured);
        const displayList = (favourites.length > 0 ? favourites : products).slice(0, 4);
        setFeaturedProducts(displayList);
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load bakery menu right now.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero Banner */}
      <section className="ab-hero">
        <div className="container-fluid px-0">
          <div className="row g-0 align-items-center">
            <div className="col-lg-6 py-5 px-4 px-md-5">
              <div className="mx-auto" style={{ maxWidth: '540px' }}>
                <div className="ab-hero-eyebrow mb-2 ms-sm-4 ps-sm-2">
                  Home-Baked Small Batch Treats
                </div>
                <div className="d-flex align-items-start gap-2">
                  <HeroSparkleIcon className="d-none d-sm-block mt-2 flex-shrink-0" />
                  <div>
                    <h1 className="ab-hero-title mb-3">
                      Made fresh,
                      <br />
                      <span className="ab-hero-underline">made with love</span>{' '}
                      <HandHeartIcon size={32} className="align-baseline ms-1" />
                    </h1>
                    <p className="ab-hero-subtitle mb-4">
                      Homemade brownies, cookies, cakes &amp; more
                    </p>
                    <Link
                      to="/menu"
                      className="btn btn-bakery px-4 py-2 d-inline-flex align-items-center gap-2"
                    >
                      <span>Explore Menu</span>
                      <i className="bi bi-arrow-right" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6 p-3 p-lg-0">
              <div className="ab-hero-img-wrap">
                <img
                  src="/images/hero-brownies.jpg"
                  alt="Homemade chocolate brownies drizzled with melted chocolate"
                  className="ab-hero-img"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Strip */}
      <section className="container my-4 my-md-5">
        <div className="ab-benefits-strip py-3 px-4">
          <div className="row text-center align-items-center">
            <div className="col-md-4 ab-benefit-divider d-flex align-items-center justify-content-center gap-2">
              <i className="bi bi-patch-check fs-4" style={{ color: 'var(--ab-brown)' }} />
              <span className="fw-semibold fs-6">Freshly baked</span>
            </div>
            <div className="col-md-4 ab-benefit-divider d-flex align-items-center justify-content-center gap-2">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#603820"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 14v5h12v-5" />
                <path d="M5.5 14C3.5 14 2 12.4 2 10.4 2 8.5 3.4 7 5.3 6.9 6 4.8 8 3.5 10.3 3.5c1 0 1.9.3 2.7.8.8-.5 1.7-.8 2.7-.8C18 3.5 20 4.8 20.7 6.9 22.6 7 24 8.5 24 10.4c0 2-1.5 3.6-3.5 3.6" />
                <path d="M6 17h12" />
              </svg>
              <span className="fw-semibold fs-6">Made to order</span>
            </div>
            <div className="col-md-4 d-flex align-items-center justify-content-center gap-2">
              <i className="bi bi-calendar3 fs-4" style={{ color: 'var(--ab-brown)' }} />
              <span className="fw-semibold fs-6">Book 2&ndash;3 days in advance</span>
            </div>
          </div>
        </div>
      </section>

      {/* Our Menu Favourites */}
      <section className="container pb-5">
        <div className="ab-section-heading mb-4">
          <span className="ab-section-line d-none d-sm-block" />
          <h2 className="font-serif fw-bold mb-0 d-inline-flex align-items-center gap-2">
            <span>Our Menu Favourites</span>
            <HandHeartIcon size={24} />
          </h2>
          <span className="ab-section-line d-none d-sm-block" />
        </div>

        {loading && (
          <div className="text-center py-4 text-muted">
            <div className="spinner-border spinner-border-sm me-2" role="status" />
            Loading menu favourites...
          </div>
        )}

        {error && (
          <div className="alert alert-warning text-center mx-auto" style={{ maxWidth: 560 }}>
            {error}
          </div>
        )}

        {!loading && !error && featuredProducts.length === 0 && (
          <div className="ab-surface-card p-4 text-center text-muted">
            No products are currently listed. Add products from the Admin Panel or run the seed
            script.
          </div>
        )}

        {!loading && featuredProducts.length > 0 && (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
            {featuredProducts.map((product) => (
              <div className="col" key={product._id}>
                <ProductCard product={product} compact />
              </div>
            ))}
          </div>
        )}

        <div className="text-center mt-4 pt-2">
          <Link to="/menu" className="btn btn-bakery px-4">
            View Full Menu <i className="bi bi-arrow-right ms-1" />
          </Link>
        </div>
      </section>
    </div>
  );
}
