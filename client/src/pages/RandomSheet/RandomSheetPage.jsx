import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';
import { apiGet } from '../../hooks/useApi';

export default function RandomSheetPage() {
  const navigate = useNavigate();
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rolling, setRolling] = useState(false);

  const fetchRandom = async () => {
    setRolling(true);
    try {
      const data = await apiGet('/api/sheets/random');
      setSheet(data);
    } catch (err) {
      console.error(err);
    }
    setRolling(false);
  };

  useEffect(() => { fetchRandom(); }, []);

  return (
    <div className="animate-in">
      <PageHeader title="随机吉他谱" backTo="/" />

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
          每次打开随机推荐一首吉他谱，总有一首适合你 🎲
        </p>

        <button
          onClick={fetchRandom}
          disabled={rolling}
          style={{
            padding: '14px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-primary)',
            color: '#fff',
            fontSize: 16,
            fontWeight: 600,
            opacity: rolling ? 0.6 : 1,
          }}
        >
          🎲 {rolling ? '正在随机...' : '换一个'}
        </button>

        {rolling && !sheet && (
          <div style={{
            padding: 60, textAlign: 'center',
            fontSize: 48, animation: 'spin 1s linear infinite',
          }}>
            🎲
          </div>
        )}

        {sheet && !rolling && (
          <div
            onClick={() => navigate(`/sheets/${sheet.id}`)}
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-md)',
              cursor: 'pointer',
            }}
          >
            {sheet.file_type === 'pdf' ? (
              <div style={{
                width: '100%', height: 200,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'var(--color-bg)', fontSize: 48,
              }}>
                📄
              </div>
            ) : (
              <img
                src={`/api/uploads/${sheet.file_path}`}
                alt={sheet.title}
                style={{ width: '100%', display: 'block' }}
              />
            )}
            <div style={{ padding: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>{sheet.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                🎤 {sheet.artist}
              </p>
              <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
                {JSON.parse(sheet.tags || '[]').map((tag, i) => (
                  <span key={i} style={{
                    padding: '2px 8px', borderRadius: 'var(--radius-full)',
                    background: 'var(--color-primary-light)',
                    color: 'var(--color-primary)', fontSize: 11,
                  }}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {!sheet && !rolling && !loading && (
          <div style={{
            padding: 40, textAlign: 'center',
            color: 'var(--color-text-muted)', fontSize: 14,
          }}>
            曲谱库还是空的，去添加一些曲谱吧！
          </div>
        )}
      </div>
    </div>
  );
}
