import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { UserButton } from '@clerk/react';

const navLinks = [
  { to: '/admin', label: 'Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/admin/pos', label: 'POS Checkout', icon: 'bi-calculator' },
  { to: '/admin/orders', label: 'Orders', icon: 'bi-receipt' },
  { to: '/admin/products', label: 'Products', icon: 'bi-box-seam' },
  { to: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
  { to: '/admin/sales', label: 'Sales', icon: 'bi-graph-up-arrow' },
];

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="ab-admin-shell container-fluid px-0">
      <div className="row g-0">
        {/* Sidebar */}
        <aside
          className={`col-lg-2 col-md-3 ab-admin-sidebar p-3 d-flex flex-column no-print ${
            sidebarOpen ? 'd-flex' : 'd-none d-md-flex'
          }`}
        >
          <div className="d-flex align-items-center gap-2 pb-3 mb-3 border-bottom border-light border-opacity-25">
            <img
              src="/images/logo.png"
              alt="Aroma Bakes"
              style={{ width: 42, height: 42, borderRadius: '50%' }}
            />
            <div>
              <div className="font-brand fw-bold fs-6">AROMA BAKES</div>
              <div className="small opacity-75">Admin &amp; POS</div>
            </div>
          </div>

          <nav className="d-flex flex-column gap-1 flex-grow-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `ab-admin-nav-link ${isActive ? 'active' : ''}`
                }
              >
                <i className={`bi ${item.icon}`} />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="pt-3 mt-3 border-top border-light border-opacity-25 d-flex align-items-center justify-content-between">
            <Link to="/" className="text-white text-decoration-none small">
              <i className="bi bi-shop me-1" />
              View Website
            </Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </aside>

        {/* Main Content */}
        <div className="col-lg-10 col-md-9">
          {/* Mobile Admin Topbar */}
          <div className="d-flex d-md-none align-items-center justify-content-between p-3 bg-white border-bottom no-print">
            <span className="font-brand fw-bold" style={{ color: 'var(--ab-brown)' }}>
              AROMA BAKES ADMIN
            </span>
            <div className="d-flex align-items-center gap-2">
              <UserButton afterSignOutUrl="/" />
              <button
                type="button"
                className="btn btn-sm btn-bakery-outline"
                onClick={() => setSidebarOpen((prev) => !prev)}
              >
                <i className="bi bi-list fs-5" />
              </button>
            </div>
          </div>

          <main className="p-3 p-md-4">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
