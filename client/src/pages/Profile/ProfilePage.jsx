import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiGet, apiPut } from '../../hooks/useApi';
import { formatSeconds } from '../../utils/formatters';

export default function ProfilePage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [editing, setEditing] = useState(false);
  const [nickname, setNickname] = useState('');
  const [history, setHistory] = useState([]);

  useEffect(function() {
    Promise.all([
      apiGet('/api/user/profile'),
      apiGet('/api/user/stats'),
      apiGet('/api/user/watch-history'),
    ]).then(function(res) {
      setUser(res[0]);
      setNickname(res[0].nickname);
      setStats(res[1]);
      setHistory(res[2] || []);
    }).catch(console.error);
  }, []);

  const saveNickname = async () => {
    await apiPut('/api/user/profile', { nickname });
    setUser(prev => ({ ...prev, nickname }));
    setEditing(false);
  };

  return (
    <div className="animate-in">
      {/* Simple header */}
      <div style={{
        padding: '24px 16px 16px',
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
      }}>
        <h2 style={{ fontSize: 20, fontWeight: 700 }}>我的</h2>
      </div>

      <div style={{ padding: 16 }}>
        {/* Avatar + Nickname */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 24,
          textAlign: 'center',
          marginBottom: 16,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <label style={{ cursor: 'pointer', display: 'block', width: 72, height: 72, margin: '0 auto 12px' }}>
            <input type="file" accept="image/*" style={{ display: 'none' }}
              onChange={async function(e) {
                var file = e.target.files[0];
                if (!file) return;
                var fd = new FormData();
                fd.append('avatar', file);
                try {
                  var res = await fetch('/api/user/avatar', { method: 'POST', body: fd });
                  var json = await res.json();
                  if (json.success) setUser(json.data);
                } catch(err) {}
              }} />
            {user && user.avatar_url ? (
              <img src={user.avatar_url} alt="" style={{
                width: 72, height: 72, borderRadius: '50%', objectFit: 'cover',
                border: '2px solid var(--color-primary)',
              }} />
            ) : (
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: 'var(--color-primary-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 32,
              }}>🎸</div>
            )}
          </label>
          {editing ? (
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              <input
                value={nickname}
                onChange={e => setNickname(e.target.value)}
                style={{
                  padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-primary)',
                  background: 'var(--color-bg)', color: 'var(--color-text)',
                  fontSize: 14, textAlign: 'center',
                }}
              />
              <button onClick={saveNickname} style={{
                padding: '6px 14px', borderRadius: 'var(--radius-sm)',
                background: 'var(--color-primary)', color: '#fff', fontSize: 13,
              }}>
                保存
              </button>
            </div>
          ) : (
            <div>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>
                {user?.nickname || '吉他爱好者'}{' '}
                <button onClick={() => setEditing(true)} style={{
                  background: 'none', fontSize: 14, color: 'var(--color-text-muted)',
                }}>
                  ✏️
                </button>
              </h3>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>
                坚持练习，每天进步一点点
              </p>
            </div>
          )}
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 10, marginBottom: 16,
        }}>
          {[
            { label: '总练习时长', value: formatSeconds(stats?.total_practice_seconds || 0), icon: '⏱' },
            { label: '累计打卡', value: `${stats?.total_checkins || 0} 天`, icon: '📅' },
            { label: '连续打卡', value: `${stats?.current_streak || 0} 天`, icon: '🔥' },
            { label: '课程进度', value: `${stats?.completed_courses || 0}/${stats?.total_courses || 0}`, icon: '📖' },
          ].map(item => (
            <div key={item.label} style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-md)',
              padding: 16,
              boxShadow: 'var(--shadow-sm)',
            }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{item.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{item.value}</div>
              <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>{item.label}</div>
            </div>
          ))}
        </div>

        {/* Watch History */}
        {history.length > 0 && (
          <div style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 16, marginBottom: 16,
            boxShadow: 'var(--shadow-sm)',
          }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 10 }}>🕐 观看历史</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {history.slice(0, 10).map(function(h, i) {
                return (
                  <div key={h.id || i} style={{
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    padding: '8px 0', borderBottom: i < Math.min(history.length, 10) - 1 ? '1px solid var(--color-border)' : 'none',
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {h.video_title || h.course_title || '视频课程'}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2 }}>
                        {h.watched_at ? h.watched_at.slice(0, 16) : ''}
                      </div>
                    </div>
                    {h.video_url && (
                      <a href={h.video_url} target="_blank" style={{ fontSize: 11, color: 'var(--color-primary)', flexShrink: 0, marginLeft: 8 }}>
                        回看 →
                      </a>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Settings link */}
        <button
          onClick={() => navigate('/profile/settings')}
          style={{
            width: '100%', padding: '14px 16px',
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-md)',
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: 15, color: 'var(--color-text)',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          <span>⚙️ 设置</span>
          <span style={{ color: 'var(--color-text-muted)' }}>›</span>
        </button>
      </div>
    </div>
  );
}
