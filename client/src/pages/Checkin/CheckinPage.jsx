import { useState, useEffect, useCallback } from 'react';
import PageHeader from '../../components/Layout/PageHeader';
import CheckinCalendar from '../../components/Calendar/CheckinCalendar';
import { apiGet } from '../../hooks/useApi';

export default function CheckinPage() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth() + 1);
  const [checkins, setCheckins] = useState([]);
  const [stats, setStats] = useState(null);

  const fetchCheckins = useCallback(async () => {
    const data = await apiGet(`/api/checkin?year=${year}&month=${month}`);
    setCheckins(data);
    const s = await apiGet('/api/checkin/stats');
    setStats(s);
  }, [year, month]);

  useEffect(() => { fetchCheckins(); }, [fetchCheckins]);

  const handleMonthChange = (y, m) => {
    if (m < 1) { setYear(y - 1); setMonth(12); }
    else if (m > 12) { setYear(y + 1); setMonth(1); }
    else { setYear(y); setMonth(m); }
  };

  const checkinDates = new Set(checkins.map(c => c.checkin_date));

  return (
    <div className="animate-in">
      <PageHeader title="打卡日历" backTo="/" />

      {/* Stats */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-around',
        padding: '16px 16px 0',
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-primary)' }}>
            {stats?.current_streak || 0}
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>连续打卡（天）</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>
            {stats?.total_count || 0}
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>累计打卡（天）</div>
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--color-text)' }}>
            {stats?.total_minutes || 0}
          </div>
          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>练习总时长（分钟）</div>
        </div>
      </div>

      {/* Calendar */}
      <div style={{
        margin: 16,
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
      }}>
        <CheckinCalendar
          year={year}
          month={month}
          checkinDates={checkinDates}
          onMonthChange={handleMonthChange}
        />
      </div>

      {/* Recent Records */}
      <div style={{ padding: '0 16px 16px' }}>
        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>最近打卡记录</h3>
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-sm)',
          overflow: 'hidden',
        }}>
          {checkins.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>
              本月暂无打卡记录
            </div>
          ) : (
            checkins.map((c, i) => (
              <div
                key={c.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '14px 16px',
                  borderBottom: i < checkins.length - 1 ? '1px solid var(--color-border)' : 'none',
                }}
              >
                <div>
                  <div style={{ fontSize: 14, fontWeight: 500 }}>
                    {c.checkin_date}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {c.checkin_type === 'manual' ? '手动打卡' :
                     c.checkin_type === 'minutes' ? `练习${c.practice_minutes}分钟` :
                     '完成学习计划'}
                    {c.notes ? ` · ${c.notes}` : ''}
                  </div>
                </div>
                <div style={{
                  fontSize: 11,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-primary-light)',
                  color: 'var(--color-primary)',
                  fontWeight: 500,
                }}>
                  ✓ 已打卡
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
