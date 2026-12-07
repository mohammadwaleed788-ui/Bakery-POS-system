import { Link, Navigate } from 'react-router-dom';
import { SignIn, useAuth } from '@clerk/react';
import { isClerkConfigured } from '../../components/AdminGuard';

export default function AdminLoginPage() {
  if (!isClerkConfigured()) {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-4 p-md-5 mx-auto text-center" style={{ maxWidth: 560 }}>
          <img
            src="/images/logo.png"
            alt="Aroma Bakes"
            className="mb-3"
            style={{ width: 76, height: 76 }}
          />
          <h1 className="font-serif fw-bold mb-2">Clerk Not Configured</h1>
          <p className="text-muted mb-4">
            Add your Clerk publishable key to <code>client/.env</code> (
            <code>VITE_CLERK_PUBLISHABLE_KEY</code>) to enable administrator sign-in.
          </p>
          <Link to="/" className="btn btn-bakery">
            Back to Website
          </Link>
        </div>
      </div>
    );
  }

  return <ClerkLoginView />;
}

function ClerkLoginView() {
  const { isLoaded, isSignedIn } = useAuth();

  if (isLoaded && isSignedIn) {
    return <Navigate to="/admin" replace />;
  }

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center align-items-center py-5 px-3">
      <div className="text-center mb-4">
        <img
          src="/images/logo.png"
          alt="Aroma Bakes"
          className="mb-2"
          style={{ width: 74, height: 74 }}
        />
        <h1 className="font-serif fw-bold fs-3 mb-1">Aroma Bakes Admin</h1>
        <p className="text-muted small mb-0">Authorized bakery administrator sign-in</p>
      </div>

      <SignIn routing="hash" forceRedirectUrl="/admin" />

      <div className="mt-4">
        <Link to="/" className="text-decoration-none small" style={{ color: 'var(--ab-brown)' }}>
          <i className="bi bi-arrow-left me-1" />
          Return to Public Website
        </Link>
      </div>
    </div>
  );
}
