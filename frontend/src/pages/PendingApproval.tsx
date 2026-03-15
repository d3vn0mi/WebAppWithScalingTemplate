import { SEOHead } from '../components/SEOHead';
import { useAuth } from '../hooks/useAuth';

export function PendingApproval() {
  const { user, logout } = useAuth();

  return (
    <>
      <SEOHead title="Pending Approval" />
      <div style={{
        maxWidth: '500px',
        margin: '4rem auto',
        padding: '2rem',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>&#9203;</div>
        <h1>Account Pending Approval</h1>
        <p style={{ color: '#555', lineHeight: 1.6 }}>
          Hi {user?.name || user?.email}, your account has been created but needs
          to be approved by an administrator before you can access the application.
        </p>
        <p style={{ color: '#888', fontSize: '0.875rem' }}>
          You&apos;ll be able to access the dashboard once an admin approves your account.
        </p>
        <button
          onClick={logout}
          style={{
            marginTop: '1.5rem',
            padding: '0.75rem 1.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.375rem',
            background: '#fff',
            cursor: 'pointer',
          }}
        >
          Sign Out
        </button>
      </div>
    </>
  );
}
