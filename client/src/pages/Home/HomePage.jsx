import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import CircularProgress from '../../components/Progress/CircularProgress';
import TrainingItemCard from '../../components/Cards/TrainingItemCard';
import Toast from '../../components/Common/Toast';
import { apiGet, apiPost } from '../../hooks/useApi';
import { SHORTCUTS } from '../../utils/constants';
import { today } from '../../utils/formatters';

export default function HomePage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchHome = useCallback(async () => {
    try {
      const result = await apiGet('/api/home');
      setData(result);
    } catch (err) {
      console.error('Failed to load home data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHome(); }, [fetchHome]);

  const handleCheckin = async () => {
    try {
      await apiPost('/api/checkin', {
        date: today(),
        checkin_type: 'manual',
        practice_minutes: 0,
        notes: '手动打卡',
      });
      setToast({ message: '✅ 打卡成功！', type: 'success' });
      fetchHome();
    } catch (err) {
      setToast({ message: '今天已经打过卡了', type: 'error' });
    }
  };

  if (loading) {
    return (
      <div style={{ padding: 24 }}>
        <div style={{ height: 200, background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', animation: 'pulse 1.5s infinite' }} />
      </div>
    );
  }

  const { user, today_progress, checkin } = data || {};
  const nickname = user?.nickname || '吉他爱好者';

  return (
    <div className="animate-in" style={{ padding: 16, paddingBottom: 24 }}>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Greeting Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #FF6B35 0%, #FF8C5A 100%)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 20px 24px',
        color: '#fff',
        marginBottom: 16,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 18, fontWeight: 700 }}>Hi, {nickname}</span>
          <span style={{ fontSize: 16 }}>✅</span>
        </div>
        <p style={{ fontSize: 13, opacity: 0.9, marginBottom: 16 }}>今天也要加油练琴呀！</p>
        <p style={{ fontSize: 12, opacity: 0.8, marginBottom: 16 }}>每天进步一点点，成为更好的自己！</p>
        <button
          onClick={() => navigate('/practice')}
          style={{
            background: '#fff',
            color: '#FF6B35',
            border: 'none',
            borderRadius: 'var(--radius-full)',
            padding: '10px 28px',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          开始练习
        </button>
      </div>

      {/* Today Progress */}
      <div style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        padding: 20,
        marginBottom: 16,
        boxShadow: 'var(--shadow-sm)',
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>今日训练进度</h3>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <CircularProgress percent={today_progress?.overall_percent || 0} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(today_progress?.items || []).map(item => (
            <TrainingItemCard
              key={item.training_type}
              type={item.training_type}
              targetMinutes={item.target_minutes}
              completedMinutes={item.completed_minutes}
              onClick={() => navigate(`/practice/${item.training_type}`)}
            />
          ))}
        </div>
      </div>

      {/* Quick Shortcuts */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 10,
        marginBottom: 16,
      }}>
        {SHORTCUTS.map(s => (
          <div
            key={s.label}
            onClick={() => navigate(s.path)}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              padding: '14px 8px',
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)',
              transition: 'transform 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
          >
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius-sm)',
              background: `${s.color}18`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 22,
            }}>
              {s.icon}
            </div>
            <span style={{ fontSize: 11, color: 'var(--color-text-secondary)', textAlign: 'center' }}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* Checkin Streak */}
      <div style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        padding: 20,
        boxShadow: 'var(--shadow-sm)',
      }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>我的打卡</h3>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--color-primary)' }}>
              {checkin?.streak || 0} <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--color-text-secondary)' }}>天</span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginTop: 4 }}>
              连续打卡 · 累计 {checkin?.total || 0} 天
            </p>
            <p style={{ fontSize: 12, color: 'var(--color-text-secondary)', marginTop: 8 }}>
              坚持练习，你已经很棒了！
            </p>
          </div>
          <button
            onClick={checkin?.today_checked ? null : handleCheckin}
            style={{
              background: checkin?.today_checked ? 'var(--color-success)' : 'var(--color-primary)',
              color: '#fff',
              border: 'none',
              borderRadius: 'var(--radius-full)',
              padding: '10px 24px',
              fontSize: 14,
              fontWeight: 600,
              opacity: checkin?.today_checked ? 0.7 : 1,
              pointerEvents: checkin?.today_checked ? 'none' : 'auto',
            }}
          >
            {checkin?.today_checked ? '今日已打卡 ✓' : '打卡'}
          </button>
        </div>
        <div style={{
          marginTop: 16,
          cursor: 'pointer',
          padding: '8px 12px',
          borderRadius: 'var(--radius-sm)',
          textAlign: 'center',
          color: 'var(--color-primary)',
          fontSize: 13,
          fontWeight: 500,
        }} onClick={() => navigate('/checkin')}>
          查看打卡记录 →
        </div>
      </div>
    </div>
  );
}
