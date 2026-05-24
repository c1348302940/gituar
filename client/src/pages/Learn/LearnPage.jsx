import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/Layout/PageHeader';
import CourseCard from '../../components/Cards/CourseCard';
import { apiGet, apiPost } from '../../hooks/useApi';

function parseBV(url) {
  var i = url.indexOf('BV');
  if (i < 0) return '';
  var r = '';
  for (var j = i; j < url.length; j++) {
    var c = url[j];
    if ((c >= '0' && c <= '9') || (c >= 'A' && c <= 'Z') || (c >= 'a' && c <= 'z')) r += c;
    else if (r.length > 0) break;
  }
  return r;
}

export default function LearnPage() {
  var nav = useNavigate();
  var [courses, setCourses] = useState([]);
  var [modules, setModules] = useState([]);
  var [levels, setLevels] = useState([]);
  var [activeLevel, setActiveLevel] = useState('beginner');
  var [loading, setLoading] = useState(true);
  var [showAdd, setShowAdd] = useState(false);
  var [addUrl, setAddUrl] = useState('');
  var [addTitle, setAddTitle] = useState('');
  var [addDesc, setAddDesc] = useState('');
  var [addCat, setAddCat] = useState('和弦');
  var [addLevel, setAddLevel] = useState('beginner');
  var [adding, setAdding] = useState(false);
  var [parsing, setParsing] = useState(false);
  var [history, setHistory] = useState([]);

  var fetchData = function() {
    Promise.all([
      apiGet('/api/courses?level=' + activeLevel),
      apiGet('/api/courses/theory-modules'),
      apiGet('/api/courses/knowledge-levels'),
      apiGet('/api/courses?limit=100').then(function(all) {
        var watched = all.filter(function(c) { return c.progress_percent > 0; });
        watched.sort(function(a, b) { return (b.updated_at || '').localeCompare(a.updated_at || ''); });
        setHistory(watched.slice(0, 5));
      }).catch(function() {}),
    ]).then(function(res) {
      setCourses(res[0]);
      setModules(res[1]);
      setLevels(res[2]);
      setLoading(false);
    }).catch(function() { setLoading(false); });
  };

  useEffect(function() { fetchData(); }, [activeLevel]);

  var completed = courses.filter(function(c) { return c.completed; }).length;
  var progress = courses.length > 0 ? Math.round((completed / courses.length) * 100) : 0;

  return (
    <div className="animate-in">
      <PageHeader title="学习" />
      <div style={{ padding: 16 }}>
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 20, marginBottom: 16, boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <div>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>乐理知识</h3>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>从零开始，轻松学乐理</p>
            </div>
            <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--color-primary)' }}>{progress}%</span>
          </div>
          <div style={{ height: 6, background: 'var(--color-border)', borderRadius: 3, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: progress + '%', background: 'var(--color-primary)', borderRadius: 3, transition: 'width 0.5s ease' }} />
          </div>
          <button
            onClick={function() { var n = courses.find(function(c) { return !c.completed; }); if (n) nav('/learn/course/' + n.id); }}
            style={{ marginTop: 12, padding: '10px 24px', borderRadius: 'var(--radius-full)', background: 'var(--color-primary)', color: '#fff', fontSize: 14, fontWeight: 600 }}
          >继续学习</button>
        </div>

        <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>乐理知识模块</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8, marginBottom: 16 }}>
          {modules.map(function(m) {
            return (
              <div key={m.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 4px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                <span style={{ fontSize: 24 }}>{m.icon}</span>
                <span style={{ fontSize: 10, color: 'var(--color-text-secondary)', textAlign: 'center' }}>{m.name}</span>
                <span style={{ fontSize: 9, color: 'var(--color-text-muted)' }}>{m.course_count}课</span>
              </div>
            );
          })}
        </div>

        <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          {levels.map(function(l) {
            return (
              <button key={l.key} onClick={function() { setActiveLevel(l.key); }}
                style={{ flex: 1, padding: '10px 0', borderRadius: 'var(--radius-full)', background: activeLevel === l.key ? 'var(--color-primary)' : 'var(--color-surface)', color: activeLevel === l.key ? '#fff' : 'var(--color-text-secondary)', fontSize: 13, fontWeight: activeLevel === l.key ? 600 : 400, boxShadow: 'var(--shadow-sm)' }}
              >{l.name} ({l.course_count})</button>
            );
          })}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {courses.map(function(c) { return <CourseCard key={c.id} course={c} />; })}
          {courses.length === 0 && !loading && <div style={{ padding: 32, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>该级别暂无课程</div>}
        </div>

        <button onClick={function() { setShowAdd(true); }}
          style={{ width: '100%', padding: '12px', marginTop: 16, borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', color: 'var(--color-text-secondary)', fontSize: 14, border: '2px dashed var(--color-border)' }}
        >+ 添加课程</button>

        {history.length > 0 && (
          <div style={{ marginTop: 24 }}>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>最近学习</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {history.map(function(c) {
                return (
                  <div key={c.id} onClick={function() { nav('/learn/course/' + c.id); }}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', cursor: 'pointer', boxShadow: 'var(--shadow-sm)' }}>
                    <span style={{ fontSize: 18 }}>🎵</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.title}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                        <div style={{ height: 2, flex: 1, background: 'var(--color-border)', borderRadius: 1 }}>
                          <div style={{ height: '100%', width: c.progress_percent + '%', background: 'var(--color-primary)', borderRadius: 1 }} />
                        </div>
                        <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>{c.progress_percent}%</span>
                      </div>
                    </div>
                    <span style={{ color: 'var(--color-text-muted)' }}>›</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {showAdd && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 200, display: 'flex', alignItems: 'flex-end' }}
          onClick={function() { setShowAdd(false); }}>
          <div style={{ width: '100%', maxWidth: 'var(--max-width)', background: 'var(--color-surface)', borderRadius: 'var(--radius-lg) var(--radius-lg) 0 0', padding: 24, maxHeight: '80vh', overflowY: 'auto' }}
            onClick={function(e) { e.stopPropagation(); }}>
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>添加课程</h3>

            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>视频链接（可选）</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input placeholder="粘贴视频链接，选填" value={addUrl}
                  onChange={function(e) { setAddUrl(e.target.value); }}
                  style={{ flex: 1, padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 13 }} />
                {addUrl && (
                  <button onClick={async function() {
                    setParsing(true);
                    try { var info = await apiPost('/api/bilibili/parse', { url: addUrl }); if (info.title) setAddTitle(info.title); }
                    catch(err) {}
                    setParsing(false);
                  }} disabled={parsing}
                    style={{ padding: '10px 16px', borderRadius: 'var(--radius-sm)', background: 'var(--color-accent-blue)', color: '#fff', fontSize: 12, fontWeight: 600, opacity: parsing ? 0.6 : 1 }}
                  >{parsing ? '...' : '提取标题'}</button>
                )}
              </div>
            </div>

            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>课程标题</label>
              <input value={addTitle} onChange={function(e) { setAddTitle(e.target.value); }}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }} />
            </div>

            <div style={{ marginBottom: 10 }}>
              <label style={{ display: 'block', fontSize: 13, color: 'var(--color-text-secondary)', marginBottom: 4 }}>课程描述</label>
              <input value={addDesc} onChange={function(e) { setAddDesc(e.target.value); }}
                style={{ width: '100%', padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }} />
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <select value={addCat} onChange={function(e) { setAddCat(e.target.value); }}
                style={{ flex: 1, padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }}>
                <option>音与高音</option><option>音程</option><option>和弦</option><option>节奏</option><option>调式</option>
              </select>
              <select value={addLevel} onChange={function(e) { setAddLevel(e.target.value); }}
                style={{ flex: 1, padding: '10px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)', background: 'var(--color-bg)', color: 'var(--color-text)', fontSize: 14 }}>
                <option value="beginner">入门基础</option>
                <option value="intermediate">进阶提升</option>
                <option value="advanced">高级应用</option>
              </select>
            </div>

            <button onClick={async function() {
              if (!addTitle) { alert('请填写课程标题'); return; }
              setAdding(true);
              try {
                await apiPost('/api/courses', {
                  title: addTitle, description: addDesc, category: addCat, level: addLevel,
                  bilibili_url: addUrl, bilibili_bv: parseBV(addUrl), duration_minutes: 10,
                });
                setShowAdd(false);
                setAddUrl(''); setAddTitle(''); setAddDesc('');
                fetchData();
              } catch(err) { alert('添加失败: ' + err.message); }
              setAdding(false);
            }} disabled={adding}
              style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--color-primary)', color: '#fff', fontSize: 15, fontWeight: 600, opacity: adding ? 0.6 : 1 }}
            >{adding ? '添加中...' : '确认添加'}</button>
          </div>
        </div>
      )}
    </div>
  );
}
