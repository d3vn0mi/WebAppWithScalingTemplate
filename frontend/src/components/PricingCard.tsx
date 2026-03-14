import type { Tier } from '../types';

interface Props {
  tier: Tier;
  name: string;
  price: string;
  features: string[];
  highlighted?: boolean;
  currentTier?: Tier;
  onSelect?: (tier: Tier) => void;
}

export function PricingCard({ tier, name, price, features, highlighted, currentTier, onSelect }: Props) {
  const isCurrent = currentTier === tier;

  return (
    <div style={{
      border: highlighted ? '2px solid #111' : '1px solid #e5e7eb',
      borderRadius: '0.75rem',
      padding: '2rem',
      width: '300px',
      backgroundColor: '#fff',
      position: 'relative',
    }}>
      {highlighted && (
        <div style={{
          position: 'absolute',
          top: '-0.75rem',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: '#111',
          color: '#fff',
          padding: '0.25rem 1rem',
          borderRadius: '1rem',
          fontSize: '0.75rem',
          fontWeight: 'bold',
        }}>
          POPULAR
        </div>
      )}
      <h3 style={{ margin: '0 0 0.5rem' }}>{name}</h3>
      <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
        {price}
        {tier !== 'free' && <span style={{ fontSize: '1rem', color: '#888' }}>/mo</span>}
      </div>
      <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem' }}>
        {features.map((f, i) => (
          <li key={i} style={{ padding: '0.375rem 0', color: '#555' }}>
            &#10003; {f}
          </li>
        ))}
      </ul>
      <button
        onClick={() => onSelect?.(tier)}
        disabled={isCurrent}
        style={{
          width: '100%',
          padding: '0.75rem',
          border: isCurrent ? '1px solid #d1d5db' : 'none',
          borderRadius: '0.375rem',
          backgroundColor: isCurrent ? '#f9fafb' : highlighted ? '#111' : '#f3f4f6',
          color: isCurrent ? '#888' : highlighted ? '#fff' : '#111',
          cursor: isCurrent ? 'default' : 'pointer',
          fontWeight: '600',
        }}
      >
        {isCurrent ? 'Current Plan' : tier === 'free' ? 'Get Started' : 'Upgrade'}
      </button>
    </div>
  );
}
