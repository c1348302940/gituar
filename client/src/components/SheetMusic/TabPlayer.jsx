import { useState, useRef, useCallback } from 'react';

var STRING_FREQS = [null, 329.63, 246.94, 196.00, 146.83, 110.00, 82.41];

function freq(s, f) {
  return (STRING_FREQS[s] || 440) * Math.pow(2, f / 12);
}

// Smooth pluck with longer sustain for legato feel
function pluck(ctx, freq, time, dur, vol) {
  var osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.value = freq;
  var g = ctx.createGain();
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(0.22 * vol, time + 0.006);
  g.gain.setValueAtTime(0.18 * vol, time + 0.04);
  // Very long, smooth decay — notes ring into each other
  g.gain.exponentialRampToValueAtTime(0.03 * vol, time + dur * 0.5);
  g.gain.exponentialRampToValueAtTime(0.001, time + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(time);
  osc.stop(time + dur);

  var o2 = ctx.createOscillator();
  o2.type = 'sine';
  o2.frequency.value = freq * 2;
  var g2 = ctx.createGain();
  g2.gain.setValueAtTime(0, time);
  g2.gain.linearRampToValueAtTime(0.05 * vol, time + 0.005);
  g2.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.6);
  o2.connect(g2);
  g2.connect(ctx.destination);
  o2.start(time);
  o2.stop(time + dur);
}

// Convert chord voicing to playable notes: {string, fret, freq}
function chordNotes(chord) {
  var s = chord.strings;
  if (!s || s.length < 6) return [];
  var notes = [];
  // strings[0]=6弦(低E) ... strings[5]=1弦(高e)
  for (var i = 0; i < 6; i++) {
    if (s[i] >= 0) {
      var str = 6 - i;
      notes.push({ string: str, fret: s[i], freq: freq(str, s[i]) });
    }
  }
  return notes;
}

// Travis picking: continuous 8th-note pattern across all chords
// Pattern: bass → 3rd string → 2nd string → 1st string → 3rd string → 2nd string → bass → ...
function buildPickingPattern(notes) {
  if (notes.length < 2) return notes.slice();
  var sorted = notes.slice().sort(function(a, b) { return b.string - a.string; });
  var bass = sorted[0];       // lowest
  var rest = sorted.slice(1); // other strings sorted low→high
  var high = sorted[sorted.length - 1]; // highest
  // Classic pattern: bass, 3, 2, 1, 2, 3, bass, 3, 2, 1, ...
  var pattern = [bass];
  for (var i = 0; i < rest.length; i++) pattern.push(rest[i]);
  // Add a return: high→mid→bass for natural feel
  if (rest.length >= 2) pattern.push(rest[rest.length - 2]); // second highest
  return pattern;
}

