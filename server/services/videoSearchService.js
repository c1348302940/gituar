import https from 'https';

function httpGet(url) {
  return new Promise(function(resolve, reject) {
    var u = new URL(url);
    https.get({
      hostname: u.hostname,
      path: u.pathname + u.search,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Referer': 'https://www.bilibili.com/',
      },
    }, function(res) {
      var data = '';
      res.on('data', function(c) { data += c; });
      res.on('end', function() { resolve(data); });
    }).on('error', reject);
  });
}

export async function searchBilibili(query) {
  var searchQuery = query + ' 吉他弹唱';
  // Alternate between click & pubdate for variety on refresh
  var orders = ['click', 'pubdate', 'stow', 'dm'];
  var order = orders[Math.floor(Math.random() * orders.length)];
  var apiUrl = 'https://api.bilibili.com/x/web-interface/search/type?search_type=video&keyword=' + encodeURIComponent(searchQuery) + '&page=1&order=' + order;

  // Retry up to 3 times with delay
  for (var attempt = 0; attempt < 3; attempt++) {
    try {
      var raw = await httpGet(apiUrl);
      var result = JSON.parse(raw);

      if (result && result.data && result.data.result) {
        return result.data.result.slice(0, 5).map(function(v) {
          var cover = v.pic || '';
          if (cover && cover.startsWith('//')) cover = 'https:' + cover;
          var durStr = v.duration || '0';
          var sec = 0;
          if (durStr.indexOf(':') >= 0) {
            var parts = durStr.split(':');
            sec = parseInt(parts[0]) * 60 + parseInt(parts[1]);
          } else {
            sec = parseInt(durStr) || 0;
          }
          var dur = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
          var play = parseInt(v.play) || 0;
          var views = play >= 10000 ? (play / 10000).toFixed(1) + '万播放' : (play > 0 ? play + '播放' : '');
          return {
            title: v.title.replace(/<[^>]+>/g, '').trim(),
            url: 'https://www.bilibili.com/video/' + v.bvid,
            bvid: v.bvid,
            cover: cover,
            duration: dur,
            views: views,
            author: v.author || '',
          };
        });
      }
      // API returned empty — wait and retry
      await new Promise(function(r) { setTimeout(r, 1000); });
    } catch (err) {
      if (attempt < 2) {
        await new Promise(function(r) { setTimeout(r, 1000); });
      } else {
        console.error('Bilibili search error:', err.message);
      }
    }
  }
  return [];
}
