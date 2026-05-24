import { useNavigate } from 'react-router-dom';

const levelMap = { beginner: '入门', intermediate: '进阶', advanced: '高级' };
const levelColors = { beginner: '#34C759', intermediate: '#FF9500', advanced: '#FF3B30' };

export default function CourseCard({ course }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/learn/course/${course.id}`)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: 14,
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-md)',
        cursor: 'pointer',
        boxShadow: 'var(--shadow-sm)',
      }}
    >
      <div style={{
        width: 56, height: 56, borderRadius: 'var(--radius-sm)',
        background: `linear-gradient(135deg, ${levelColors[course.level]}20, ${levelColors[course.level]}10)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 24, flexShrink: 0,
      }}>
        🎵
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {course.title}
        </h4>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          <span style={{
            fontSize: 10, padding: '2px 6px', borderRadius: 4,
            background: `${levelColors[course.level]}15`, color: levelColors[course.level],
            fontWeight: 500,
          }}>
            {levelMap[course.level]}
          </span>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
            {course.duration_minutes || 10}分钟
          </span>
        </div>
        {course.progress_percent > 0 && (
          <div style={{ marginTop: 6, height: 3, background: 'var(--color-border)', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${course.progress_percent}%`,
              background: 'var(--color-primary)', borderRadius: 2,
            }} />
          </div>
        )}
      </div>
      <span style={{ color: 'var(--color-text-muted)' }}>›</span>
    </div>
  );
}
