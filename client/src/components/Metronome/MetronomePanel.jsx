export default function MetronomePanel({ metronome, collapsed, onToggle }) {
  const { isPlaying, bpm, timeSig, accent, timeSigs, setBpm, setTimeSig, setAccent, toggle, stop } = metronome;

  if (collapsed) {
    return (
      <button
        onClick={onToggle}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '8px 16px',
          background: isPlaying ? 'var(--color-primary-light)' : 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-full)',
          fontSize: 13,
          color: isPlaying ? 'var(--color-primary)' : 'var(--color-text-secondary)',
          fontWeight: 500,
        }}
      >
        <span>🥁</span>
        <span>{bpm} BPM</span>
        {isPlaying && <span style={{ animation: 'pulse 1s infinite' }}>●</span>}
      </button>
    );
  }

  return (
    <div style={{
      background: 'var(--color-surface)',
      borderRadius: 'var(--radius-lg)',
      padding: 20,
      boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 16, fontWeight: 600 }}>🥁 节拍器</span>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={toggle}
            style={{
              padding: '6px 16px',
              borderRadius: 'var(--radius-full)',
              background: isPlaying ? '#FF3B30' : 'var(--color-success)',
              color: '#fff',
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            {isPlaying ? '停止' : '启动'}
          </button>
          <button
            onClick={onToggle}
            style={{
              padding: '6px 12px',
              borderRadius: 'var(--radius-full)',
              background: 'var(--color-bg)',
              color: 'var(--color-text-secondary)',
              fontSize: 13,
            }}
          >
            收起
          </button>
        </div>
      </div>

      {/* BPM Control */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>BPM</span>
          <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-text)' }}>{bpm}</span>
        </div>
        <input
          type="range"
          min={40}
          max={240}
          value={bpm}
          onChange={e => setBpm(parseInt(e.target.value))}
          style={{ width: '100%', accentColor: 'var(--color-primary)' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--color-text-muted)' }}>
          <span>40</span>
          <span>240</span>
        </div>
      </div>

      {/* Time Signature */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        {timeSigs.map(sig => (
          <button
            key={sig}
            onClick={() => setTimeSig(sig)}
            style={{
              flex: 1,
              padding: '8px 0',
              borderRadius: 'var(--radius-sm)',
              background: timeSig === sig ? 'var(--color-primary)' : 'var(--color-bg)',
              color: timeSig === sig ? '#fff' : 'var(--color-text-secondary)',
              fontSize: 13,
              fontWeight: timeSig === sig ? 600 : 400,
            }}
          >
            {sig}
          </button>
        ))}
      </div>

      {/* Accent toggle */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '8px 0',
      }}>
        <span style={{ fontSize: 13, color: 'var(--color-text-secondary)' }}>重音提示</span>
        <button
          onClick={() => setAccent(!accent)}
          style={{
            width: 48, height: 28, borderRadius: 14,
            background: accent ? 'var(--color-primary)' : 'var(--color-border)',
            position: 'relative',
            transition: 'background 0.2s',
          }}
        >
          <div style={{
            width: 22, height: 22, borderRadius: '50%',
            background: '#fff',
            position: 'absolute',
            top: 3,
            left: accent ? 23 : 3,
            transition: 'left 0.2s',
          }} />
        </button>
      </div>
    </div>
  );
}
