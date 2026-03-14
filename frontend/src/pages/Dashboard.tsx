import { SEOHead } from '../components/SEOHead';
import { useAuth } from '../hooks/useAuth';

export function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <>
      <SEOHead title="Dashboard" />
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem' }}>
        <h1>Dashboard</h1>
        <p style={{ color: '#555' }}>Welcome back, {user.name || user.email}!</p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '1.5rem',
          marginTop: '2rem',
        }}>
          <div style={{ padding: '1.5rem', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}>
            <h3 style={{ marginTop: 0, color: '#888', fontSize: '0.875rem', textTransform: 'uppercase' }}>
              Account
            </h3>
            <p style={{ fontSize: '1.25rem', fontWeight: '600' }}>{user.email}</p>
            <p style={{ color: '#555', margin: 0 }}>
              Role: <strong>{user.role}</strong>
            </p>
          </div>

          <div style={{ padding: '1.5rem', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}>
            <h3 style={{ marginTop: 0, color: '#888', fontSize: '0.875rem', textTransform: 'uppercase' }}>
              Plan
            </h3>
            <p style={{ fontSize: '1.25rem', fontWeight: '600', textTransform: 'capitalize' }}>
              {user.tier}
            </p>
            {user.tier === 'free' && (
              <a href="/pricing" style={{ color: '#2563eb', textDecoration: 'none' }}>
                Upgrade &rarr;
              </a>
            )}
          </div>

          <div style={{ padding: '1.5rem', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}>
            <h3 style={{ marginTop: 0, color: '#888', fontSize: '0.875rem', textTransform: 'uppercase' }}>
              Status
            </h3>
            <p style={{
              fontSize: '1.25rem',
              fontWeight: '600',
              color: user.is_approved ? '#16a34a' : '#ea580c',
            }}>
              {user.is_approved ? 'Approved' : 'Pending'}
            </p>
          </div>
        </div>

        <div style={{ marginTop: '3rem', padding: '2rem', backgroundColor: '#f9fafb', borderRadius: '0.75rem' }}>
          <h2>Getting Started</h2>
          <p style={{ color: '#555' }}>
            This is your dashboard. Customize it to show your app&apos;s main content.
            Here are some things you can do:
          </p>
          <ul style={{ color: '#555', lineHeight: 1.8 }}>
            <li>Replace this content with your app&apos;s features</li>
            <li>Add new pages and routes in <code>frontend/src/pages/</code></li>
            <li>Create API endpoints in <code>backend/app/api/</code></li>
            <li>Add database models in <code>backend/app/models/</code></li>
            <li>Gate features by tier using <code>@require_tier(&quot;pro&quot;)</code></li>
          </ul>
        </div>
      </div>
    </>
  );
}
