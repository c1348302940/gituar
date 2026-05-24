import { useState, useRef, useCallback } from 'react';

export function useTimer() {
  const [mode, setMode] = useState('free'); // 'free' | 'timed'
  const [seconds, setSeconds] = useState(0);
  const [targetSeconds, setTargetSeconds] = useState(600); // 10 min default
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef(null);

  const start = useCallback(() => {
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
  }, []);

  const pause = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    pause();
    setSeconds(0);
  }, [pause]);

  const toggle = useCallback(() => {
    isRunning ? pause() : start();
  }, [isRunning, pause, start]);

  const getRemaining = useCallback(() => {
    if (mode === 'free') return 0;
    return Math.max(0, targetSeconds - seconds);
  }, [mode, targetSeconds, seconds]);

  const getDisplay = useCallback(() => {
    const remaining = mode === 'timed' ? getRemaining() : seconds;
    const m = Math.floor(remaining / 60);
    const s = remaining % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }, [mode, seconds, getRemaining]);

  const toggleMode = useCallback(() => {
    pause();
    reset();
    setMode(m => m === 'free' ? 'timed' : 'free');
  }, [pause, reset]);

  const isFinished = mode === 'timed' && getRemaining() <= 0;

  return {
    mode, seconds, targetSeconds, isRunning, isFinished,
    setTargetSeconds, start, pause, reset, toggle, toggleMode,
    getRemaining, getDisplay,
  };
}
