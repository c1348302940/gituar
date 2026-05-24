import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

var __dirname = path.dirname(fileURLToPath(import.meta.url));
var PROFILE = path.join(__dirname, '..', '.dy-profile');

export async function searchDouyin(artist, title) {
  var browser = null;
  try {
    browser = await chromium.launchPersistentContext(PROFILE, {
      headless: true,
      args: ['--no-sandbox', '--disable-blink-features=AutomationControlled'],
      viewport: { width: 390, height: 844 },
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
    });
    var page = await browser.newPage();

    var keyword = (artist ? artist + ' ' : '') + title + ' 吉他';
    var searchUrl = 'https://www.douyin.com/search/' + encodeURIComponent(keyword) + '?type=video';
    await page.goto(searchUrl, { waitUntil: 'domcontentloaded', timeout: 20000 });
    await page.waitForTimeout(4000);

    var videos = await page.evaluate(function() {
      var results = [];
      // Find video links
      var links = document.querySelectorAll('a[href*="/video/"]');
      var seen = {};
      links.forEach(function(a) {
        if (results.length >= 5) return;
        var href = a.href;
        var idMatch = href.match(/video\/(\d+)/);
        if (!idMatch || seen[idMatch[1]]) return;
        seen[idMatch[1]] = true;

        var img = a.querySelector('img');
        var cover = img ? (img.src || img.getAttribute('data-src') || '') : '';
        var title = (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 60);
        if (!title || title.length < 3) {
          // Try nearby elements
          var parent = a.closest('div');
          if (parent) {
            var textEls = parent.querySelectorAll('p, span, [class*="title"], [class*="desc"]');
            textEls.forEach(function(el) { if (!title && el.textContent.trim().length > 3) title = el.textContent.trim().slice(0, 60); });
          }
        }

        results.push({
          title: title || '抖音视频',
          url: 'https://www.douyin.com/video/' + idMatch[1],
          cover: cover || '',
          duration: '',
          views: '',
          author: '',
        });
      });
      return results;
    });

    await page.close();
    await browser.close();

    return videos.slice(0, 5).map(function(v) {
      return {
        title: v.title,
        url: v.url,
        cover: v.cover || '',
        duration: v.duration || '',
        views: v.views || '',
        author: v.author || '',
      };
    });
  } catch (err) {
    console.error('Douyin search error:', err.message);
    try { if (browser) await browser.close(); } catch (e) {}
    return [];
  }
}
