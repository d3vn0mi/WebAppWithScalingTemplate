import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <nav style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1rem 2rem',
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: '#fff',
      }}>
        <Link to="/" style={{ fontSize: '1.25rem', fontWeight: 'bold', textDecoration: 'none', color: '#111' }}>
          MyApp
        </Link>
        <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <Link to="/pricing" style={{ textDecoration: 'none', color: '#555' }}>Pricing</Link>
          {user ? (
            <>
              <Link to="/dashboard" style={{ textDecoration: 'none', color: '#555' }}>Dashboard</Link>
              {user.role === 'admin' && (
                <Link to="/admin" style={{ textDecoration: 'none', color: '#555' }}>Admin</Link>
              )}
              <span style={{ color: '#888', fontSize: '0.875rem' }}>
                {user.email} ({user.tier})
              </span>
              <button
                onClick={logout}
                style={{
                  padding: '0.5rem 1rem',
                  border: '1px solid #d1d5db',
                  borderRadius: '0.375rem',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#111',
                color: '#fff',
                borderRadius: '0.375rem',
                textDecoration: 'none',
              }}
            >
              Sign In
            </Link>
          )}
        </div>
      </nav>
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <footer style={{
        padding: '2rem',
        textAlign: 'center',
        borderTop: '1px solid #e5e7eb',
        color: '#888',
        fontSize: '0.875rem',
      }}>
        &copy; {new Date().getFullYear()} MyApp. All rights reserved.
      </footer>
    </div>
  );
}
