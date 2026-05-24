import BottomNav from './BottomNav';

export default function AppLayout({ children }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      minHeight: '100vh',
      paddingBottom: 'var(--nav-height)',
    }}>
      <div style={{ flex: 1, overflow: 'hidden' }}>
        {children}
      </div>
      <BottomNav />
    </div>
  );
}
