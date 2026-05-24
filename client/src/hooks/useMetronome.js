import { useState, useRef, useCallback, useEffect } from 'react';

export function useMetronome() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120);
  const [timeSig, setTimeSig] = useState('4/4');
  const [accent, setAccent] = useState(true);
  const [volume, setVolume] = useState(0.5);

  const audioContextRef = useRef(null);
  const nextNoteTimeRef = useRef(0);
  const timerRef = useRef(null);
  const beatCountRef = useRef(0);

  const getBeatsPerMeasure = useCallback((sig) => {
    return parseInt(sig.split('/')[0]) || 4;
  }, []);

  const scheduleNote = useCallback((time, beatIndex, beatsPerMeasure) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const freq = accent && beatIndex === 0 ? 880 : 440;
    osc.frequency.value = freq;

    const noteLength = 0.05;
    const startTime = Math.max(time, ctx.currentTime);
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + noteLength);

    osc.start(startTime);
    osc.stop(startTime + noteLength);
  }, [accent, volume]);

  const scheduler = useCallback(() => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const beatsPerMeasure = getBeatsPerMeasure(timeSig);
    const secondsPerBeat = 60.0 / bpm;
    const scheduleAhead = 0.1;

    while (nextNoteTimeRef.current < ctx.currentTime + scheduleAhead) {
      const beatIndex = beatCountRef.current % beatsPerMeasure;
      scheduleNote(nextNoteTimeRef.current, beatIndex, beatsPerMeasure);
      nextNoteTimeRef.current += secondsPerBeat;
      beatCountRef.current++;
    }
  }, [bpm, timeSig, getBeatsPerMeasure, scheduleNote]);

  const start = useCallback(() => {
    let ctx = audioContextRef.current;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = ctx;
    }
    if (ctx.state === 'suspended') ctx.resume();

    nextNoteTimeRef.current = ctx.currentTime;
    beatCountRef.current = 0;
    setIsPlaying(true);

    // Look-ahead scheduler running every 25ms
    timerRef.current = setInterval(() => scheduler(), 25);
  }, [scheduler]);

  const stop = useCallback(() => {
    setIsPlaying(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const toggle = useCallback(() => {
    isPlaying ? stop() : start();
  }, [isPlaying, start, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (audioContextRef.current) audioContextRef.current.close();
    };
  }, []);

  const timeSigs = ['2/4', '3/4', '4/4', '6/8'];

  return {
    isPlaying, bpm, timeSig, accent, volume, timeSigs,
    setBpm, setTimeSig, setAccent, setVolume,
    start, stop, toggle,
  };
}
