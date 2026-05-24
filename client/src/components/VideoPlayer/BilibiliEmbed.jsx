export default function BilibiliEmbed({ bv, title }) {
  if (!bv) {
    return (
      <div style={{
        aspectRatio: '16/9',
        background: 'var(--color-bg)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--color-text-muted)',
        fontSize: 14,
      }}>
        暂无视频 · 可在B站复制链接后添加
      </div>
    );
  }

  return (
    <div style={{
      aspectRatio: '16/9',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      background: '#000',
    }}>
      <iframe
        src={`//player.bilibili.com/player.html?bvid=${bv}&page=1&high_quality=1&autoplay=0`}
        title={title || 'B站视频'}
        style={{
          width: '100%',
          height: '100%',
          border: 'none',
        }}
        allowFullScreen
        scrolling="no"
      />
    </div>
  );
}
