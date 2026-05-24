import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';
import MetronomePanel from '../../components/Metronome/MetronomePanel';
import FretboardDiagram from '../../components/Practice/FretboardDiagram';
import ChordChart from '../../components/Practice/ChordChart';
import { useTimer } from '../../hooks/useTimer';
import { useMetronome } from '../../hooks/useMetronome';
import { apiPost, apiPut, apiGet } from '../../hooks/useApi';
import { today } from '../../utils/formatters';

const TYPE_MAP = {
  chord_change: { name: '和弦转换练习', icon: '🎸', color: '#FF6B35' },
  spider_walk: { name: '爬格子练习', icon: '🕷️', color: '#007AFF' },
  rhythm: { name: '节奏训练', icon: '🥁', color: '#34C759' },
};

export default function PracticeSession() {
  const { type } = useParams();
  const navigate = useNavigate();
  const timer = useTimer();
  const metronome = useMetronome();
  const [sessionId, setSessionId] = useState(null);
  const [phases, setPhases] = useState([]);
  const [currentPhase, setCurrentPhase] = useState(0);
  const [showMetronome, setShowMetronome] = useState(false);
  const [saving, setSaving] = useState(false);

  const info = TYPE_MAP[type] || { name: type, icon: '🎵', color: '#999' };

  // Fetch practice type data including phases
  useEffect(() => {
    apiGet('/api/practice/types').then(types => {
      if (types[type]?.phases) {
        setPhases(types[type].phases);
      }
    }).catch(console.error);
  }, [type]);

  // Auto-advance phases based on timer progress
  useEffect(() => {
    if (phases.length === 0) return;
    const totalPhasesTime = phases.reduce((s, p) => s + p.time_minutes, 0) * 60;
    const elapsed = timer.seconds;
    let phaseTime = 0;
    for (let i = 0; i < phases.length; i++) {
      phaseTime += phases[i].time_minutes * 60;
      if (elapsed < phaseTime) {
        setCurrentPhase(i);
        return;
      }
    }
    setCurrentPhase(phases.length - 1);
  }, [timer.seconds, phases]);

  const [starting, setStarting] = useState(false);

  const handleStart = async () => {
    setStarting(true);
    // Start timer immediately, API call in background
    timer.start();

    try {
      const session = await apiPost('/api/practice/sessions', {
        practice_type: type,
        practice_mode: timer.mode,
        target_seconds: timer.mode === 'timed' ? timer.targetSeconds : null,
      });
      setSessionId(session.id);
    } catch (err) {
      console.error('Failed to create session:', err);
      // Timer still works without backend
    }
    setStarting(false);
  };

  const handlePause = () => {
    timer.pause();
    metronome.stop();
  };

  const handleResume = () => timer.start();

  const handleFinish = async () => {
    setSaving(true);
    timer.pause();
    metronome.stop();

    try {
      if (sessionId) {
        await apiPut(`/api/practice/sessions/${sessionId}`, {
          actual_seconds: timer.seconds,
          phase: currentPhase + 1,
          metronome_bpm: metronome.bpm,
        });
      }
    } catch (err) {
      console.error('Failed to save session:', err);
    }
    setSaving(false);
    navigate('/practice', { replace: true });
  };

  const isActive = timer.isRunning && sessionId;

  return (
    <div className="animate-in">
      <PageHeader
        title={info.name}
        backTo="/practice"
        rightAction={
          <button
            onClick={() => setShowMetronome(!showMetronome)}
            style={{
              background: 'none',
              fontSize: 20,
              padding: 4,
              opacity: metronome.isPlaying ? 1 : 0.5,
            }}
            title="节拍器"
          >
            🥁
          </button>
        }
      />

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Timer Display */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 32,
          textAlign: 'center',
          boxShadow: 'var(--shadow-sm)',
        }}>
          <div style={{
            fontSize: 56,
            fontWeight: 700,
            fontFamily: 'var(--font-mono)',
            color: isActive ? 'var(--color-primary)' : 'var(--color-text)',
            letterSpacing: 2,
          }}>
            {timer.getDisplay()}
          </div>

          {/* Mode & Duration */}
          {!isActive && (
            <div style={{ marginTop: 16, display: 'flex', gap: 8, justifyContent: 'center' }}>
              <button
                onClick={timer.toggleMode}
                style={{
                  padding: '6px 14px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text-secondary)',
                  fontSize: 13,
                  border: '1px solid var(--color-border)',
                }}
              >
                {timer.mode === 'free' ? '🔓 自由模式' : '⏱ 定时模式'}
              </button>
              {timer.mode === 'timed' && !isActive && (
                <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                  {[5, 10, 15, 20].map(m => (
                    <button
                      key={m}
                      onClick={() => timer.setTargetSeconds(m * 60)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 'var(--radius-sm)',
                        background: timer.targetSeconds === m * 60 ? 'var(--color-primary)' : 'var(--color-bg)',
                        color: timer.targetSeconds === m * 60 ? '#fff' : 'var(--color-text-secondary)',
                        fontSize: 12,
                      }}
                    >
                      {m}分
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          {!isActive && !timer.seconds ? (
            <button
              onClick={handleStart}
              style={{
                padding: '14px 48px',
                borderRadius: 'var(--radius-full)',
                background: info.color,
                color: '#fff',
                fontSize: 18,
                fontWeight: 700,
                boxShadow: 'var(--shadow-md)',
              }}
            >
              开始练习
            </button>
          ) : !isActive ? (
            <>
              <button
                onClick={handleResume}
                style={{
                  padding: '14px 36px',
                  borderRadius: 'var(--radius-full)',
                  background: info.color,
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: 600,
                }}
              >
                继续
              </button>
              <button
                onClick={handleFinish}
                style={{
                  padding: '14px 36px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-bg)',
                  color: 'var(--color-text-secondary)',
                  fontSize: 16,
                  fontWeight: 600,
                  border: '1px solid var(--color-border)',
                }}
              >
                {saving ? '保存中...' : '结束练习'}
              </button>
            </>
          ) : (
            <button
              onClick={handlePause}
              style={{
                padding: '14px 48px',
                borderRadius: 'var(--radius-full)',
                background: '#FF3B30',
                color: '#fff',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              暂停
            </button>
          )}
        </div>

        {/* Phase Guidance */}
        {phases[currentPhase] && (
          <div style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-lg)',
            padding: 20,
            boxShadow: 'var(--shadow-sm)',
            borderLeft: `4px solid ${info.color}`,
          }}>
            <div style={{
              display: 'inline-block',
              padding: '2px 10px',
              borderRadius: 'var(--radius-full)',
              background: `${info.color}15`,
              color: info.color,
              fontSize: 12,
              fontWeight: 600,
              marginBottom: 8,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button onClick={function() { setCurrentPhase(Math.max(0, currentPhase - 1)); }}
                  style={{ background: 'none', border: 'none', color: currentPhase > 0 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: 16, cursor: 'pointer', padding: 0 }}
                >‹</button>
                <span>阶段 {currentPhase + 1} / {phases.length}</span>
                <button onClick={function() { setCurrentPhase(Math.min(phases.length - 1, currentPhase + 1)); }}
                  style={{ background: 'none', border: 'none', color: currentPhase < phases.length - 1 ? 'var(--color-primary)' : 'var(--color-text-muted)', fontSize: 16, cursor: 'pointer', padding: 0 }}
                >›</button>
              </div>
            </div>
            <h4 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>
              {phases[currentPhase].name}
            </h4>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
              {phases[currentPhase].description}
            </p>
            {/* Phase progress dots — clickable */}
            <div style={{ display: 'flex', gap: 6, marginTop: 16 }}>
              {phases.map(function(_, i) {
                return (
                  <div key={i} onClick={function() { setCurrentPhase(i); }}
                    style={{
                      flex: 1, height: 6, borderRadius: 3, cursor: 'pointer',
                      background: i <= currentPhase ? info.color : 'var(--color-border)',
                      transition: 'background 0.3s',
                    }}
                  />
                );
              })}
            </div>
          </div>
        )}

        {/* Chord chart for chord change practice */}
        {type === 'chord_change' && (
          <div style={{ display: 'flex', justifyContent: 'center', overflowX: 'auto' }}>
            <ChordChart />
          </div>
        )}

        {/* Fretboard diagram for spider walk — full width */}
        {type === 'spider_walk' && (
          <div style={{ margin: '0 -16px' }}>
            <FretboardDiagram
              practiceType="spider_walk"
              currentPhase={currentPhase}
              color={info.color}
            />
          </div>
        )}

        {/* Metronome */}
        {showMetronome && (
          <MetronomePanel
            metronome={metronome}
            collapsed={false}
            onToggle={() => setShowMetronome(false)}
          />
        )}
      </div>
    </div>
  );
}
