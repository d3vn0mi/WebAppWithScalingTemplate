const API_BASE = '/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: 'Request failed' }));
      throw new Error(error.detail || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Auth
  getMe() {
    return this.request<import('../types').User>('/auth/me');
  }

  // Admin
  listUsers() {
    return this.request<import('../types').User[]>('/admin/users');
  }

  approveUser(userId: string) {
    return this.request(`/admin/users/${userId}/approve`, { method: 'PATCH' });
  }

  changeUserRole(userId: string, role: string) {
    return this.request(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  }

  listApprovedEmails() {
    return this.request<import('../types').ApprovedEmail[]>('/admin/approved-emails');
  }

  addApprovedEmail(email: string) {
    return this.request('/admin/approved-emails', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  removeApprovedEmail(emailId: string) {
    return this.request(`/admin/approved-emails/${emailId}`, { method: 'DELETE' });
  }

  // Billing
  createCheckout(tier: string) {
    return this.request<{ url: string }>('/billing/create-checkout', {
      method: 'POST',
      body: JSON.stringify({ tier }),
    });
  }

  createPortal() {
    return this.request<{ url: string }>('/billing/create-portal', { method: 'POST' });
  }

  getSubscription() {
    return this.request<{
      tier: string;
      subscription: import('../types').Subscription | null;
    }>('/billing/subscription');
  }
}

export const api = new ApiClient();
