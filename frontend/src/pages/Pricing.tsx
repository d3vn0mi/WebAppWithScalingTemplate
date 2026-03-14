import { SEOHead } from '../components/SEOHead';
import { PricingCard } from '../components/PricingCard';
import { useAuth } from '../hooks/useAuth';
import { api } from '../api/client';
import type { Tier } from '../types';

export function Pricing() {
  const { user } = useAuth();

  const handleSelect = async (tier: Tier) => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    if (tier === 'free') return;

    try {
      const { url } = await api.createCheckout(tier);
      window.location.href = url;
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to start checkout');
    }
  };

  return (
    <>
      <SEOHead
        title="Pricing"
        description="Simple, transparent pricing. Start free, upgrade as you grow."
        canonical="/pricing"
      />
      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '4rem 2rem', textAlign: 'center' }}>
        <h1>Simple Pricing</h1>
        <p style={{ color: '#555', marginBottom: '3rem' }}>
          Start free, upgrade when you need more.
        </p>

        <div style={{ display: 'flex', gap: '2rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <PricingCard
            tier="free"
            name="Free"
            price="$0"
            features={[
              'Basic access',
              '30 API calls/min',
              'Community support',
            ]}
            currentTier={user?.tier}
            onSelect={handleSelect}
          />
          <PricingCard
            tier="pro"
            name="Pro"
            price="$19"
            features={[
              'Full access',
              '300 API calls/min',
              'Priority support',
              'Advanced features',
            ]}
            highlighted
            currentTier={user?.tier}
            onSelect={handleSelect}
          />
          <PricingCard
            tier="enterprise"
            name="Enterprise"
            price="$99"
            features={[
              'Unlimited access',
              '3,000 API calls/min',
              'Dedicated support',
              'Custom integrations',
              'SLA guarantee',
            ]}
            currentTier={user?.tier}
            onSelect={handleSelect}
          />
        </div>
      </div>
    </>
  );
}
