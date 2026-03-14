import { useCallback, useEffect, useState } from 'react';
import { SEOHead } from '../components/SEOHead';
import { api } from '../api/client';
import type { ApprovedEmail, User } from '../types';

export function Admin() {
  const [users, setUsers] = useState<User[]>([]);
  const [approvedEmails, setApprovedEmails] = useState<ApprovedEmail[]>([]);
  const [newEmail, setNewEmail] = useState('');
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    try {
      const [usersData, emailsData] = await Promise.all([
        api.listUsers(),
        api.listApprovedEmails(),
      ]);
      setUsers(usersData);
      setApprovedEmails(emailsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApprove = async (userId: string) => {
    await api.approveUser(userId);
    fetchData();
  };

  const handleAddEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail) return;
    try {
      await api.addApprovedEmail(newEmail);
      setNewEmail('');
      fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add email');
    }
  };

  const handleRemoveEmail = async (emailId: string) => {
    await api.removeApprovedEmail(emailId);
    fetchData();
  };

  return (
    <>
      <SEOHead title="Admin Panel" />
      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem' }}>
        <h1>Admin Panel</h1>
        {error && <p style={{ color: 'red' }}>{error}</p>}

        {/* Pre-approve emails */}
        <section style={{ marginBottom: '3rem' }}>
          <h2>Pre-Approved Emails</h2>
          <form onSubmit={handleAddEmail} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="email@example.com"
              style={{
                flex: 1,
                padding: '0.5rem 0.75rem',
                border: '1px solid #d1d5db',
                borderRadius: '0.375rem',
              }}
            />
            <button
              type="submit"
              style={{
                padding: '0.5rem 1rem',
                backgroundColor: '#111',
                color: '#fff',
                border: 'none',
                borderRadius: '0.375rem',
                cursor: 'pointer',
              }}
            >
              Add
            </button>
          </form>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Added</th>
                <th style={{ padding: '0.5rem' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {approvedEmails.map((e) => (
                <tr key={e.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.5rem' }}>{e.email}</td>
                  <td style={{ padding: '0.5rem', color: '#888' }}>{new Date(e.created_at).toLocaleDateString()}</td>
                  <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                    <button
                      onClick={() => handleRemoveEmail(e.id)}
                      style={{ color: 'red', border: 'none', background: 'none', cursor: 'pointer' }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Users list */}
        <section>
          <h2>Users</h2>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Role</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Tier</th>
                <th style={{ textAlign: 'left', padding: '0.5rem' }}>Status</th>
                <th style={{ padding: '0.5rem' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                  <td style={{ padding: '0.5rem' }}>{u.email}</td>
                  <td style={{ padding: '0.5rem' }}>{u.name}</td>
                  <td style={{ padding: '0.5rem' }}>{u.role}</td>
                  <td style={{ padding: '0.5rem' }}>{u.tier}</td>
                  <td style={{ padding: '0.5rem' }}>
                    <span style={{ color: u.is_approved ? '#16a34a' : '#ea580c' }}>
                      {u.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </td>
                  <td style={{ padding: '0.5rem', textAlign: 'center' }}>
                    {!u.is_approved && (
                      <button
                        onClick={() => handleApprove(u.id)}
                        style={{
                          padding: '0.25rem 0.75rem',
                          backgroundColor: '#16a34a',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '0.25rem',
                          cursor: 'pointer',
                          fontSize: '0.875rem',
                        }}
                      >
                        Approve
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </>
  );
}
