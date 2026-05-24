import { useState } from 'react';

// 简谱: 1=C 2=D 3=E 4=F 5=G 6=A 7=B
var JIANPU = ['1','#1','2','#2','3','4','#4','5','#5','6','#6','7'];

// Major scale pattern: whole-whole-half-whole-whole-whole-half
// Starting from each root, which semitones are in the scale
var SCALE_SEMITONES = {
  'C': [0,2,4,5,7,9,11],      // 1 2 3 4 5 6 7
  'D': [2,4,6,7,9,11,1],      // 2 3 #4 5 6 7 #1
  'E': [4,6,8,9,11,1,3],      // 3 #4 #5 6 7 #1 #2
  'F': [5,7,9,10,0,2,4],      // 4 5 6 b7 1 2 3
  'G': [7,9,11,0,2,4,6],      // 5 6 7 1 2 3 #4
  'A': [9,11,1,2,4,6,8],      // 6 7 #1 2 3 #4 #5
  'B': [11,1,3,4,6,8,10],     // 7 #1 #2 3 #4 #5 #6
};

// Scale degree numbers for each key
var SCALE_DEGREES = {
  'C': [1,2,3,4,5,6,7],
  'D': [2,3,'#4',5,6,7,'#1'],
  'E': [3,'#4','#5',6,7,'#1','#2'],
  'F': [4,5,6,'b7',1,2,3],
  'G': [5,6,7,1,2,3,'#4'],
  'A': [6,7,'#1',2,3,'#4','#5'],
  'B': [7,'#1','#2',3,'#4','#5','#6'],
};

var KEYS = ['C','D','E','F','G','A','B'];
var KEY_LABELS = { 'C':'C调','D':'D调','E':'E调','F':'F调','G':'G调','A':'A调','B':'B调' };

var STRINGS = [
  { name: '6', note: 'E', offset: 4 },
  { name: '5', note: 'A', offset: 9 },
  { name: '4', note: 'D', offset: 2 },
  { name: '3', note: 'G', offset: 7 },
  { name: '2', note: 'B', offset: 11 },
  { name: '1', note: 'e', offset: 4 },
];

function getJianpu(off, f) { return JIANPU[(off + f) % 12]; }

var POS = {
  1: [{ s: 5, f: 5, l: '1', a: true },{ s: 5, f: 6, l: '2', a: true },{ s: 5, f: 7, l: '3', a: true },{ s: 5, f: 8, l: '4', a: true }],
  2: [
    { s: 5, f: 5 },{ s: 5, f: 6 },{ s: 5, f: 7 },{ s: 5, f: 8 },
    { s: 4, f: 5 },{ s: 4, f: 6 },{ s: 4, f: 7 },{ s: 4, f: 8 },
    { s: 3, f: 5 },{ s: 3, f: 6 },{ s: 3, f: 7 },{ s: 3, f: 8 },
    { s: 2, f: 5 },{ s: 2, f: 6 },{ s: 2, f: 7 },{ s: 2, f: 8 },
    { s: 1, f: 5 },{ s: 1, f: 6 },{ s: 1, f: 7 },{ s: 1, f: 8 },
    { s: 0, f: 5 },{ s: 0, f: 6 },{ s: 0, f: 7 },{ s: 0, f: 8 },
  ],
  3: [{ s: 5, f: 8, l: '4', a: true },{ s: 5, f: 7, l: '3', a: true },{ s: 5, f: 6, l: '2', a: true },{ s: 5, f: 5, l: '1', a: true }],
  4: [{ s: 5, f: 5 },{ s: 5, f: 6 },{ s: 5, f: 7 },{ s: 5, f: 8 }],
};

var MARKERS = [3,5,7,9,12];
function isMarker(f) { for (var i=0;i<MARKERS.length;i++){if(MARKERS[i]===f)return true;} return false; }

