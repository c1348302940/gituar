import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';

const practiceTypes = [
  {
    key: 'chord_change',
    name: '和弦转换练习',
    icon: '🎸',
    description: '专项练习F、Bm、F#m等大横按和弦的指型和转换，提升横按力度与准确性',
    color: '#FF6B35',
    phases: 5,
    avgMinutes: 10,
  },
  {
    key: 'spider_walk',
    name: '爬格子练习',
    icon: '🕷️',
    description: '锻炼左手四指的独立性和力量，是吉他基本功的核心训练',
    color: '#007AFF',
    phases: 5,
    avgMinutes: 10,
  },
  {
    key: 'rhythm',
    name: '节奏训练',
    icon: '🥁',
    description: '培养稳定的节奏感，学习多种节奏型，让弹奏更有律动',
    color: '#34C759',
    phases: 5,
    avgMinutes: 10,
  },
];

export default function PracticePage() {
  const navigate = useNavigate();

  return (
    <div className="animate-in">
      <PageHeader title="练习" />
      <div style={{ padding: 16 }}>
        <p style={{
          fontSize: 14, color: 'var(--color-text-secondary)',
          marginBottom: 16, lineHeight: 1.5,
        }}>
          选择一项练习开始训练，每个练习包含分阶段指导，帮助你循序渐进地提升技巧。
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {practiceTypes.map(type => (
            <div
              key={type.key}
              onClick={() => navigate(`/practice/${type.key}`)}
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-lg)',
                padding: 20,
                boxShadow: 'var(--shadow-sm)',
                cursor: 'pointer',
                transition: 'transform 0.15s',
                borderLeft: `4px solid ${type.color}`,
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.02)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                <div style={{
                  width: 48, height: 48, borderRadius: 'var(--radius-sm)',
                  background: `${type.color}15`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 24,
                }}>
                  {type.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: 16, fontWeight: 600 }}>{type.name}</h3>
                  <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {type.phases}个阶段 · 约{type.avgMinutes}分钟
                  </p>
                </div>
                <span style={{ color: 'var(--color-text-muted)', fontSize: 18 }}>›</span>
              </div>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                {type.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
