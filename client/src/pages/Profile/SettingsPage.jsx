import { useState, useEffect } from 'react';
import PageHeader from '../../components/Layout/PageHeader';
import { apiGet, apiPut } from '../../hooks/useApi';
import { useTheme } from '../../theme/themeContext';

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const [settings, setSettings] = useState({
    daily_goal_minutes: 30,
    practice_reminder: 0,
    reminder_time: '09:00',
    metronome_bpm: 120,
    metronome_time_sig: '4/4',
    metronome_accent: 1,
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiGet('/api/user/settings').then(settingsData => {
      if (settingsData) setSettings(s => ({ ...s, ...settingsData }));
    }).catch(console.error);
  }, []);

  const save = async (updates) => {
    setSaving(true);
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await apiPut('/api/user/settings', newSettings);
    setSaving(false);
  };

  const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}:00`);

  return (
    <div className="animate-in">
      <PageHeader title="设置" backTo="/profile" />

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Daily Goal */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>每日练习目标</h3>
          <div style={{ display: 'flex', gap: 6 }}>
            {[15, 30, 45, 60, 90].map(m => (
              <button
                key={m}
                onClick={() => save({ daily_goal_minutes: m })}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 'var(--radius-sm)',
                  background: settings.daily_goal_minutes === m ? 'var(--color-primary)' : 'var(--color-bg)',
                  color: settings.daily_goal_minutes === m ? '#fff' : 'var(--color-text-secondary)',
                  fontSize: 13, fontWeight: settings.daily_goal_minutes === m ? 600 : 400,
                }}
              >
                {m}分钟
              </button>
            ))}
          </div>
        </div>

        {/* Reminder */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', marginBottom: 12,
          }}>
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 600 }}>练习提醒</h3>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                每天定时提醒练琴
              </p>
            </div>
            <button
              onClick={() => save({ practice_reminder: settings.practice_reminder ? 0 : 1 })}
              style={{
                width: 48, height: 28, borderRadius: 14,
                background: settings.practice_reminder ? 'var(--color-primary)' : 'var(--color-border)',
                position: 'relative',
              }}
            >
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                background: '#fff', position: 'absolute', top: 3,
                left: settings.practice_reminder ? 23 : 3,
                transition: 'left 0.2s',
              }} />
            </button>
          </div>
          {settings.practice_reminder === 1 && (
            <select
              value={settings.reminder_time}
              onChange={e => save({ reminder_time: e.target.value })}
              style={{
                width: '100%', padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                background: 'var(--color-bg)',
                color: 'var(--color-text)',
                fontSize: 14,
              }}
            >
              {hours.map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          )}
        </div>

        {/* Metronome Defaults */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>节拍器默认设置</h3>

          <div style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
              <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>BPM</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{settings.metronome_bpm}</span>
            </div>
            <input
              type="range" min={40} max={240} value={settings.metronome_bpm}
              onChange={e => save({ metronome_bpm: parseInt(e.target.value) })}
              style={{ width: '100%', accentColor: 'var(--color-primary)' }}
            />
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {['2/4', '3/4', '4/4', '6/8'].map(sig => (
              <button
                key={sig}
                onClick={() => save({ metronome_time_sig: sig })}
                style={{
                  flex: 1, padding: '8px 0', borderRadius: 'var(--radius-sm)',
                  background: settings.metronome_time_sig === sig ? 'var(--color-primary)' : 'var(--color-bg)',
                  color: settings.metronome_time_sig === sig ? '#fff' : 'var(--color-text-secondary)',
                  fontSize: 13, fontWeight: settings.metronome_time_sig === sig ? 600 : 400,
                }}
              >
                {sig}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>重音提示</span>
            <button
              onClick={() => save({ metronome_accent: settings.metronome_accent ? 0 : 1 })}
              style={{
                width: 48, height: 28, borderRadius: 14,
                background: settings.metronome_accent ? 'var(--color-primary)' : 'var(--color-border)',
                position: 'relative',
              }}
            >
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                background: '#fff', position: 'absolute', top: 3,
                left: settings.metronome_accent ? 23 : 3,
                transition: 'left 0.2s',
              }} />
            </button>
          </div>
        </div>

        {/* Theme */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>深色模式</h3>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
              {theme === 'dark' ? '已开启深色模式' : '切换到深色模式'}
            </p>
          </div>
          <button
            onClick={toggleTheme}
            style={{
              width: 48, height: 28, borderRadius: 14,
              background: theme === 'dark' ? 'var(--color-primary)' : 'var(--color-border)',
              position: 'relative',
            }}
          >
            <div style={{
              width: 22, height: 22, borderRadius: '50%',
              background: '#fff', position: 'absolute', top: 3,
              left: theme === 'dark' ? 23 : 3,
              transition: 'left 0.2s',
            }} />
          </button>
        </div>

        {saving && (
          <div style={{ textAlign: 'center', fontSize: 12, color: 'var(--color-text-muted)' }}>
            已保存
          </div>
        )}
      </div>
    </div>
  );
}
