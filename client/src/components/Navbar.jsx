import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { HandHeartIcon } from './HandDrawnDetails';

export default function Navbar() {
  const { itemCount } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/menu', label: 'Menu' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="ab-navbar sticky-top">
      <nav className="container">
        <div className="d-flex align-items-center justify-content-between gap-2">
          <Link
            to="/"
            className="d-flex align-items-center gap-2 gap-sm-3 text-decoration-none min-w-0"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/images/logo.png"
              alt="Aroma Bakes logo"
              className="ab-logo-img"
            />
            <div className="min-w-0">
              <div className="ab-brand-title text-truncate">AROMA BAKES</div>
              <div className="ab-brand-tagline d-flex align-items-center gap-1 text-truncate">
                <span>Made fresh, made with love</span>
                <HandHeartIcon size={13} className="flex-shrink-0" />
              </div>
            </div>
          </Link>

          {/* Desktop nav links */}
          <div className="d-none d-lg-flex align-items-center gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `ab-nav-link text-center ${isActive ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Right-aligned Cart + Mobile Menu Toggle */}
          <div className="d-flex align-items-center gap-2 flex-shrink-0">
            <Link
              to="/cart"
              className="ab-cart-btn text-decoration-none"
              aria-label={`Shopping cart with ${itemCount} items`}
            >
              <i className="bi bi-cart3 fs-4" />
              <span className="ab-cart-badge">{itemCount}</span>
            </Link>

            <button
              type="button"
              className="btn btn-sm btn-bakery-outline d-lg-none px-2 py-1"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation"
              aria-expanded={menuOpen}
            >
              <i className={`bi ${menuOpen ? 'bi-x-lg' : 'bi-list'} fs-5`} />
            </button>
          </div>
        </div>

        {/* Mobile collapsible nav links */}
        {menuOpen && (
          <div className="d-flex d-lg-none flex-column gap-1 pt-3 mt-2 border-top">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `ab-nav-link text-center ${isActive ? 'active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        )}
      </nav>
    </header>
  );
}
