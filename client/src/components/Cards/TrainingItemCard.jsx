import { useNavigate } from 'react-router-dom';

const TYPE_MAP = {
  chord_change: { name: '和弦转换练习', icon: '🎸', color: '#FF6B35' },
  spider_walk: { name: '爬格子练习', icon: '🕷️', color: '#007AFF' },
  rhythm: { name: '节奏训练', icon: '🥁', color: '#34C759' },
};

export default function TrainingItemCard({ type, targetMinutes, completedMinutes, onClick }) {
  const info = TYPE_MAP[type] || { name: type, icon: '🎵', color: '#999' };
  const progress = targetMinutes > 0 ? Math.min((completedMinutes / targetMinutes) * 100, 100) : 0;

  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        transition: 'transform 0.15s',
        boxShadow: 'var(--shadow-sm)',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.01)'}
      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
    >
      <div style={{
        width: 40, height: 40, borderRadius: 'var(--radius-sm)',
        background: `${info.color}15`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 20,
      }}>
        {info.icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>
          {info.name}
        </div>
        <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
          {completedMinutes}/{targetMinutes}分钟
        </div>
        <div style={{
          marginTop: 6, height: 3, background: 'var(--color-border)',
          borderRadius: 2, overflow: 'hidden',
        }}>
          <div style={{
            height: '100%', width: `${progress}%`,
            background: info.color,
            borderRadius: 2,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </div>
      <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>›</span>
    </div>
  );
}
