import { useState } from 'react';

export default function CheckinCalendar({ year, month, checkinDates, onMonthChange }) {
  const daysInMonth = new Date(year, month, 0).getDate();
  const startDay = new Date(year, month - 1, 1).getDay();
  const today = new Date().toISOString().slice(0, 10);

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const cells = [];
  for (let i = 0; i < startDay; i++) {
    cells.push(<div key={`empty-${i}`} />);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isChecked = checkinDates.has(dateStr);
    const isToday = dateStr === today;

    cells.push(
      <div
        key={dateStr}
        style={{
          aspectRatio: '1',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: 'var(--radius-sm)',
          background: isToday ? 'var(--color-primary)' : 'transparent',
          color: isToday ? '#fff' : isChecked ? 'var(--color-text)' : 'var(--color-text-muted)',
          fontWeight: isToday ? 600 : 400,
          fontSize: 13,
          position: 'relative',
        }}
      >
        {d}
        {isChecked && (
          <span style={{
            position: 'absolute',
            bottom: 4,
            fontSize: 8,
            color: isToday ? '#fff' : 'var(--color-primary)',
          }}>
            ✓
          </span>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: 16 }}>
      {/* Month Navigation */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
      }}>
        <button
          onClick={() => onMonthChange(year, month - 1)}
          style={{ background: 'none', fontSize: 18, padding: 4, color: 'var(--color-text)' }}
        >
          ‹
        </button>
        <span style={{ fontSize: 16, fontWeight: 600 }}>
          {year}年{month}月
        </span>
        <button
          onClick={() => onMonthChange(year, month + 1)}
          style={{ background: 'none', fontSize: 18, padding: 4, color: 'var(--color-text)' }}
        >
          ›
        </button>
      </div>

      {/* Weekday headers */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 4,
        marginBottom: 4,
      }}>
        {weekDays.map(w => (
          <div key={w} style={{
            textAlign: 'center',
            fontSize: 12,
            color: 'var(--color-text-muted)',
            padding: '4px 0',
          }}>
            {w}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: 4,
      }}>
        {cells}
      </div>
    </div>
  );
}
