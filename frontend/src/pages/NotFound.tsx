import { Link } from 'react-router-dom';
import { SEOHead } from '../components/SEOHead';

export function NotFound() {
  return (
    <>
      <SEOHead title="404 - Not Found" />
      <div style={{ maxWidth: '500px', margin: '4rem auto', padding: '2rem', textAlign: 'center' }}>
        <h1 style={{ fontSize: '4rem', margin: '0' }}>404</h1>
        <p style={{ color: '#555', fontSize: '1.25rem' }}>Page not found</p>
        <Link
          to="/"
          style={{
            display: 'inline-block',
            marginTop: '1rem',
            padding: '0.75rem 1.5rem',
            backgroundColor: '#111',
            color: '#fff',
            borderRadius: '0.375rem',
            textDecoration: 'none',
          }}
        >
          Go Home
        </Link>
      </div>
    </>
  );
}
