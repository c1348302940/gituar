import { useState, useEffect } from 'react';

export default function Toast({ message, type = 'success', onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(onClose, 300);
    }, 2000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'var(--color-success)'
    : type === 'error' ? '#FF3B30'
    : 'var(--color-text)';

  return (
    <div style={{
      position: 'fixed',
      top: 60,
      left: '50%',
      transform: `translateX(-50%) translateY(${visible ? 0 : '-20px'})`,
      background: bgColor,
      color: '#fff',
      padding: '10px 20px',
      borderRadius: 'var(--radius-full)',
      fontSize: 14,
      fontWeight: 500,
      zIndex: 1000,
      opacity: visible ? 1 : 0,
      transition: 'all 0.3s ease',
      whiteSpace: 'nowrap',
    }}>
      {message}
    </div>
  );
}
