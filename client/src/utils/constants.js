export const API_BASE = '/api';

export const TRAINING_TYPES = {
  chord_change: { name: '和弦转换练习', icon: '🎸', color: '#FF6B35' },
  spider_walk: { name: '爬格子练习', icon: '🕷️', color: '#007AFF' },
  rhythm: { name: '节奏训练', icon: '🥁', color: '#34C759' },
};

export const SHORTCUTS = [
  { label: '课程学习', icon: '📚', color: '#AF52DE', path: '/learn' },
  { label: '乐理知识', icon: '🎼', color: '#007AFF', path: '/learn' },
  { label: '曲谱库', icon: '📋', color: '#FFCC00', path: '/sheets' },
  { label: '随机吉他谱', icon: '🎲', color: '#34C759', path: '/random-sheet' },
];
