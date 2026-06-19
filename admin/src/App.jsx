import { useState } from 'react';

const sections = [
  { key: 'overview', label: 'Overview' },
  { key: 'zones', label: 'Zones' },
  { key: 'fares', label: 'Fares' },
  { key: 'drivers', label: 'Drivers' },
];

export default function App() {
  const [active, setActive] = useState('overview');

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <header>
        <h1>Sawari Admin Panel</h1>
        <p>Use this dashboard to manage zones, fares, drivers, and ride lifecycle.</p>
      </header>
      <nav style={{ marginTop: '1.5rem', marginBottom: '1.5rem' }}>
        {sections.map((section) => (
          <button
            key={section.key}
            onClick={() => setActive(section.key)}
            style={{
              marginRight: '0.75rem',
              padding: '0.75rem 1rem',
              cursor: 'pointer',
              background: active === section.key ? '#0f62fe' : '#e0e0e0',
              color: active === section.key ? '#fff' : '#111',
              border: 'none',
              borderRadius: '0.5rem',
            }}
          >
            {section.label}
          </button>
        ))}
      </nav>
      <main>
        <h2>{sections.find((section) => section.key === active)?.label}</h2>
        <p>Placeholder content for the {active} section.</p>
      </main>
    </div>
  );
}
