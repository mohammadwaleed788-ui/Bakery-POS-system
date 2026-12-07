import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { SignOutButton, useAuth } from '@clerk/react';
import { adminApi } from '../services/api';

export function isClerkConfigured() {
  const key = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || '';
  return Boolean(key && key.startsWith('pk_') && !key.includes('your_clerk'));
}

export default function AdminGuard({ children }) {
  if (!isClerkConfigured()) {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-4 p-md-5 mx-auto" style={{ maxWidth: 620 }}>
          <h1 className="font-serif fw-bold mb-3">Clerk Setup Required</h1>
          <p className="text-muted">
            Admin authentication uses Clerk. Please set a valid{' '}
            <code>VITE_CLERK_PUBLISHABLE_KEY</code> in <code>client/.env</code> and matching{' '}
            <code>CLERK_SECRET_KEY</code>, <code>CLERK_PUBLISHABLE_KEY</code>, and{' '}
            <code>ADMIN_EMAIL</code> in <code>server/.env</code>.
          </p>
          <Link to="/" className="btn btn-bakery">
            Back to Public Website
          </Link>
        </div>
      </div>
    );
  }

  return <ClerkVerifiedAdmin>{children}</ClerkVerifiedAdmin>;
}

function ClerkVerifiedAdmin({ children }) {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const getTokenRef = useRef(getToken);
  getTokenRef.current = getToken;

  const [status, setStatus] = useState('checking'); // checking | authorized | denied | error
  const [errorMsg, setErrorMsg] = useState('');
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (isLoaded) return;
    const timer = setTimeout(() => setTimedOut(true), 8000);
    return () => clearTimeout(timer);
  }, [isLoaded]);

  useEffect(() => {
    let active = true;
    async function verifyWithBackend() {
      if (!isLoaded) return;
      if (!isSignedIn) {
        if (active) setStatus('unauthenticated');
        return;
      }

      try {
        const token = await getTokenRef.current();
        await adminApi.getProfile(token);
        if (active) setStatus('authorized');
      } catch (err) {
        if (!active) return;
        if (err.status === 403) {
          setStatus('denied');
          setErrorMsg(err.message);
        } else {
          setStatus('error');
          setErrorMsg(err.message || 'Could not verify admin session with server.');
        }
      }
    }

    verifyWithBackend();
    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn]);

  if (!isLoaded) {
    if (timedOut) {
      return (
        <div className="container py-5">
          <div className="ab-surface-card p-4 p-md-5 mx-auto text-center" style={{ maxWidth: 540 }}>
            <h1 className="font-serif fw-bold mb-2">Authentication Failed to Load</h1>
            <p className="text-muted mb-4">
              Clerk could not initialize in the browser. Check your internet connection, disable
              ad-blockers for localhost, and confirm <code>VITE_CLERK_PUBLISHABLE_KEY</code> in{' '}
              <code>client/.env</code> is valid.
            </p>
            <div className="d-flex justify-content-center gap-2">
              <button
                type="button"
                className="btn btn-bakery"
                onClick={() => window.location.reload()}
              >
                Retry
              </button>
              <Link to="/" className="btn btn-bakery-outline">
                Public Site
              </Link>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center text-muted">
          <div className="spinner-border mb-2" role="status" />
          <div>Loading sign-in session...</div>
        </div>
      </div>
    );
  }

  if (!isSignedIn || status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace />;
  }

  if (status === 'checking') {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100">
        <div className="text-center text-muted">
          <div className="spinner-border mb-2" role="status" />
          <div>Verifying administrator access...</div>
        </div>
      </div>
    );
  }

  if (status === 'denied' || status === 'error') {
    return (
      <div className="container py-5">
        <div className="ab-surface-card p-4 p-md-5 mx-auto text-center" style={{ maxWidth: 540 }}>
          <i className="bi bi-shield-lock fs-1 text-danger d-block mb-3" />
          <h1 className="font-serif fw-bold mb-2">
            {status === 'denied' ? 'Access Denied' : 'Verification Error'}
          </h1>
          <p className="text-muted mb-4">{errorMsg}</p>
          <div className="d-flex justify-content-center gap-2">
            <SignOutButton>
              <button type="button" className="btn btn-bakery">
                Sign Out
              </button>
            </SignOutButton>
            <Link to="/" className="btn btn-bakery-outline">
              Public Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
