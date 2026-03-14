import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function Landing() {
  return (
    <>
      <SEOHead
        title="MyApp"
        description="Build and launch your web application in minutes. Scale to millions."
        canonical="/"
      />
      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '3rem', marginBottom: '1rem', lineHeight: 1.1 }}>
          Build Fast.<br />Scale Faster.
        </h1>
        <p style={{ fontSize: '1.25rem', color: '#555', marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
          A production-ready template for web applications with authentication,
          billing, and infrastructure built in. Go from idea to launch in hours.
        </p>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <Link
            to="/login"
            style={{
              padding: '0.875rem 2rem',
              backgroundColor: '#111',
              color: '#fff',
              borderRadius: '0.5rem',
              textDecoration: 'none',
              fontWeight: '600',
            }}
          >
            Get Started
          </Link>
          <Link
            to="/pricing"
            style={{
              padding: '0.875rem 2rem',
              border: '1px solid #d1d5db',
              borderRadius: '0.5rem',
              textDecoration: 'none',
              color: '#111',
              fontWeight: '600',
            }}
          >
            View Pricing
          </Link>
        </div>

        <div style={{ marginTop: '4rem', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '2rem', textAlign: 'left' }}>
          {[
            { title: 'Auth Built In', desc: 'GitHub & Google OAuth with role-based access control and pre-approved user management.' },
            { title: 'Freemium Ready', desc: 'Stripe integration with tier-based feature gating. Free, Pro, and Enterprise plans.' },
            { title: 'Scale Instantly', desc: 'Async Python backend, Redis caching, and Docker Compose. Scale from 1 to 100K+ users.' },
          ].map((f, i) => (
            <div key={i} style={{ padding: '1.5rem', border: '1px solid #e5e7eb', borderRadius: '0.75rem' }}>
              <h3 style={{ marginTop: 0 }}>{f.title}</h3>
              <p style={{ color: '#555', margin: 0 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
