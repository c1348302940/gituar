import { useState } from 'react';

// Chord voicings: strings[0]=1弦(高e) ... strings[5]=6弦(低E)
var CHORDS = {
  'C调': [
    { name:'C',  s: [0,1,0,2,3,-1] },
    { name:'Dm', s: [1,3,2,0,-1,-1] },
    { name:'Em', s: [0,0,0,2,2,0] },
    { name:'F',  s: [1,1,2,3,3,1] },
    { name:'G',  s: [3,0,0,0,2,3] },
    { name:'Am', s: [0,1,2,2,0,-1] },
    { name:'G7', s: [1,0,0,0,2,3] },
  ],
  'G调': [
    { name:'G',  s: [3,0,0,0,2,3] },
    { name:'Am', s: [0,1,2,2,0,-1] },
    { name:'Bm', s: [2,3,4,4,2,-1] },
    { name:'C',  s: [0,1,0,2,3,-1] },
    { name:'D',  s: [2,3,2,0,-1,-1] },
    { name:'Em', s: [0,0,0,2,2,0] },
    { name:'D7', s: [2,1,2,0,-1,-1] },
  ],
  'D调': [
    { name:'D',  s: [2,3,2,0,-1,-1] },
    { name:'Em', s: [0,0,0,2,2,0] },
    { name:'F#m',s: [2,2,4,4,2,2] },
    { name:'G',  s: [3,0,0,0,2,3] },
    { name:'A',  s: [0,2,2,2,0,-1] },
    { name:'Bm', s: [2,3,4,4,2,-1] },
    { name:'A7', s: [0,2,0,2,0,-1] },
  ],
  'A调': [
    { name:'A',  s: [0,2,2,2,0,-1] },
    { name:'Bm', s: [2,3,4,4,2,-1] },
    { name:'C#m',s: [4,5,6,6,4,4] },
    { name:'D',  s: [2,3,2,0,-1,-1] },
    { name:'E',  s: [0,0,1,2,2,0] },
    { name:'F#m',s: [2,2,4,4,2,2] },
    { name:'E7', s: [0,0,1,0,2,0] },
  ],
  'E调': [
    { name:'E',  s: [0,0,1,2,2,0] },
    { name:'F#m',s: [2,2,4,4,2,2] },
    { name:'G#m',s: [4,4,6,6,4,4] },
    { name:'A',  s: [0,2,2,2,0,-1] },
    { name:'B',  s: [2,4,4,4,2,-1] },
    { name:'C#m',s: [4,5,6,6,4,4] },
    { name:'B7', s: [2,0,2,1,2,-1] },
  ],
  'F调': [
    { name:'F',  s: [1,1,2,3,3,1] },
    { name:'Gm', s: [3,3,5,5,3,3] },
    { name:'Am', s: [0,1,2,2,0,-1] },
    { name:'Bb', s: [1,3,3,3,1,-1] },
    { name:'C',  s: [0,1,0,2,3,-1] },
    { name:'Dm', s: [1,3,2,0,-1,-1] },
    { name:'C7', s: [0,1,3,2,3,-1] },
  ],
};

var STR = ['1','2','3','4','5','6'];

var STR_LABELS = ['1','2','3','4','5','6'];

