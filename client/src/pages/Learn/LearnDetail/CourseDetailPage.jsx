import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageHeader from '../../../components/Layout/PageHeader';
import BilibiliEmbed from '../../../components/VideoPlayer/BilibiliEmbed';
import { apiGet, apiPost, apiPut } from '../../../hooks/useApi';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [activeTab, setActiveTab] = useState('course');
  const [notes, setNotes] = useState([]);
  const [aiContent, setAiContent] = useState('');
  const [aiSheetContent, setAiSheetContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosFetched, setVideosFetched] = useState(false);
  const [playing, setPlaying] = useState(null);

  var fetchVideos = async function(title) {
    setVideosLoading(true);
    try {
      var res = await fetch('/api/sheets/search-videos?title=' + encodeURIComponent(title));
      var json = await res.json();
      if (json.success) setVideos(json.data);
    } catch (err) {}
    setVideosLoading(false);
  };

  useEffect(function() {
    apiGet('/api/courses/' + id).then(function(c) {
      setCourse(c);
      setNotes(c.notes || []);
      setLoading(false);
      if (!videosFetched) {
        setVideosFetched(true);
        fetchVideos(c.title);
      }
      // Record watch history
      fetch('/api/user/watch-history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ course_id: c.id, course_title: c.title }),
      }).catch(function(){});
    }).catch(function() { setLoading(false); });
  }, [id]);

  const updateProgress = async (percent) => {
    await apiPut(`/api/courses/${id}/progress`, {
      progress_percent: percent,
      last_position_sec: 0,
    });
  };

  const handleGenerateSummary = async () => {
    setGenerating(true);
    try {
      const result = await apiPost('/api/ai/generate-summary', {
        course_id: id,
        course_title: course.title,
        course_description: course.description,
        category: course.category,
        level: course.level,
      });
      setAiContent(result.content);
      await apiPost(`/api/courses/${id}/notes`, {
        content: result.content,
        is_ai_generated: true,
      });
      setNotes(await apiGet(`/api/courses/${id}/notes`));
      await updateProgress(50);
    } catch (err) {
      setAiContent('生成失败：' + err.message);
    }
    setGenerating(false);
  };

  const handleGenerateSheet = async () => {
    setGenerating(true);
    try {
      const result = await apiPost('/api/ai/generate-sheet-music', {
        practice_type: 'chord_change',
        level: course.level,
        topic: course.title,
      });
      setAiSheetContent(result.content);
    } catch (err) {
      setAiSheetContent('生成失败：' + err.message);
    }
    setGenerating(false);
  };

  const handleMarkComplete = async () => {
    await updateProgress(100);
    alert('课程已完成！');
    navigate('/learn');
  };

  if (loading) {
    return (
      <div className="animate-in">
        <PageHeader title="加载中..." backTo="/learn" />
        <div style={{ padding: 32, textAlign: 'center' }}>加载中...</div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="animate-in">
        <PageHeader title="课程未找到" backTo="/learn" />
        <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)' }}>
          该课程不存在
        </div>
      </div>
    );
  }

  const tabs = [
    { key: 'course', label: '课程' },
    { key: 'practice', label: '练习' },
    { key: 'notes', label: '笔记' },
  ];

  return (
    <div className="animate-in">
      <PageHeader
        title={course.title}
        backTo="/learn"
        rightAction={
          <button
            onClick={() => setFavorited(!favorited)}
            style={{ background: 'none', fontSize: 20, padding: 4 }}
          >
            {favorited ? '⭐' : '☆'}
          </button>
        }
      />

      {/* Video Player */}
      <div style={{ padding: 16 }}>
        <BilibiliEmbed bv={playing ? playing.bvid : course.bilibili_bv} title={playing ? playing.title : course.title} />
        {playing && (
          <div style={{ textAlign: 'center', marginTop: 4 }}>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>正在播放推荐视频</span>
            <button onClick={function(){setPlaying(null);}}
              style={{ fontSize: 11, color: 'var(--color-primary)', background:'none', border:'none', cursor:'pointer', marginLeft: 8 }}
            >返回课程视频</button>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid var(--color-border)',
        margin: '0 16px',
      }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            style={{
              flex: 1,
              padding: '10px 0',
              background: 'none',
              fontSize: 14,
              fontWeight: activeTab === tab.key ? 600 : 400,
              color: activeTab === tab.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
              borderBottom: activeTab === tab.key ? '2px solid var(--color-primary)' : '2px solid transparent',
              transition: 'all 0.2s',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div style={{ padding: 16 }}>
        {/* Course Tab */}
        {activeTab === 'course' && (
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <span style={{
                padding: '4px 10px', borderRadius: 'var(--radius-full)',
                background: 'var(--color-primary-light)', color: 'var(--color-primary)',
                fontSize: 12, fontWeight: 500,
              }}>
                {course.category}
              </span>
              <span style={{
                padding: '4px 10px', borderRadius: 'var(--radius-full)',
                background: 'var(--color-bg)', color: 'var(--color-text-secondary)',
                fontSize: 12, fontWeight: 500,
              }}>
                {course.level === 'beginner' ? '入门' : course.level === 'intermediate' ? '进阶' : '高级'}
              </span>
            </div>

            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>1. 什么是{ course.title }</h2>
            <p style={{ fontSize: 14, color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
              {course.description || '暂无课程描述，请观看视频学习。'}
            </p>

            <div style={{
              marginTop: 20, padding: 14,
              background: 'var(--color-primary-light)',
              borderRadius: 'var(--radius-md)',
              fontSize: 13, color: 'var(--color-text)', lineHeight: 1.6,
            }}>
              <strong>💡 小贴士：</strong>{' '}
              学习乐理时，最好手边有一把吉他，一边看视频一边在琴上指认，效果最佳哦！
            </div>

            <div style={{
              display: 'flex', gap: 10, marginTop: 20,
              position: 'sticky', bottom: 16,
            }}>
              <button
                onClick={() => navigate('/learn')}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 'var(--radius-md)',
                  background: 'var(--color-bg)', color: 'var(--color-text-secondary)',
                  fontSize: 14, fontWeight: 500, border: '1px solid var(--color-border)',
                }}
              >
                ← 返回目录
              </button>
              <button
                onClick={handleMarkComplete}
                style={{
                  flex: 1, padding: '12px 0', borderRadius: 'var(--radius-md)',
                  background: course.completed ? 'var(--color-success)' : 'var(--color-primary)',
                  color: '#fff', fontSize: 14, fontWeight: 600,
                }}
              >
                {course.completed ? '✓ 已完成' : '标记完成'}
              </button>
            </div>
          </div>
        )}

        {/* Practice Tab */}
        {activeTab === 'practice' && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>练习乐谱</h3>
            <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 16 }}>
              AI 将根据本节课内容生成配套吉他练习谱
            </p>
            <button
              onClick={handleGenerateSheet}
              disabled={generating}
              style={{
                width: '100%', padding: '12px', borderRadius: 'var(--radius-md)',
                background: 'var(--color-primary)', color: '#fff',
                fontSize: 14, fontWeight: 600,
                opacity: generating ? 0.6 : 1,
              }}
            >
              {generating ? '生成中...' : 'AI 生成练习谱'}
            </button>
            {aiSheetContent && (
              <pre style={{
                marginTop: 16, padding: 16,
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                lineHeight: 1.6,
                overflowX: 'auto',
                whiteSpace: 'pre',
                color: 'var(--color-text)',
              }}>
                {aiSheetContent}
              </pre>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>乐理笔记</h3>
            <button
              onClick={handleGenerateSummary}
              disabled={generating}
              style={{
                width: '100%', padding: '12px', borderRadius: 'var(--radius-md)',
                background: 'var(--color-primary)', color: '#fff',
                fontSize: 14, fontWeight: 600,
                opacity: generating ? 0.6 : 1,
                marginBottom: 16,
              }}
            >
              {generating ? '生成中...' : 'AI 生成笔记'}
            </button>

            {(aiContent || notes.length > 0) && (
              <div style={{
                padding: 16,
                background: 'var(--color-bg)',
                borderRadius: 'var(--radius-md)',
                lineHeight: 1.8,
                color: 'var(--color-text)',
              }}>
                {/* Simple Markdown rendering */}
                {aiContent.split('\n').map((line, i) => {
                  if (line.startsWith('## ')) return <h3 key={i} style={{ fontSize: 16, fontWeight: 600, marginTop: 16 }}>{line.slice(3)}</h3>;
                  if (line.startsWith('# ')) return <h2 key={i} style={{ fontSize: 18, fontWeight: 700, marginTop: 16 }}>{line.slice(2)}</h2>;
                  if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} style={{ fontSize: 14, marginLeft: 8 }}>{line.slice(2)}</li>;
                  if (line.trim() && line.trim()[0] >= '0' && line.trim()[0] <= '9' && line.includes('.')) { var txt = line.replace(line.substring(0, line.indexOf('.') + 1), '').trim(); return <li key={i} style={{ fontSize: 14, marginLeft: 8 }}>{txt}</li>; }
                  if (line.trim() === '') return <br key={i} />;
                  return <p key={i} style={{ fontSize: 14, marginBottom: 4 }}>{line}</p>;
                })}
              </div>
            )}
          </div>
        )}
      </div>
      {/* B站视频推荐 */}
      <div style={{ padding: 16, paddingTop: 0 }}>
        {videos.length > 0 && (
          <div style={{
            background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
            padding: 14, boxShadow: 'var(--shadow-sm)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600 }}>📺 B站相关视频</h3>
              <button onClick={function(){fetchVideos(course.title);}} disabled={videosLoading}
                style={{ padding: '4px 12px', borderRadius: 'var(--radius-full)', background: 'var(--color-primary)', color: '#fff', fontSize: 11, fontWeight: 600, border: 'none', cursor: 'pointer', opacity: videosLoading?0.6:1 }}
              >🔄</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {videos.map(function(v, i) {
                return (
                  <div key={i} onClick={function(){
                    setPlaying(v);
                    fetch('/api/user/watch-history', {
                      method: 'POST',
                      headers: {'Content-Type':'application/json'},
                      body: JSON.stringify({course_id: course.id, course_title: course.title, video_title: v.title, video_url: v.url}),
                    }).catch(function(){});
                  }}
                    style={{ display: 'flex', gap: 8, padding: 6, background: 'var(--color-bg)', borderRadius: 8, cursor: 'pointer', border: '1px solid var(--color-border)' }}>
                    <div style={{ width: 72, height: 44, borderRadius: 4, overflow: 'hidden', background: '#1a1a2e', flexShrink: 0, position: 'relative' }}>
                      {v.cover ? <img src={'/api/proxy-image?url=' + encodeURIComponent(v.cover)} alt="" style={{ width:'100%',height:'100%',objectFit:'cover' }} /> : null}
                      {v.duration ? <span style={{ position:'absolute',bottom:1,right:3,background:'rgba(0,0,0,0.7)',color:'#fff',fontSize:8,padding:'0 3px',borderRadius:2 }}>{v.duration}</span> : null}
                    </div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ fontSize:11,fontWeight:500,lineHeight:1.3,overflow:'hidden',textOverflow:'ellipsis',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical' }}>{v.title}</div>
                      <div style={{ fontSize:9,color:'var(--color-text-muted)',marginTop:1 }}>{v.author||''} {v.views||''}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
