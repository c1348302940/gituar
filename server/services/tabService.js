import fs from 'fs';
import path from 'path';
import TonalChord from '@tonaljs/chord';
import TonalNote from '@tonaljs/note';

function getVisionConfig() {
  return {
    apiKey: process.env.DASHSCOPE_API_KEY || '',
    model: process.env.VISION_MODEL || 'qwen-vl-plus',
    url: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
  };
}

function getDSConfig() {
  return {
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
    model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
  };
}

function toBase64(filePath) {
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase().replace('.', '');
  const mime = { jpg: 'jpeg', jpeg: 'jpeg', png: 'png', gif: 'gif', webp: 'webp', bmp: 'bmp' }[ext] || 'jpeg';
  return 'data:image/' + mime + ';base64,' + data.toString('base64');
}

async function callVision(imagePath) {
  const cfg = getVisionConfig();
  if (!cfg.apiKey) throw new Error('DashScope API key not configured');

  const imageUrl = toBase64(imagePath);
  const body = JSON.stringify({
    model: cfg.model,
    messages: [{
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: imageUrl } },
        {
          type: 'text',
          text: '请仔细阅读这张吉他谱。重点提取：1)歌曲名称 2)原调和选调（如"原调1=D 选调1=C"）3)每个和弦图的完整信息——和弦名称，以及从上到下6条线（1弦到6弦）每条线对应的品位数字。例如：Am和弦，1弦0品、2弦1品、3弦2品、4弦2品、5弦0品、6弦不弹。必须逐个和弦描述，不要遗漏品位数字。',
        },
      ],
    }],
    max_tokens: 2048,
  });

  const res = await fetch(cfg.url + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.apiKey },
    body,
  });
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callDeepSeekForTab(visionText) {
  const cfg = getDSConfig();
  if (!cfg.apiKey) throw new Error('DeepSeek API key not configured');

  const systemPrompt = [
    '你是吉他谱解析器。从描述中提取和弦进行信息。',
    '输出JSON格式：',
    '{"title":"歌名","key":"原调","capo":"选调","tempo":90,',
    ' "chords":[{"name":"C","strings":[-1,3,2,0,1,0],"beats":4}]}',
    '',
    'strings数组：6弦到1弦的品位（数组索引0=6弦低E，索引5=1弦高e）',
    '-1=不弹该弦，0=空弦，数字=品位',
    'beats=该和弦持续几拍',
    '关键：必须严格按照描述中提到的品位数字来设置strings数组，',
    '不要用标准按法替代，除非描述中没有给出具体品位。',
    '如果描述中有和弦图，请逐弦提取品位数字。',
  ].join('\n');

  const body = JSON.stringify({
    model: cfg.model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: '吉他谱描述：\n' + visionText + '\n\n提取和弦信息输出JSON。' },
    ],
    temperature: 0.1,
    max_tokens: 2048,
  });

  const res = await fetch(cfg.baseUrl + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + cfg.apiKey },
    body,
  });
  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '{}';
  const m = text.match(/\{[\s\S]*\}/);
  if (m) return JSON.parse(m[0]);
  return JSON.parse(text);
}

// Guitar standard tuning: each string's open note
var STRING_NOTES = ['E', 'A', 'D', 'G', 'B', 'E']; // 6→1
var ALL_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

