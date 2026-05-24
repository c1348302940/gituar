import https from 'https';

export function parseBilibiliUrl(url) {
  return new Promise((resolve, reject) => {
    // Extract BV number from URL variations
    let bvMatch = url.match(/BV[a-zA-Z0-9]+/);
    if (!bvMatch) {
      reject(new Error('无法从URL中提取BV号，请确认是B站视频链接'));
      return;
    }
    const bv = bvMatch[0];

    // Try to fetch video page for metadata
    const options = {
      hostname: 'www.bilibili.com',
      path: `/video/${bv}`,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      timeout: 8000,
    };

    https.get(options, (resp) => {
      let data = '';
      resp.on('data', (chunk) => data += chunk);
      resp.on('end', () => {
        // Extract title from og:title or <title>
        let title = 'B站视频课程';
        const ogMatch = data.match(/<meta[^>]*property="og:title"[^>]*content="([^"]*)"/);
        if (ogMatch) {
          title = ogMatch[1].replace(/[_-]?哔哩哔哩[_-]?.*$/, '').trim();
        } else {
          const titleMatch = data.match(/<title>([^<]*)<\/title>/);
          if (titleMatch) {
            title = titleMatch[1].replace(/_哔哩哔哩_bilibili/, '').replace(/[_-]?bilibili[_-]?.*$/i, '').trim();
          }
        }

        resolve({
          bv,
          title: title || 'B站视频课程',
          embed_url: `//player.bilibili.com/player.html?bvid=${bv}&page=1&high_quality=1`,
          original_url: `https://www.bilibili.com/video/${bv}`,
        });
      });
    }).on('error', (err) => {
      // Return minimal info if network fails
      resolve({
        bv,
        title: 'B站视频课程',
        embed_url: `//player.bilibili.com/player.html?bvid=${bv}&page=1&high_quality=1`,
        original_url: `https://www.bilibili.com/video/${bv}`,
      });
    }).on('timeout', function() {
      this.destroy();
      resolve({
        bv,
        title: 'B站视频课程',
        embed_url: `//player.bilibili.com/player.html?bvid=${bv}&page=1&high_quality=1`,
        original_url: `https://www.bilibili.com/video/${bv}`,
      });
    });
  });
}