function ChordDiagram(props) {
  var c = props.chord;
  var strings = c.s; // index 0=1弦 ... index 5=6弦

  // Find min/max fret for display range
  var minFret = 99, maxFret = 0;
  for (var i = 0; i < 6; i++) {
    if (strings[i] > 0 && strings[i] < minFret) minFret = strings[i];
    if (strings[i] > maxFret) maxFret = strings[i];
  }
  if (minFret === 99) minFret = 1;
  if (maxFret < 1) maxFret = 1;
  // Show at least 4 frets
  var startFret = minFret;
  var showFrets = Math.max(maxFret - startFret + 2, 4);
  var frets = [];
  for (var f = startFret; f < startFret + showFrets; f++) frets.push(f);

  var CW = 18;
  var RH = 22;
  var totalH = frets.length * RH;
  var MARGIN = 22;

  return (
    <div style={{ padding: '6px 4px', borderRadius: 8, background: '#2A1A0E', textAlign: 'center', display: 'inline-block' }}>
      <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: 'white' }}>{c.name}</div>

      <div style={{ display: 'flex', marginLeft: MARGIN }}>
        {/* x/o indicators */}
        {[5,4,3,2,1,0].map(function(i) {
          var fret = strings[i];
          return (
            <div key={i} style={{ width: CW, textAlign: 'center', fontSize: 9, color: fret < 0 ? '#FF3B30' : '#FFD700', fontWeight: 700 }}>
              {fret < 0 ? 'x' : fret === 0 ? '0' : ''}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex' }}>
        {/* Fret numbers column */}
        <div style={{ width: MARGIN, flexShrink: 0 }}>
          {frets.map(function(f, fi) {
            return (
              <div key={f} style={{
                height: RH, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {fi === 0 ? (
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#FFD700' }}>{f}</span>
                ) : f % 2 === 1 ? (
                  <span style={{ fontSize: 9, color: '#A08060' }}>{f}</span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Fret grid */}
        <div style={{ position: 'relative' }}>
          {frets.map(function(f, fi) {
            return (
              <div key={f} style={{
                height: RH, display: 'flex',
                borderTop: fi === 0 ? '3px solid #C0C0C0' : '1px solid #666',
              }}>
                {[5,4,3,2,1,0].map(function(i) {
                  var fret = strings[i];
                  var isPressed = fret > 0 && fret === f;
                  return (
                    <div key={i} style={{
                      width: CW, height: RH,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      position: 'relative',
                    }}>
                      {fi === 0 && (
                        <div style={{
                          position: 'absolute', top: 0, left: '50%',
                          height: totalH, width: 1,
                          background: i === 0 ? '#E8D5B7' : '#C0A880',
                          zIndex: 0,
                        }} />
                      )}
                      {isPressed && (
                        <div style={{
                          width: 14, height: 14, borderRadius: '50%',
                          background: 'white', position: 'relative', zIndex: 1,
                        }} />
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* String labels */}
      <div style={{ display: 'flex', marginLeft: MARGIN, marginTop: 2 }}>
        {[5,4,3,2,1,0].map(function(i) {
          return (
            <div key={i} style={{ width: CW, textAlign: 'center', fontSize: 8, color: '#A08060' }}>{STR_LABELS[i]}</div>
          );
        })}
      </div>
    </div>
  );
}

export default function ChordChart() {
  var [activeKey, setActiveKey] = useState('C调');
  var keys = Object.keys(CHORDS);
  var chords = CHORDS[activeKey] || [];

  return (
    <div style={{
      background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
      padding: 12, boxShadow: 'var(--shadow-sm)',
    }}>
      <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>📋 吉他和弦速查表</h4>

      {/* Key tabs */}
      <div style={{ display: 'flex', gap: 3, marginBottom: 10, flexWrap: 'wrap' }}>
        {keys.map(function(key) {
          var active = key === activeKey;
          return (
            <button key={key} onClick={function(){setActiveKey(key);}}
              style={{
                padding: '5px 12px', borderRadius: 'var(--radius-full)',
                background: active ? 'var(--color-primary)' : 'var(--color-bg)',
                color: active ? 'white' : 'var(--color-text-secondary)',
                fontSize: 12, fontWeight: active ? 600 : 400,
                border: 'none', cursor: 'pointer',
              }}
            >{key}</button>
          );
        })}
      </div>

      {/* Current key chords */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
        {chords.map(function(c) {
          return <ChordDiagram key={c.name} chord={c} />;
        })}
      </div>

      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 8, textAlign: 'center' }}>
        ● 按弦  x 不弹  0 空弦
      </div>
    </div>
  );
}
