/**
 * AppLayout — Shared layout wrapper for authenticated pages
 */
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function AppLayout({ children, title }) {
  return (
    <div className="page-container gradient-bg" style={{ minHeight: '100vh' }}>
      <Navbar title={title} />
      <div style={{ display: 'flex', flex: 1, minHeight: 'calc(100vh - 64px)' }}>
        <Sidebar />
        <main style={{ flex: 1, overflow: 'auto', padding: '32px' }}>
          {children}
        </main>
      </div>
    </div>
  );
}