function noteToSemitone(noteName) {
  var n = noteName.replace(/\d/, ''); // remove octave
  var idx = ALL_NOTES.indexOf(n);
  if (idx >= 0) return idx;
  // Handle flats
  var flatMap = { 'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10 };
  return flatMap[n] !== undefined ? flatMap[n] : 0;
}

// Given a note name and string number, find which fret to press
function fretForNote(noteName, stringNum) {
  var target = noteToSemitone(TonalNote.pitchClass(noteName));
  var open = noteToSemitone(STRING_NOTES[stringNum - 1]);
  for (var f = 0; f <= 15; f++) {
    if ((open + f) % 12 === target) return f;
  }
  return -1;
}

// Build voicing: for each chord note, assign to the best string
function buildVoicing(chordNotes) {
  var voicing = [-1, -1, -1, -1, -1, -1]; // 6→1
  var used = {};
  chordNotes.forEach(function(noteName) {
    var pc = TonalNote.pitchClass(noteName);
    // Try strings 6→1, prefer open strings and lower frets
    var best = -1, bestFret = 99;
    for (var s = 6; s >= 1; s--) {
      if (voicing[6 - s] >= 0) continue; // already assigned
      var f = fretForNote(pc, s);
      if (f >= 0 && f <= 5 && f < bestFret) { best = s; bestFret = f; }
    }
    if (best > 0) voicing[6 - best] = bestFret;
  });
  return voicing;
}

// Use tonaljs to get accurate chord notes, then build voicing
function getChordVoicing(chordName) {
  var info = TonalChord.get(chordName);
  if (!info || info.empty || !info.notes) return null;
  var notes = info.notes;
  var voicing = buildVoicing(notes);
  // Check if voicing has enough notes
  var playable = voicing.filter(function(f) { return f >= 0; });
  if (playable.length < 2) {
    // Fallback: use notes across first 3 frets
    var fallback = [-1, -1, -1, -1, -1, -1];
    notes.forEach(function(n, i) { if (i < 6) fallback[i] = 0; });
    return { notes: notes, strings: fallback };
  }
  return { notes: notes, strings: voicing };
}

// Standard voicings — these sound correct and are commonly used
var STANDARD = {
  'C':[-1,3,2,0,1,0], 'Cmaj7':[-1,3,2,0,0,0], 'C7':[-1,3,2,3,1,0],
  'Dm':[-1,-1,0,2,3,1], 'D':[-1,-1,0,2,3,2], 'Dm7':[-1,-1,0,2,1,1], 'D7':[-1,-1,0,2,1,2],
  'Em':[0,2,2,0,0,0], 'E':[0,2,2,1,0,0], 'Em7':[0,2,0,0,0,0], 'E7':[0,2,0,1,0,0],
  'F':[1,3,3,2,1,1], 'Fmaj7':[-1,-1,3,2,1,0],
  'G':[3,2,0,0,0,3], 'G7':[3,2,0,0,0,1],
  'Am':[-1,0,2,2,1,0], 'A':[-1,0,2,2,2,0], 'Am7':[-1,0,2,0,1,0], 'A7':[-1,0,2,0,2,0],
  'Bm':[-1,2,4,4,3,2], 'B7':[-1,2,1,2,0,2],
  'Em6':[0,2,2,0,2,0], 'Gsus4':[3,2,0,0,1,3], 'Cadd9':[-1,3,2,0,3,0], 'G/B':[-1,2,0,0,0,3],
};

// Enrich chords: standard voicing first, then AI, then theory
function enrichChords(chords) {
  return chords.map(function(c) {
    var name = c.name || 'C';
    // 1) Use standard voicing if available (most reliable)
    var std = STANDARD[name];
    if (std) {
      c.strings = std;
      c.theory_notes = (TonalChord.get(name) || {}).notes || [];
      return c;
    }
    // 2) If no standard, keep AI voicing if it seems valid
    var ai = c.strings;
    if (ai && ai.length >= 6) {
      var nonZero = 0;
      for (var i = 0; i < ai.length; i++) { if (ai[i] > 0) nonZero++; }
      if (nonZero >= 2) return c;
    }
    // 3) Fallback: compute from chord theory
    var voicing = getChordVoicing(name);
    if (voicing) { c.strings = voicing.strings; c.theory_notes = voicing.notes; }
    return c;
  });
}

export async function recognizeTab(imagePath) {
  var visionText = await callVision(imagePath);
  var tabData = await callDeepSeekForTab(visionText);

  // Enrich chord data with tonaljs theory
  if (tabData.chords && tabData.chords.length > 0) {
    tabData.chords = enrichChords(tabData.chords);
  }

  if (!tabData.notes) tabData.notes = [];
  if (!tabData.chords) tabData.chords = [];

  return { raw: visionText, tab: tabData };
}
