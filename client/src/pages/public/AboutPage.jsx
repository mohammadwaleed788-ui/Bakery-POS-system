import { Link } from 'react-router-dom';
import { HandHeartIcon } from '../../components/HandDrawnDetails';

export default function AboutPage() {
  return (
    <div className="container py-5">
      <div className="ab-surface-card p-4 p-md-5">
        <div className="row g-4 align-items-center">
          <div className="col-lg-5 text-center">
            <img
              src="/images/logo.png"
              alt="Aroma Bakes"
              className="img-fluid mb-3"
              style={{ maxWidth: 260 }}
            />
          </div>

          <div className="col-lg-7">
            <h1 className="font-serif fw-bold mb-3 d-inline-flex align-items-center gap-2">
              <span>About Aroma Bakes</span>
              <HandHeartIcon size={26} />
            </h1>
            <p className="fs-5 text-muted mb-3">
              Aroma Bakes is a cozy home-based bakery dedicated to crafting warm, small-batch
              treats that feel like home.
            </p>
            <p className="text-muted mb-4" style={{ lineHeight: 1.75 }}>
              Every box of fudgy brownies, chocolate-chunk cookies, wholesome banana bread, and
              custom celebration cakes is baked fresh in our home kitchen only after you order.
              Because we never store mass-produced baked goods, we kindly ask customers to book
              custom orders 2&ndash;3 days in advance.
            </p>

            <div className="row g-3 mb-4">
              <div className="col-sm-4">
                <div className="p-3 rounded-3 text-center" style={{ backgroundColor: 'var(--ab-beige-soft)' }}>
                  <i className="bi bi-patch-check fs-4 d-block mb-1" style={{ color: 'var(--ab-brown)' }} />
                  <div className="fw-semibold small">Fresh Ingredients</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 text-center" style={{ backgroundColor: 'var(--ab-beige-soft)' }}>
                  <i className="bi bi-heart fs-4 d-block mb-1" style={{ color: 'var(--ab-brown)' }} />
                  <div className="fw-semibold small">Made to Order</div>
                </div>
              </div>
              <div className="col-sm-4">
                <div className="p-3 rounded-3 text-center" style={{ backgroundColor: 'var(--ab-beige-soft)' }}>
                  <i className="bi bi-calendar3 fs-4 d-block mb-1" style={{ color: 'var(--ab-brown)' }} />
                  <div className="fw-semibold small">2&ndash;3 Days Notice</div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Link to="/menu" className="btn btn-bakery">
                Explore Our Menu
              </Link>
              <Link to="/contact" className="btn btn-bakery-outline">
                Get in Touch
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
