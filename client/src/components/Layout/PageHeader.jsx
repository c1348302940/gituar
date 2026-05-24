import { useNavigate } from 'react-router-dom';

export default function PageHeader({ title, backTo, rightAction }) {
  const navigate = useNavigate();

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '12px 16px',
      background: 'var(--color-surface)',
      borderBottom: '1px solid var(--color-border)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
    }}>
      <div style={{ width: 40 }}>
        {backTo && (
          <button
            onClick={() => navigate(backTo)}
            style={{
              background: 'none',
              fontSize: 20,
              color: 'var(--color-text)',
              padding: 4,
            }}
          >
            ←
          </button>
        )}
      </div>
      <h1 style={{
        fontSize: 17,
        fontWeight: 600,
        color: 'var(--color-text)',
        flex: 1,
        textAlign: 'center',
      }}>
        {title}
      </h1>
      <div style={{ width: 40, textAlign: 'right' }}>
        {rightAction || null}
      </div>
    </header>
  );
}
