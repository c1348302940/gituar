import https from 'https';

// Placeholder for web scraping service
// This scrapes guitar tab sites for new sheet music

const SCRAPE_SOURCES = [
  {
    name: 'jitashe',
    baseUrl: 'https://www.jitashe.org',
    // Site-specific parser would go here
  },
];

export async function scrapeTabs() {
  // For now, return built-in sample data
  // Real implementation would:
  // 1. Fetch HTML from tab sites
  // 2. Parse for tab links/titles/images
  // 3. Download and store
  // 4. Return results

  const samples = [
    { title: '晴天', artist: '周杰伦', category: '周杰伦', tags: ['华语', '经典', '弹唱'] },
    { title: '七里香', artist: '周杰伦', category: '周杰伦', tags: ['华语', '经典', '弹唱'] },
    { title: '后来', artist: '刘若英', category: '刘若英', tags: ['华语', '女声', '弹唱'] },
    { title: '平凡之路', artist: '朴树', category: '朴树', tags: ['华语', '摇滚', '弹唱'] },
    { title: '南山南', artist: '马頔', category: '马頔', tags: ['民谣', '弹唱'] },
    { title: '成都', artist: '赵雷', category: '赵雷', tags: ['民谣', '弹唱'] },
    { title: '同桌的你', artist: '老狼', category: '老狼', tags: ['民谣', '校园', '弹唱'] },
    { title: '海阔天空', artist: 'Beyond', category: 'Beyond', tags: ['摇滚', '经典', '粤语'] },
    { title: '真的爱你', artist: 'Beyond', category: 'Beyond', tags: ['摇滚', '经典', '粤语'] },
    { title: '小幸运', artist: '田馥甄', category: '田馥甄', tags: ['华语', '女声', '弹唱'] },
    { title: '告白气球', artist: '周杰伦', category: '周杰伦', tags: ['华语', 'R&B', '弹唱'] },
    { title: '温柔', artist: '五月天', category: '五月天', tags: ['摇滚', '华语', '弹唱'] },
    { title: '突然好想你', artist: '五月天', category: '五月天', tags: ['摇滚', '华语', '弹唱'] },
    { title: '那些年', artist: '胡夏', category: '胡夏', tags: ['华语', '影视', '弹唱'] },
    { title: '起风了', artist: '买辣椒也用券', category: '买辣椒也用券', tags: ['华语', '翻唱', '弹唱'] },
  ];

  return samples;
}