export default function TabPlayer({ tabData, color }) {
  color = color || '#FF6B35';
  var [playing, setPlaying] = useState(false);
  var [current, setCurrent] = useState(-1);
  var [chordIdx, setChordIdx] = useState(-1);
  var timerRef = useRef(null);
  var ctxRef = useRef(null);

  var stop = useCallback(function() {
    setPlaying(false); setCurrent(-1); setChordIdx(-1);
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
    if (ctxRef.current) { ctxRef.current.close(); ctxRef.current = null; }
  }, []);

  var play = useCallback(function() {
    var chords = tabData.chords || [];
    if (chords.length === 0) return;
    stop();

    var ctx = new (window.AudioContext || window.webkitAudioContext)();
    ctxRef.current = ctx;
    var bpm = tabData.tempo || 90;
    var eighthBeat = (60 / bpm) / 2; // 8th note duration
    var time = ctx.currentTime + 0.1;
    var allNotes = [];
    var chordBoundaries = [];

    // Build continuous note timeline across all chords
    chords.forEach(function(chord, ci) {
      var notes = chordNotes(chord);
      var beats = chord.beats || 4;
      var stepsPerChord = beats * 2; // 8th notes per chord
      chordBoundaries.push({ index: allNotes.length, chord: ci });

      if (notes.length > 0) {
        var pattern = buildPickingPattern(notes);
        // Generate continuous 8th notes, cycling through pattern
        for (var step = 0; step < stepsPerChord; step++) {
          var n = pattern[step % pattern.length];
          var t = time + step * eighthBeat;
          // Slight volume variation for natural feel
          var vol = 0.75 + Math.sin(step * 0.7) * 0.15;
          // Notes ring longer to overlap/smooth transitions
          var dur = eighthBeat * 2.2;
          pluck(ctx, n.freq, t, dur, vol);
          allNotes.push({ time: t, duration: dur, string: n.string, fret: n.fret, freq: n.freq, chord: ci });
        }
      } else {
        for (var step = 0; step < stepsPerChord; step++) {
          allNotes.push({ time: time + step * eighthBeat, duration: 0, string: 0, fret: 0, freq: 0, chord: ci, silent: true });
        }
      }
      time += beats * (eighthBeat * 2); // advance by chord duration
    });

    setPlaying(true);
    setCurrent(0);
    setChordIdx(0);

    var startWall = performance.now() / 1000;
    var audioStart = allNotes[0] ? allNotes[0].time : 0;

    timerRef.current = setInterval(function() {
      var now = performance.now() / 1000;
      var audioNow = audioStart + (now - startWall);
      var active = -1;
      for (var i = allNotes.length - 1; i >= 0; i--) {
        if (!allNotes[i].silent && allNotes[i].time <= audioNow && (allNotes[i].time + allNotes[i].duration) > audioNow) {
          active = i; break;
        }
      }
      if (active !== current) {
        setCurrent(active);
        if (active >= 0) setChordIdx(allNotes[active].chord);
      }
      var last = allNotes[allNotes.length - 1];
      if (last && audioNow > last.time + last.duration + 0.5) {
        clearInterval(timerRef.current); timerRef.current = null;
        setPlaying(false); setCurrent(-1); setChordIdx(-1);
      }
    }, 50);
  }, [tabData, stop]);

  var chords = tabData.chords || [];

  return (
    <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 16, boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <div>
          <h4 style={{ fontSize: 14, fontWeight: 600 }}>🎸 {tabData.title || '吉他谱'}</h4>
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{chords.length} 和弦 · {tabData.tempo || 90} BPM</span>
        </div>
        <button onClick={playing ? stop : play}
          style={{ padding: '8px 20px', borderRadius: 'var(--radius-full)', background: playing ? '#FF3B30' : color, color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer' }}
        >{playing ? '停止' : '试听'}</button>
      </div>

      {/* Chord progression bar */}
      {chords.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12, justifyContent: 'center' }}>
          {chords.map(function(c, i) {
            return (
              <div key={i} style={{
                padding: '6px 14px', borderRadius: 'var(--radius-full)',
                background: i === chordIdx ? color : 'var(--color-bg)',
                color: i === chordIdx ? '#fff' : 'var(--color-text)',
                fontSize: 16, fontWeight: i === chordIdx ? 700 : 500,
                transition: 'all 0.15s',
                border: i === chordIdx ? 'none' : '1px solid var(--color-border)',
              }}>{c.name || '?'}</div>
            );
          })}
        </div>
      )}

      {/* Progress bar */}
      {playing && chords.length > 0 && (
        <div style={{ height: 4, background: 'var(--color-border)', borderRadius: 2, overflow: 'hidden', marginBottom: 8 }}>
          <div style={{ height: '100%', width: ((chordIdx + 1) / chords.length * 100) + '%', background: color, borderRadius: 2, transition: 'width 0.2s linear' }} />
        </div>
      )}

      {/* Current chord voicing display */}
      {chordIdx >= 0 && chords[chordIdx] && (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 13, background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', padding: '12px', marginBottom: 8, lineHeight: 2.2 }}>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{chords[chordIdx].name} 按法</div>
          {['1弦(e)','2弦(B)','3弦(G)','4弦(D)','5弦(A)','6弦(E)'].map(function(label, i) {
            var fret = chords[chordIdx].strings ? chords[chordIdx].strings[5 - i] : -1;
            var isPlayed = fret >= 0;
            return (
              <div key={i} style={{
                color: isPlayed ? 'var(--color-text)' : 'var(--color-text-muted)',
                opacity: isPlayed ? 1 : 0.4,
              }}>
                {label}: {isPlayed ? (fret === 0 ? '空弦' : fret + '品') : '不弹'}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