export default function FretboardDiagram(props) {
  var cp = props.currentPhase || 0;
  var color = props.color || '#007AFF';
  var [key, setKey] = useState('C');

  var positions = POS[cp+1] || POS[1];
  var posMap = {};
  for (var i=0;i<positions.length;i++){var p=positions[i];posMap[p.s+'-'+p.f]=p;}

  var scaleSet = SCALE_SEMITONES[key];
  var degrees = SCALE_DEGREES[key];

  var frets = [];
  for (var f=1;f<=12;f++) frets.push(f);

  var CELL = 52;

  return (
    <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 10, boxShadow: 'var(--shadow-sm)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 6 }}>
        <h4 style={{ fontSize: 14, fontWeight: 600 }}>🎸 吉他指板音阶图</h4>
        {/* Key selector */}
        <div style={{ display: 'flex', gap: 2, background: 'var(--color-bg)', borderRadius: 'var(--radius-full)', padding: 2 }}>
          {KEYS.map(function(k) {
            var active = k === key;
            return (
              <button key={k} onClick={function(){setKey(k);}}
                style={{
                  padding: '4px 10px', borderRadius: 'var(--radius-full)',
                  background: active ? color : 'transparent',
                  color: active ? 'white' : 'var(--color-text-secondary)',
                  fontSize: 12, fontWeight: active ? 700 : 500,
                  border: 'none', cursor: 'pointer',
                }}
              >{k}</button>
            );
          })}
        </div>
      </div>

      {/* String header */}
      <div style={{ display: 'flex' }}>
        <div style={{ width: 32, flexShrink: 0, textAlign: 'center', fontSize: 10, color: 'var(--color-text-muted)' }}>品</div>
        {STRINGS.map(function(s) {
          var openNote = getJianpu(s.offset, 0);
          return (
            <div key={s.name} style={{ flex: 1, minWidth: CELL, textAlign: 'center', background: '#2A1A0E', padding: '4px 0', borderRadius: '4px 4px 0 0' }}>
              <div style={{ fontSize: 11, fontWeight: 500, color: '#A08060' }}>{s.name}弦</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#FFD700', marginTop: 1 }}>{openNote}</div>
            </div>
          );
        })}
      </div>

      {/* Fretboard */}
      <div style={{ background: '#2A1A0E', borderRadius: '0 0 6px 6px', border: '1px solid #5D3A1A' }}>
        {frets.map(function(f, fi) {
          var marker = isMarker(f);
          return (
            <div key={f} style={{ display: 'flex', alignItems: 'center', height: CELL, borderBottom: fi<frets.length-1?'1px solid #5D3A1A':'none' }}>
              <div style={{ width: 32, flexShrink: 0, textAlign: 'center', fontSize: marker?13:9, fontWeight: marker?800:400, color: marker?'#FFD700':'#8B7355' }}>
                {marker?f:''}
              </div>
              {STRINGS.map(function(s, si) {
                var noteIdx = (s.offset + f) % 12;
                var jp = getJianpu(s.offset, f);
                var pos = posMap[si+'-'+f];
                var hl = !!pos;
                var active = pos && pos.a;
                var inScale = scaleSet.indexOf(noteIdx) >= 0;

                var bg = 'transparent';
                var bd = 'none';
                var fc = inScale ? '#F5DEB3' : '#4A3520';
                var fw = 600;
                var fs = 14;
                if (active) { bg = color; bd = '2px solid '+color; fc = 'white'; fw = 700; fs = 16; }
                else if (hl) { bg = color+'25'; bd = '1px solid '+color+'60'; fc = color; fw = 700; fs = 15; }

                // Root note gets special marker
                var isRoot = noteIdx === SCALE_SEMITONES[key][0];
                if (isRoot && !hl) { bg = color+'15'; bd = '1.5px solid '+color+'80'; fc = color; fw = 700; }

                return (
                  <div key={s.name} style={{ flex: 1, minWidth: CELL, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                    <div style={{
                      width: 34, height: 34, borderRadius: '50%',
                      background: bg, border: bd,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: fs, fontWeight: fw, color: fc,
                      transition: 'all 0.2s ease',
                    }}>
                      {pos && pos.l ? pos.l : jp}
                    </div>
                    <div style={{ position: 'absolute', top: -(CELL/2), bottom: -(CELL/2), width: 1, background: '#4A3520', left: '50%', zIndex: 0 }} />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Scale pattern analysis */}
      <div style={{ marginTop: 10, padding: 10, background: 'var(--color-bg)', borderRadius: 8, fontSize: 11 }}>
        <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--color-text)' }}>
          {KEY_LABELS[key]} 音阶走向规律
        </div>
        <div style={{ color: 'var(--color-text-secondary)', lineHeight: 1.8 }}>
          <div>▪ 音阶结构：{degrees.join(' → ')}</div>
          <div style={{ marginTop: 2 }}>
            ▪ 全半关系：
            {degrees.map(function(d, i) {
              var isHalf = (d === '3' || d === '4') || (d === '7' || d === '1');
              var next = degrees[(i + 1) % degrees.length];
              var actualHalf = false;
              var curIdx = SCALE_SEMITONES[key][i];
              var nextIdx = SCALE_SEMITONES[key][(i + 1) % 7];
              var diff = (nextIdx - curIdx + 12) % 12;
              actualHalf = diff === 1;
              return (
                <span key={i}>
                  <span style={{ color: 'var(--color-text)', fontWeight: 700 }}>{d}</span>
                  <span style={{ color: actualHalf ? '#FF3B30' : 'var(--color-text-muted)', fontSize: 9, margin: '0 1px' }}>
                    {actualHalf ? '半' : '全'}
                  </span>
                  {i < 6 ? ' → ' : ''}
                </span>
              );
            })}
          </div>
          <div style={{ marginTop: 4 }}>
            ▪ 八度定位：同音名在 <span style={{ color: color, fontWeight: 600 }}>隔2弦+2品</span> 或 <span style={{ color: color, fontWeight: 600 }}>隔3弦-3品</span>
          </div>
          <div style={{ marginTop: 2 }}>
            ▪ 纵向规律：任何品位上下相邻弦（除2-3弦外）差 <span style={{ color: color, fontWeight: 600 }}>5个半音（纯四度）</span>，2弦与3弦差4个半音
          </div>
        </div>
      </div>
    </div>
  );
}
