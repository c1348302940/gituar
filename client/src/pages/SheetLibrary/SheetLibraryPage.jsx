import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';
import { apiGet, apiPost } from '../../hooks/useApi';

export default function SheetLibraryPage() {
  var nav = useNavigate();
  var [sheets, setSheets] = useState([]);
  var [artists, setArtists] = useState([]);
  var [search, setSearch] = useState('');
  var [selectedArtist, setSelectedArtist] = useState('');
  var [loading, setLoading] = useState(true);
  var [showUpload, setShowUpload] = useState(false);
  var [uploadTitle, setUploadTitle] = useState('');
  var [uploadArtist, setUploadArtist] = useState('');
  var [uploadFiles, setUploadFiles] = useState([]);
  var [uploading, setUploading] = useState(false);
  var [searchArtist, setSearchArtist] = useState('');
  var [searchTitle, setSearchTitle] = useState('');
  var [searchResults, setSearchResults] = useState([]);
  var [searching, setSearching] = useState(false);
  var [playing, setPlaying] = useState(null);

  var fetchSheets = useCallback(function() {
    var params = new URLSearchParams();
    if (search) params.set('search', search);
    if (selectedArtist) params.set('artist', selectedArtist);
    apiGet('/api/sheets?' + params.toString()).then(function(data) {
      setSheets(data);
      setLoading(false);
    }).catch(function() { setLoading(false); });
  }, [search, selectedArtist]);

  useEffect(function() {
    apiGet('/api/sheets/artists').then(setArtists).catch(function() {});
  }, []);

  useEffect(function() { fetchSheets(); }, [fetchSheets]);

  var handleUpload = async function() {
    if (uploadFiles.length === 0 || !uploadTitle || !uploadArtist) { alert('请填写完整'); return; }
    setUploading(true);
    var fd = new FormData();
    uploadFiles.forEach(function(f) { fd.append('files', f); });
    fd.append('title', uploadTitle);
    fd.append('artist', uploadArtist);
    try {
      var res = await fetch('/api/sheets/batch', { method: 'POST', body: fd });
      var json = await res.json();
      if (json.success) { setShowUpload(false); setUploadTitle(''); setUploadArtist(''); setUploadFiles([]); fetchSheets(); }
      else alert('上传失败：' + json.error);
    } catch (err) { alert('上传失败'); }
    setUploading(false);
  };

  var handleBiliSearch = async function() {
    if (!searchTitle) return;
    setSearching(true);
    try {
      var res = await fetch('/api/sheets/search-videos?artist=' + encodeURIComponent(searchArtist) + '&title=' + encodeURIComponent(searchTitle));
      var json = await res.json();
      if (json.success) setSearchResults(json.data);
    } catch (err) {}
    setSearching(false);
  };

  return (
    <div className="animate-in">
      <PageHeader title="曲谱库" backTo="/"
        rightAction={
          <button onClick={function() { setShowUpload(!showUpload); }}
            style={{ background: 'none', fontSize: 22, padding: 4, color: 'var(--color-text)', lineHeight: 1 }}
          >+</button>
        }
      />

      <div style={{ padding: 16 }}>
        {/* B站搜索栏 */}
        <div style={{ display: 'flex', gap: 6, marginBottom: 10 }}>
          <input placeholder="歌手" value={searchArtist}
            onChange={function(e) { setSearchArtist(e.target.value); }}
            style={{ width: 70, padding: '10px 12px', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: 13, flexShrink: 0 }} />
          <input placeholder="搜索B站吉他弹唱视频" value={searchTitle}
            onChange={function(e) { setSearchTitle(e.target.value); }}
            onKeyDown={function(e) { if (e.key === 'Enter') handleBiliSearch(); }}
            style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: 13 }} />
          <button onClick={handleBiliSearch} disabled={searching}
            style={{ padding: '10px 14px', borderRadius: 'var(--radius-full)', background: 'var(--color-primary)', color: '#fff', fontSize: 13, fontWeight: 600, border: 'none', whiteSpace: 'nowrap', opacity: searching ? 0.6 : 1 }}
          >{searching ? '...' : searchResults.length > 0 ? '🔄' : '搜索'}</button>
        </div>

        {/* B站搜索结果 */}
        {searchResults.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 12, maxHeight: 240, overflowY: 'auto' }}>
            {searchResults.map(function(v, i) {
              return (
                <div key={i} onClick={function() { setPlaying(v); }}
                  style={{ display: 'flex', gap: 8, padding: 6, background: 'var(--color-surface)', borderRadius: 6, cursor: 'pointer' }}>
                  <div style={{ width: 72, height: 44, borderRadius: 4, overflow: 'hidden', background: '#1a1a2e', flexShrink: 0, position: 'relative' }}>
                    {v.cover ? <img src={'/api/proxy-image?url=' + encodeURIComponent(v.cover)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : null}
                    {v.duration ? <span style={{ position: 'absolute', bottom: 1, right: 3, background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: 8, padding: '0 3px', borderRadius: 2 }}>{v.duration}</span> : null}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 500, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{v.title}</div>
                    <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginTop: 1 }}>{v.author || ''} {v.views || ''}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 曲谱搜索 */}
        <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
          <input type="text" placeholder="搜索曲谱..." value={search}
            onChange={function(e) { setSearch(e.target.value); }}
            style={{ flex: 1, padding: '10px 14px', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', background: 'var(--color-surface)', color: 'var(--color-text)', fontSize: 14 }} />
        </div>

        {/* 歌手筛选 */}
        <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8, marginBottom: 12, scrollbarWidth: 'none' }}>
          <button onClick={function() { setSelectedArtist(''); }}
            style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', background: !selectedArtist ? 'var(--color-primary)' : 'var(--color-surface)', color: !selectedArtist ? '#fff' : 'var(--color-text-secondary)', fontSize: 12, fontWeight: !selectedArtist ? 600 : 400, whiteSpace: 'nowrap', border: '1px solid var(--color-border)', flexShrink: 0 }}
          >全部</button>
          {artists.map(function(a) {
            return (
              <button key={a.artist} onClick={function() { setSelectedArtist(a.artist); }}
                style={{ padding: '6px 14px', borderRadius: 'var(--radius-full)', background: selectedArtist === a.artist ? 'var(--color-primary)' : 'var(--color-surface)', color: selectedArtist === a.artist ? '#fff' : 'var(--color-text-secondary)', fontSize: 12, fontWeight: selectedArtist === a.artist ? 600 : 400, whiteSpace: 'nowrap', border: '1px solid var(--color-border)', flexShrink: 0 }}
              >{a.artist} ({a.count})</button>
            );
          })}
        </div>

        {/* 曲谱列表 */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
          {sheets.map(function(sheet) {
            return (
              <div key={sheet.id} onClick={function() { nav('/sheets/' + sheet.id); }}
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', padding: 14, cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: '100%', aspectRatio: '4/3', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, marginBottom: 10 }}>
                  {sheet.file_type === 'pdf' ? '📄' : '🎼'}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sheet.title}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>{sheet.artist}</div>
              </div>
            );
          })}
        </div>
        {sheets.length === 0 && !loading && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>暂无曲谱，点击右上角 + 上传</div>
        )}
      </div>

      {/* Upload Modal */}
      {showUpload && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
          onClick={function() { setShowUpload(false); }}>
          <div style={{ width: '100%', maxWidth: 'var(--max-width)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 24, maxHeight: '80vh', overflowY: 'auto' }}
            onClick={function(e) { e.stopPropagation(); }}>
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>上传曲谱</h3>
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>曲谱名称 *</label>
              <input placeholder="如：晴天" value={uploadTitle}
                onChange={function(e) { setUploadTitle(e.target.value); }}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }} />
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>歌手/艺人 *</label>
              <input placeholder="如：周杰伦" value={uploadArtist}
                onChange={function(e) { setUploadArtist(e.target.value); }}
                style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }} />
            </div>
            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>选择文件（可多选，标题取文件名）</label>
              <input type="file" accept="image/*,.pdf" multiple webkitdirectory=""
                onChange={function(e) { setUploadFiles(Array.from(e.target.files)); }}
                style={{ width: '100%', padding: '20px 14px', borderRadius: 'var(--radius-sm)', border: '2px dashed var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 13 }} />
            </div>
            {uploadFiles.length > 0 && (
              <div style={{ marginBottom: 10, padding: '8px 12px', background: 'var(--color-bg)', borderRadius: 'var(--radius-sm)', fontSize: 12, color: 'var(--color-text-secondary)', maxHeight: 120, overflowY: 'auto' }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>已选 {uploadFiles.length} 个文件：</div>
                {uploadFiles.map(function(f, i) {
                  return <div key={i} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{i + 1}. {f.name}</div>;
                })}
              </div>
            )}
            <button onClick={handleUpload} disabled={uploading}
              style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: '#fff', fontSize: 15, fontWeight: 600, opacity: uploading ? 0.6 : 1 }}
            >{uploading ? '上传中...' : '确认上传'}</button>
          </div>
        </div>
      )}

      {/* Video Player */}
      {playing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 999, display: 'flex', flexDirection: 'column' }}
          onClick={function() { setPlaying(null); }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', color: '#fff', flexShrink: 0 }}>
            <span style={{ fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{playing.title}</span>
            <button onClick={function() { setPlaying(null); }}
              style={{ background: 'none', color: '#fff', fontSize: 24, padding: 4, border: 'none', cursor: 'pointer', lineHeight: 1 }}
            >X</button>
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={function(e) { e.stopPropagation(); }}>
            {playing.bvid ? (
              <iframe src={'//player.bilibili.com/player.html?bvid=' + playing.bvid + '&page=1&high_quality=1&autoplay=1'}
                style={{ width: '100%', maxWidth: 800, aspectRatio: '16/9', border: 'none' }} allow="fullscreen" />
            ) : (
              <div style={{ textAlign: 'center', color: '#fff', padding: 40 }}>
                无法播放<br /><br />
                <a href={playing.url} target="_blank" style={{ color: '#FB7299' }}>在B站打开</a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
