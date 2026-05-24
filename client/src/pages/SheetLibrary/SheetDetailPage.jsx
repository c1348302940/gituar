import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';
import TabPlayer from '../../components/SheetMusic/TabPlayer';
import { apiGet, apiPut, apiDelete, apiPost } from '../../hooks/useApi';

export default function SheetDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [sheet, setSheet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabData, setTabData] = useState(null);
  const [recognizing, setRecognizing] = useState(false);
  const [recognizeError, setRecognizeError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });

  // Parse file paths — might be JSON array or plain string
  const getFilePaths = (fp) => {
    if (!fp) return [];
    if (fp.startsWith('[')) {
      try { return JSON.parse(fp); } catch { return [fp]; }
    }
    return [fp];
  };
  const filePaths = sheet ? getFilePaths(sheet.file_path) : [];
  const totalPages = filePaths.length;

  useEffect(() => {
    apiGet(`/api/sheets/${id}`)
      .then(setSheet)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleFavorite = async () => {
    if (!sheet) return;
    const updated = await apiPut(`/api/sheets/${id}/favorite`);
    setSheet(updated);
  };

  const handleRecognize = async () => {
    setRecognizing(true);
    setRecognizeError('');
    try {
      const result = await apiPost('/api/ai/recognize-tab', { sheet_id: parseInt(id) });
      setTabData(result.tab);
    } catch (err) {
      setRecognizeError('识别失败：' + err.message);
    }
    setRecognizing(false);
  };

  var [videos, setVideos] = useState([]);
  var [videosLoading, setVideosLoading] = useState(false);
  var [playing, setPlaying] = useState(null);
  var [videosFetched, setVideosFetched] = useState(false);

  var fetchVideos = async function() {
    setVideosLoading(true);
    try {
      var res = await fetch('/api/sheets/' + id + '/videos');
      var json = await res.json();
      if (json.success) setVideos(json.data);
    } catch (err) { console.error(err); }
    setVideosLoading(false);
  };

  // Auto-search when sheet loads
  useEffect(function() {
    if (sheet && !videosFetched) {
      setVideosFetched(true);
      fetchVideos();
    }
  }, [sheet]);

  var handleDelete = async function() {
    if (!confirm('确认删除这首曲谱？')) return;
    await apiDelete(`/api/sheets/${id}`);
    navigate('/sheets');
  };

  if (loading) {
    return (
      <div className="animate-in">
        <PageHeader title="加载中..." backTo="/sheets" />
        <div style={{ padding: 32, textAlign: 'center' }}>加载中...</div>
      </div>
    );
  }

  if (!sheet) {
    return (
      <div className="animate-in">
        <PageHeader title="未找到" backTo="/sheets" />
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          曲谱不存在
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in">
      <PageHeader
        title={sheet.title}
        backTo="/sheets"
        rightAction={
          <button onClick={handleFavorite} style={{ background: 'none', fontSize: 20, padding: 4 }}>
            {sheet.is_favorite ? '⭐' : '☆'}
          </button>
        }
      />

      <div style={{ padding: 16 }}>
        {/* Viewer */}
        <div style={{
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-sm)',
          marginBottom: 16,
          position: 'relative',
          cursor: 'pointer',
        }}>
          {filePaths[currentPage] && (
            sheet.file_type === 'pdf' ? (
              <iframe
                src={`/api/uploads/${filePaths[currentPage]}`}
                style={{ width: '100%', height: '70vh', border: 'none' }}
              />
            ) : (
              <img
                src={`/api/uploads/${filePaths[currentPage]}`}
                alt={`${sheet.title} - 第${currentPage + 1}页`}
                style={{ width: '100%', display: 'block' }}
                onClick={() => setZoomed(true)}
              />
            )
          )}

          {/* Page navigation */}
          {totalPages > 1 && (
            <div style={{
              position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
              display: 'flex', gap: 6, alignItems: 'center',
              background: 'rgba(0,0,0,0.6)', borderRadius: 'var(--radius-full)',
              padding: '6px 14px',
            }}>
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                style={{
                  background: 'none', border: 'none', color: '#fff',
                  fontSize: 14, padding: '2px 6px', opacity: currentPage === 0 ? 0.4 : 1,
                  cursor: currentPage === 0 ? 'default' : 'pointer',
                }}
              >
                ‹
              </button>
              <span style={{ color: '#fff', fontSize: 12, fontWeight: 500 }}>
                {currentPage + 1} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={currentPage === totalPages - 1}
                style={{
                  background: 'none', border: 'none', color: '#fff',
                  fontSize: 14, padding: '2px 6px', opacity: currentPage === totalPages - 1 ? 0.4 : 1,
                  cursor: currentPage === totalPages - 1 ? 'default' : 'pointer',
                }}
              >
                ›
              </button>
            </div>
          )}
        </div>

        {/* Page thumbnails for multi-page */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex', gap: 6, overflowX: 'auto',
            marginBottom: 16, paddingBottom: 4,
          }}>
            {filePaths.map((fp, i) => (
              <div
                key={fp}
                onClick={() => setCurrentPage(i)}
                style={{
                  width: 48, height: 64, flexShrink: 0,
                  borderRadius: 6, overflow: 'hidden',
                  border: currentPage === i ? '2px solid var(--color-primary)' : '2px solid var(--color-border)',
                  opacity: currentPage === i ? 1 : 0.5,
                  cursor: 'pointer',
                }}
              >
                <img
                  src={`/api/uploads/${fp}`}
                  alt=""
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Info */}
        <div style={{
          background: 'var(--color-surface)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          boxShadow: 'var(--shadow-sm)',
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>{sheet.title}</h2>
          <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', marginBottom: 12 }}>
            🎤 {sheet.artist}
          </p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {JSON.parse(sheet.tags || '[]').map((tag, i) => (
              <span key={i} style={{
                padding: '3px 10px', borderRadius: 'var(--radius-full)',
                background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                fontSize: 11,
              }}>
                {tag}
              </span>
            ))}
          </div>
          {/* Recognize + Play */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            {sheet.file_type !== 'pdf' && (
              <button
                onClick={handleRecognize}
                disabled={recognizing}
                style={{
                  flex: 1, padding: '10px 0', borderRadius: 'var(--radius-md)',
                  background: 'var(--color-primary)', color: '#fff',
                  fontSize: 14, fontWeight: 600,
                  opacity: recognizing ? 0.6 : 1,
                }}
              >
                {recognizing ? '识别中...' : '🔍 AI识别吉他谱'}
              </button>
            )}
            {tabData && (
              <button
                onClick={() => setTabData(null)}
                style={{
                  padding: '10px 14px', borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg)', color: 'var(--color-text-secondary)',
                  fontSize: 13, border: '1px solid var(--color-border)',
                }}
              >
                清除
              </button>
            )}
          </div>

          {recognizeError && (
            <div style={{
              padding: 8, borderRadius: 'var(--radius-sm)',
              background: '#FF3B3010', color: '#FF3B30',
              fontSize: 12, marginBottom: 12,
            }}>
              {recognizeError}
            </div>
          )}

          <button
            onClick={handleDelete}
            style={{
              width: '100%', padding: '10px', borderRadius: 'var(--radius-md)',
              background: 'var(--color-bg)', color: '#FF3B30',
              fontSize: 14, fontWeight: 500, border: '1px solid var(--color-border)',
            }}
          >
            删除曲谱
          </button>

          {/* Tab Player */}
          {tabData && (
            <div style={{ marginTop: 16 }}>
              <TabPlayer tabData={tabData} />
            </div>
          )}

          {/* B站视频推荐 */}
          <div style={{ marginTop: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>📺 B站 「{sheet.title}」演奏视频</h3>
              <button onClick={function() { fetchVideos(); }} disabled={videosLoading}
                style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-full)',
                  background: 'var(--color-primary)', color: '#fff',
                  fontSize: 12, fontWeight: 600, cursor: 'pointer',
                  border: 'none', opacity: videosLoading ? 0.6 : 1,
                }}
              >{videosLoading ? '搜索中...' : videos.length > 0 ? '🔄 换一批' : '🔍 搜索'}</button>
            </div>

            {videos.length > 0 ? videos.map(function(v, i) {
              return (
                <div key={i} onClick={function() { setPlaying(v); }}
                  style={{ cursor: 'pointer' }}
                  style={{
                    display: 'flex', gap: 10, padding: 8, marginBottom: 8,
                    background: 'var(--color-bg)', borderRadius: 10,
                    textDecoration: 'none', color: 'inherit',
                    border: '1px solid var(--color-border)',
                  }}>
                  <div style={{
                    width: 100, height: 60, flexShrink: 0,
                    borderRadius: 6, overflow: 'hidden', background: '#1a1a2e',
                    position: 'relative',
                  }}>
                    {v.cover ? <img src={'/api/proxy-image?url=' + encodeURIComponent(v.cover)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={function(e) { e.target.style.display = 'none'; }} /> : null}
                    <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#FB7299', fontSize: 10, marginLeft: 1 }}>▶</span>
                      </div>
                    </div>
                    {v.duration ? <span style={{ position: 'absolute', bottom: 2, right: 4, background: 'rgba(0,0,0,0.7)', color: '#fff', fontSize: 9, padding: '1px 4px', borderRadius: 3 }}>{v.duration}</span> : null}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{i + 1}. {v.title}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
                      <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 4, background: '#FB729915', color: '#FB7299' }}>B站</span>
                      {v.author ? <span style={{ fontSize: 10, color: 'var(--color-text-secondary)' }}>{v.author}</span> : null}
                      <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{v.views || ''}</span>
                    </div>
                  </div>
                </div>
              );
            }) : (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                点击上方按钮搜索演奏视频
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Overlay */}
      {zoomed && filePaths[currentPage] && sheet.file_type !== 'pdf' && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: '#000',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden',
            touchAction: 'none',
          }}
          onClick={() => { setZoomed(false); setZoomScale(1); setZoomPos({ x: 0, y: 0 }); }}
        >
          {/* Close button */}
          <button
            onClick={() => { setZoomed(false); setZoomScale(1); setZoomPos({ x: 0, y: 0 }); }}
            style={{
              position: 'absolute', top: 16, right: 16, zIndex: 10,
              width: 36, height: 36, borderRadius: '50%',
              background: 'rgba(255,255,255,0.2)', color: '#fff',
              fontSize: 18, border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            ✕
          </button>

          {/* Zoom controls */}
          <div style={{
            position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', gap: 8, zIndex: 10,
          }}>
            <button
              onClick={(e) => { e.stopPropagation(); setZoomScale(s => Math.max(0.5, s - 0.5)); }}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)', color: '#fff',
                fontSize: 22, border: 'none', cursor: 'pointer',
              }}
            >
              −
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setZoomScale(s => Math.min(5, s + 0.5)); }}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)', color: '#fff',
                fontSize: 22, border: 'none', cursor: 'pointer',
              }}
            >
              +
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); setZoomScale(1); setZoomPos({ x: 0, y: 0 }); }}
              style={{
                height: 40, borderRadius: 20,
                background: 'rgba(255,255,255,0.2)', color: '#fff',
                fontSize: 13, border: 'none', cursor: 'pointer',
                padding: '0 16px',
              }}
            >
              1:1
            </button>
          </div>

          {/* Zoomable image */}
          <img
            src={`/api/uploads/${filePaths[currentPage]}`}
            alt="zoom"
            onClick={e => e.stopPropagation()}
            onWheel={(e) => {
              e.preventDefault();
              const delta = e.deltaY > 0 ? -0.3 : 0.3;
              setZoomScale(s => Math.max(0.5, Math.min(5, s + delta)));
            }}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                const dist = Math.hypot(
                  e.touches[0].clientX - e.touches[1].clientX,
                  e.touches[0].clientY - e.touches[1].clientY
                );
                e.currentTarget.dataset.pinchStart = dist;
                e.currentTarget.dataset.scaleStart = zoomScale;
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && e.currentTarget.dataset.pinchStart) {
                const dist = Math.hypot(
                  e.touches[0].clientX - e.touches[1].clientX,
                  e.touches[0].clientY - e.touches[1].clientY
                );
                const startDist = parseFloat(e.currentTarget.dataset.pinchStart);
                const startScale = parseFloat(e.currentTarget.dataset.scaleStart);
                const newScale = Math.max(0.5, Math.min(5, startScale * (dist / startDist)));
                setZoomScale(newScale);
              }
            }}
            onTouchEnd={() => {
              // Keep current scale
            }}
            style={{
              maxWidth: '95%',
              maxHeight: '90%',
              objectFit: 'contain',
              transform: `scale(${zoomScale})`,
              transition: zoomScale === 1 ? 'transform 0.2s ease' : 'none',
              cursor: zoomScale > 1 ? 'grab' : 'default',
            }}
            draggable={false}
          />
        </div>
      )}
      {/* Video Player */}
      {playing && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 9999, display: 'flex', flexDirection: 'column' }}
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
